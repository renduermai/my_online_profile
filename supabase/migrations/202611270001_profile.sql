begin;

create table public.profile_admins (
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.profile_admins enable row level security;
revoke all on public.profile_admins from anon, authenticated;
grant select on public.profile_admins to authenticated;
create policy profile_admin_self on public.profile_admins for select to authenticated using (user_id = (select auth.uid()));

create function public.profile_is_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select exists(select 1 from public.profile_admins where user_id = (select auth.uid())) $$;
revoke all on function public.profile_is_admin() from public, anon;
grant execute on function public.profile_is_admin() to authenticated;

create table public.profile_entries (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('home','about','projects','videos','articles','honors','timeline','skills','gallery','contact','custom')),
 slug text not null check(slug ~ '^[a-z0-9]([a-z0-9-]{0,78}[a-z0-9])?$'),
 status text not null default 'draft' check(status in ('draft','published','hidden')),
 featured boolean not null default false,
 position integer not null default 0,
 category text not null default '',
 date text not null default '',
 cover text not null default '',
 link text not null default '',
 zh jsonb not null check(jsonb_typeof(zh)='object'),
 en jsonb not null check(jsonb_typeof(en)='object'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(kind,slug)
);
create unique index profile_single_home on public.profile_entries(kind) where kind='home';
create function public.profile_touch() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at = clock_timestamp();
 return new;
end $$;
create trigger profile_entries_touch before update on public.profile_entries for each row execute function public.profile_touch();

create table public.profile_modules (
 id text primary key,
 kind text not null unique check(kind in ('home','about','projects','videos','articles','honors','timeline','skills','gallery','contact','custom')),
 enabled boolean not null default true,
 position integer not null default 0,
 zh text not null,
 en text not null,
 description text not null default '',
 description_en text not null default '',
 href text not null default ''
);
insert into public.profile_modules(id,kind,position,zh,en) values
 ('home','home',0,'首页','Home'),('about','about',1,'关于我','About'),('projects','projects',2,'项目实验室','Project Lab'),
 ('videos','videos',3,'B站视频','Videos'),('articles','articles',4,'公众号文章','Articles'),('honors','honors',5,'荣誉与成就','Honors'),
 ('timeline','timeline',6,'成长时间线','Timeline'),('skills','skills',7,'技能与技术栈','Skills'),('gallery','gallery',8,'相册','Gallery'),
 ('contact','contact',9,'联系我','Contact'),('custom','custom',10,'更多作品','More');

create table public.profile_media (
 path text primary key check(path ~ '^[0-9a-f-]{36}\.(webp|jpg|png|pdf)$'),
 name text not null,
 category text not null default '',
 bytes bigint not null check(bytes>0),
 archived boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.profile_settings (key text primary key, value text not null);

create table public.profile_releases (
 id uuid primary key default gen_random_uuid(),
 status text not null default 'queued' check(status in ('queued','building','deployed','failed')),
 payload jsonb not null,
 requested_by uuid references auth.users(id) on delete set null,
 reused_from uuid references public.profile_releases(id),
 started_at timestamptz,
 finished_at timestamptz,
 created_at timestamptz not null default now(),
 error text,
 deployment_url text
);
create unique index profile_one_pending on public.profile_releases ((true)) where status in ('queued','building');

create table public.profile_daily (
 day date not null,
 event text not null,
 path text not null,
 hits bigint not null default 0,
 primary key(day,event,path)
);

do $$
declare table_name text;
begin
 foreach table_name in array array['profile_entries','profile_modules','profile_media','profile_settings','profile_releases','profile_daily'] loop
  execute format('alter table public.%I enable row level security',table_name);
  execute format('revoke all on public.%I from anon, authenticated',table_name);
  execute format('grant select on public.%I to authenticated',table_name);
  execute format('create policy profile_read_admin on public.%I for select to authenticated using ((select public.profile_is_admin()))',table_name);
 end loop;
 foreach table_name in array array['profile_entries','profile_modules','profile_media','profile_settings'] loop
  execute format('grant insert, update, delete on public.%I to authenticated',table_name);
  execute format('create policy profile_write_admin on public.%I for all to authenticated using ((select public.profile_is_admin())) with check ((select public.profile_is_admin()))',table_name);
 end loop;
end $$;
revoke update, delete on public.profile_media from authenticated;
grant update(name,category) on public.profile_media to authenticated;
grant select, update on public.profile_releases to service_role;
grant select on public.profile_entries, public.profile_modules, public.profile_media to service_role;
grant insert, update on public.profile_daily to service_role;

create function public.profile_queue(previous_release uuid default null) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare result uuid;
declare snapshot jsonb;
begin
 if not exists(select 1 from public.profile_admins where user_id=auth.uid()) then
  raise exception 'Administrator required' using errcode='42501';
 end if;
 if previous_release is not null then
  select payload into snapshot from public.profile_releases where id=previous_release and status in ('deployed','failed');
  if snapshot is null then raise exception 'Release unavailable'; end if;
 else
  select jsonb_build_object(
   'demo',false,
   'modules',coalesce((select jsonb_agg(to_jsonb(m) order by position,id) from public.profile_modules m),'[]'::jsonb),
   'items',coalesce((select jsonb_agg(to_jsonb(e)-'created_at'-'updated_at' order by e.position,e.id)
    from public.profile_entries e join public.profile_modules m on m.kind=e.kind
    where e.status='published' and (e.kind='home' or m.enabled and m.href='')),'[]'::jsonb)
  ) into snapshot;
 end if;
 insert into public.profile_releases(payload,requested_by,reused_from) values(snapshot,auth.uid(),previous_release) returning id into result;
 return result;
end $$;
revoke all on function public.profile_queue(uuid) from public, anon;
grant execute on function public.profile_queue(uuid) to authenticated;

create function public.profile_archive_media(object_path text) returns void
language plpgsql security definer set search_path=''
as $$
begin
 if not exists(select 1 from public.profile_admins where user_id=auth.uid()) then
  raise exception 'Administrator required' using errcode='42501';
 end if;
 if exists(select 1 from public.profile_entries e where strpos(to_jsonb(e)::text,'media:'||object_path)>0) then
  raise exception 'Media is referenced by content';
 end if;
 update public.profile_media set archived=true where path=object_path;
end $$;
revoke all on function public.profile_archive_media(text) from public, anon;
grant execute on function public.profile_archive_media(text) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('profile-private','profile-private',false,10485760,array['image/webp','image/jpeg','image/png','application/pdf']);

create policy profile_storage_read on storage.objects for select to authenticated
 using (bucket_id='profile-private' and (select public.profile_is_admin()));
create policy profile_storage_upload on storage.objects for insert to authenticated
 with check (bucket_id='profile-private' and name ~ '^[0-9a-f-]{36}\.(webp|jpg|png|pdf)$' and (select public.profile_is_admin()));

commit;
