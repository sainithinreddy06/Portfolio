-- The Express service maintains the single authoritative archive.
begin;
alter table public.portfolio_state enable row level security;
revoke all privileges on table public.portfolio_state from public, anon, authenticated, service_role;
grant select, insert, update on table public.portfolio_state to service_role;
commit;
