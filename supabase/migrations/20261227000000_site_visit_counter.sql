-- One row per browser per day (Asia/Jakarta). The visitor id is a random value kept in the
-- browser, so no name, IP address, or account is stored.
create table if not exists public.site_visits (
  visit_date date not null,
  visitor_id uuid not null,
  primary key (visit_date, visitor_id)
);

-- No policies on purpose: the table is only reachable through record_site_visit().
alter table public.site_visits enable row level security;
revoke all on table public.site_visits from anon, authenticated;

create or replace function public.record_site_visit(p_visitor_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  insert into public.site_visits (visit_date, visitor_id)
  values (v_today, p_visitor_id)
  on conflict do nothing;

  return (
    select jsonb_build_object(
      'today', count(*) filter (where visit_date = v_today),
      'total', count(*)
    )
    from public.site_visits
  );
end;
$$;

revoke all on function public.record_site_visit(uuid) from public;
grant execute on function public.record_site_visit(uuid) to anon, authenticated;
