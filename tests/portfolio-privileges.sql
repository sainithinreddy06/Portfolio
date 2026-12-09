-- Synthetic CI database only.
do $$
declare browser_role text;
begin
  if not (select relrowsecurity from pg_class where oid = 'public.portfolio_state'::regclass) then
    raise exception 'RLS disabled';
  end if;
  foreach browser_role in array array['anon', 'authenticated'] loop
    if has_table_privilege(browser_role, 'public.portfolio_state', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
       or has_any_column_privilege(browser_role, 'public.portfolio_state', 'SELECT,INSERT,UPDATE') then
      raise exception 'Unexpected browser grant';
    end if;
  end loop;
  if has_table_privilege('service_role', 'public.portfolio_state', 'DELETE,TRUNCATE') then
    raise exception 'Unexpected service deletion grant';
  end if;
end $$;
set role service_role;
insert into public.portfolio_state values ('fixture', '{}', now());
update public.portfolio_state set updated_at = now() where id = 'fixture';
select id from public.portfolio_state where id = 'fixture';
