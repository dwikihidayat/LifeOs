alter table public.projects
  drop constraint projects_status_check;

alter table public.projects
  add constraint projects_status_check
  check (status in ('planned', 'active', 'paused', 'completed'));
