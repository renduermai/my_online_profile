begin;
create function public.profile_count(metric_event text, metric_path text) returns void
language plpgsql security invoker set search_path=''
as $$
begin
 if metric_event not in ('page','work','outbound','resume-view','resume-download')
    or length(metric_path)>120
    or metric_path !~ '^/((about|projects|videos|articles|honors|timeline|skills|gallery|contact|custom)/([a-z0-9][a-z0-9-]{0,79}/)?)?$'
 then return; end if;
 insert into public.profile_daily(day,event,path,hits)
 values ((now() at time zone 'Asia/Shanghai')::date,metric_event,metric_path,1)
 on conflict(day,event,path) do update set hits=public.profile_daily.hits+1;
end $$;
revoke all on function public.profile_count(text,text) from public, anon, authenticated;
grant execute on function public.profile_count(text,text) to service_role;
grant select on public.profile_daily to service_role;
commit;
