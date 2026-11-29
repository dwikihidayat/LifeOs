-- Initial schema for the personal productivity dashboard.
-- Every user-owned row is protected by RLS and keyed to auth.users.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'New user',
  avatar_url text,
  bio text not null default '',
  timezone text not null default 'Asia/Jakarta',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  accent text not null default 'Lime'
    check (accent in ('Lime', 'Mint', 'Butter', 'Blush', 'Clay')),
  email_notifications boolean not null default true,
  weekly_review boolean not null default true,
  focus_mode boolean not null default false,
  sounds boolean not null default true,
  reduce_motion boolean not null default false,
  monday_start boolean not null default true,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (pg_catalog.length(pg_catalog.btrim(name)) > 0),
  description text not null default '',
  status text not null default 'active'
    check (status in ('active', 'paused', 'completed')),
  progress smallint not null default 0 check (progress between 0 and 100),
  due_date date,
  due_label text not null default 'No due date',
  mark text not null default '',
  team_labels text[] not null default '{}',
  tone text not null default 'lime'
    check (tone in ('lime', 'sand', 'butter', 'mint', 'blush', 'clay', 'forest')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  unique (id, user_id)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid,
  project_label text not null default 'Inbox',
  title text not null check (pg_catalog.length(pg_catalog.btrim(title)) > 0),
  priority text not null default 'Medium'
    check (priority in ('High', 'Medium', 'Low')),
  status text not null default 'todo'
    check (status in ('todo', 'doing', 'done')),
  due_at timestamptz,
  due_label text not null default 'No date',
  focus boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint tasks_project_owner_fkey
    foreign key (project_id, user_id)
    references public.projects (id, user_id)
    on delete set null (project_id)
);

create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null,
  title text not null check (pg_catalog.length(pg_catalog.btrim(title)) > 0),
  is_done boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint project_milestones_project_owner_fkey
    foreign key (project_id, user_id)
    references public.projects (id, user_id)
    on delete cascade
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (pg_catalog.length(pg_catalog.btrim(name)) > 0),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  unique (id, user_id)
);

