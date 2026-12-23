-- Aegis Phish Lab 2.1: practice inbox and CTF progress, and account deletion.
create table if not exists public.aegis_learner_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  inbox jsonb not null default '{}'::jsonb check (jsonb_typeof(inbox) = 'object' and pg_column_size(inbox) < 2000),
  ctf_solved text[] not null default '{}' check (cardinality(ctf_solved) <= 200 and pg_column_size(ctf_solved) < 8000),
  updated_at timestamptz not null default now()
);

alter table public.aegis_learner_state enable row level security;
alter table public.aegis_learner_state force row level security;
revoke all on table public.aegis_learner_state from anon, authenticated;
grant select, insert, update, delete on table public.aegis_learner_state to authenticated;

drop policy if exists aegis_state_own on public.aegis_learner_state;
create policy aegis_state_own on public.aegis_learner_state
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Lets a signed-in learner delete their own account. Progress rows go with it.
-- Runs as the owner because learners cannot touch auth.users, so it takes no
-- arguments and only ever acts on the caller.
create or replace function public.aegis_delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;
revoke all on function public.aegis_delete_account() from public, anon;
grant execute on function public.aegis_delete_account() to authenticated;
