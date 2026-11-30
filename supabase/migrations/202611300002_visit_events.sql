begin;
create table public.profile_visit_events (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 event text not null check(event in ('visit','ai-question')),
 ip text check(length(ip)<=128),
 path text not null check(length(path)<=500 and path like '/%'),
 question text check(length(question)<=8000),
 check((event='visit' and question is null) or (event='ai-question' and question is not null and length(question)>0))
);
create index profile_visit_events_time on public.profile_visit_events(created_at desc,id desc);
alter table public.profile_visit_events enable row level security;
revoke all on public.profile_visit_events from public,anon,authenticated;
grant select on public.profile_visit_events to authenticated;
grant insert on public.profile_visit_events to service_role;
create policy admin_read_visits on public.profile_visit_events for select to authenticated using(public.profile_is_admin());
commit;