create table public.habit_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null,
  checkin_date date not null default current_date,
  created_at timestamptz not null default pg_catalog.now(),
  constraint habit_checkins_habit_owner_fkey
    foreign key (habit_id, user_id)
    references public.habits (id, user_id)
    on delete cascade,
  unique (habit_id, checkin_date)
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (pg_catalog.length(pg_catalog.btrim(title)) > 0),
  body text not null default '',
  category text not null default 'Personal',
  is_pinned boolean not null default false,
  tone text not null default 'butter'
    check (tone in ('lime', 'sand', 'butter', 'mint', 'blush', 'clay', 'forest')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.communication_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  channel text not null default 'email'
    check (channel in ('email', 'call', 'meeting', 'message', 'other')),
  direction text not null default 'outgoing'
    check (direction in ('incoming', 'outgoing', 'not_applicable')),
  contact_name text not null default '',
  contact_email text not null default '',
  subject text not null default '',
  notes text not null default '',
  occurred_at timestamptz not null default pg_catalog.now(),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (pg_catalog.length(pg_catalog.btrim(title)) > 0),
  category text not null default 'Personal',
  progress smallint not null default 0 check (progress between 0 and 100),
  target_description text not null default '',
  deadline date,
  deadline_label text not null default 'No deadline',
  tone text not null default 'lime'
    check (tone in ('lime', 'sand', 'butter', 'mint', 'blush', 'clay', 'forest')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (pg_catalog.length(pg_catalog.btrim(name)) > 0),
  category text not null default 'Other',
  amount numeric(14, 2) not null check (amount >= 0),
  transaction_type text not null
    check (transaction_type in ('income', 'expense')),
  transaction_date date not null default current_date,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null default current_date,
  title text not null check (pg_catalog.length(pg_catalog.btrim(title)) > 0),
  excerpt text not null default '',
  mood text not null default 'Calm',
  tone text not null default 'mint'
    check (tone in ('lime', 'sand', 'butter', 'mint', 'blush', 'clay', 'forest')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (pg_catalog.length(pg_catalog.btrim(title)) > 0),
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  tone text not null default 'lime'
    check (tone in ('lime', 'sand', 'butter', 'mint', 'blush', 'clay', 'forest')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table public.health_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  log_date date not null default current_date,
  water_glasses smallint not null default 0 check (water_glasses >= 0),
  mood text,
  sleep_minutes integer check (sleep_minutes is null or sleep_minutes >= 0),
  steps integer check (steps is null or steps >= 0),
  note text not null default '',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  unique (user_id, log_date)
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workout_date date not null default current_date,
  title text not null check (pg_catalog.length(pg_catalog.btrim(title)) > 0),
  detail text not null default '',
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 0),
  is_done boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index projects_user_status_idx on public.projects (user_id, status);
create index tasks_user_status_due_idx on public.tasks (user_id, status, due_at);
create index tasks_project_id_idx on public.tasks (project_id);
create index project_milestones_project_position_idx
  on public.project_milestones (project_id, position);
create index habits_user_id_idx on public.habits (user_id);
create index habit_checkins_user_date_idx
  on public.habit_checkins (user_id, checkin_date desc);
create index notes_user_pinned_updated_idx
  on public.notes (user_id, is_pinned desc, updated_at desc);
create index communication_logs_user_occurred_idx
  on public.communication_logs (user_id, occurred_at desc);
create index goals_user_id_idx on public.goals (user_id);
create index transactions_user_date_idx
  on public.transactions (user_id, transaction_date desc);
create index journal_entries_user_date_idx
  on public.journal_entries (user_id, entry_date desc);
create index calendar_events_user_start_idx
  on public.calendar_events (user_id, starts_at);
create index workouts_user_date_idx
  on public.workouts (user_id, workout_date desc);

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger set_user_settings_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

create trigger set_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

create trigger set_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

create trigger set_project_milestones_updated_at
before update on public.project_milestones
for each row execute function public.set_updated_at();

create trigger set_habits_updated_at
before update on public.habits
for each row execute function public.set_updated_at();

create trigger set_notes_updated_at
before update on public.notes
for each row execute function public.set_updated_at();

create trigger set_communication_logs_updated_at
before update on public.communication_logs
for each row execute function public.set_updated_at();

create trigger set_goals_updated_at
before update on public.goals
for each row execute function public.set_updated_at();

create trigger set_transactions_updated_at
before update on public.transactions
for each row execute function public.set_updated_at();

create trigger set_journal_entries_updated_at
before update on public.journal_entries
for each row execute function public.set_updated_at();

create trigger set_calendar_events_updated_at
before update on public.calendar_events
for each row execute function public.set_updated_at();

create trigger set_health_logs_updated_at
before update on public.health_logs
for each row execute function public.set_updated_at();

create trigger set_workouts_updated_at
before update on public.workouts
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      'New user'
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  );

  insert into public.user_settings (user_id)
  values (new.id);

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, display_name, avatar_url)
select
  users.id,
  coalesce(
    nullif(users.raw_user_meta_data ->> 'full_name', ''),
    nullif(users.raw_user_meta_data ->> 'name', ''),
    'New user'
  ),
  users.raw_user_meta_data ->> 'avatar_url'
from auth.users as users
on conflict (id) do nothing;

insert into public.user_settings (user_id)
select users.id
from auth.users as users
on conflict (user_id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.project_milestones enable row level security;
alter table public.habits enable row level security;
alter table public.habit_checkins enable row level security;
alter table public.notes enable row level security;
alter table public.communication_logs enable row level security;
alter table public.goals enable row level security;
alter table public.transactions enable row level security;
alter table public.journal_entries enable row level security;
alter table public.calendar_events enable row level security;
alter table public.health_logs enable row level security;
alter table public.workouts enable row level security;

create policy "Users can manage their profile"
on public.profiles for all to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users can manage their settings"
on public.user_settings for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their projects"
on public.projects for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their tasks"
on public.tasks for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their project milestones"
on public.project_milestones for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their habits"
on public.habits for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their habit check-ins"
on public.habit_checkins for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their notes"
on public.notes for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their communication logs"
on public.communication_logs for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their goals"
on public.goals for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their transactions"
on public.transactions for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their journal entries"
on public.journal_entries for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their calendar events"
on public.calendar_events for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their health logs"
on public.health_logs for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage their workouts"
on public.workouts for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can upload their own avatar"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can update their own avatar"
on storage.objects for update to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can delete their own avatar"
on storage.objects for delete to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

grant select, insert, update, delete on
  public.profiles,
  public.user_settings,
  public.projects,
  public.tasks,
  public.project_milestones,
  public.habits,
  public.habit_checkins,
  public.notes,
  public.communication_logs,
  public.goals,
  public.transactions,
  public.journal_entries,
  public.calendar_events,
  public.health_logs,
  public.workouts
to authenticated;
