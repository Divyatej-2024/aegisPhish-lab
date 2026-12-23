-- Aegis-owned learner progress. Existing EnPhiSim progress is intentionally preserved.
create table if not exists public.aegis_training_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_version smallint not null default 1 check (course_version = 1),
  lesson_id smallint not null check (lesson_id between 1 and 126),
  answer_index smallint not null check (answer_index between 0 and 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint aegis_training_progress_pkey primary key (user_id, course_version, lesson_id)
);

create index if not exists aegis_training_progress_user_updated_idx
  on public.aegis_training_progress (user_id, updated_at desc);

alter table public.aegis_training_progress enable row level security;
alter table public.aegis_training_progress force row level security;

revoke all on table public.aegis_training_progress from anon;
grant select, insert, update, delete on table public.aegis_training_progress to authenticated;

drop policy if exists aegis_progress_select_own on public.aegis_training_progress;
create policy aegis_progress_select_own on public.aegis_training_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists aegis_progress_insert_own on public.aegis_training_progress;
create policy aegis_progress_insert_own on public.aegis_training_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists aegis_progress_update_own on public.aegis_training_progress;
create policy aegis_progress_update_own on public.aegis_training_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists aegis_progress_delete_own on public.aegis_training_progress;
create policy aegis_progress_delete_own on public.aegis_training_progress
  for delete to authenticated using ((select auth.uid()) = user_id);
