-- Enable RLS
alter table if exists public.projects enable row level security;
alter table if exists public.tasks enable row level security;
alter table if exists public.generated_code enable row level security;

-- Create tables
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  requirements text[] default '{}',
  config jsonb default '{}',
  status text default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  user_id uuid references auth.users(id) on delete cascade
);

create table if not exists public.tasks (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  title text not null,
  description text not null,
  type text not null check (type in ('frontend', 'backend')),
  status text default 'pending' check (status in ('pending', 'in-progress', 'completed', 'failed')),
  priority text default 'medium' check (priority in ('low', 'medium', 'high')),
  assigned_agent text not null check (assigned_agent in ('frontend', 'backend')),
  dependencies text[] default '{}',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create table if not exists public.generated_code (
  id uuid default gen_random_uuid() primary key,
  task_id uuid references public.tasks(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete cascade not null,
  file_path text not null,
  content text not null,
  language text not null,
  type text not null check (type in ('component', 'api', 'schema', 'config', 'utility')),
  created_at timestamptz default now() not null
);

-- Create indexes
create index if not exists projects_user_id_idx on public.projects(user_id);
create index if not exists projects_status_idx on public.projects(status);
create index if not exists tasks_project_id_idx on public.tasks(project_id);
create index if not exists tasks_status_idx on public.tasks(status);
create index if not exists tasks_type_idx on public.tasks(type);
create index if not exists generated_code_task_id_idx on public.generated_code(task_id);
create index if not exists generated_code_project_id_idx on public.generated_code(project_id);

-- Create updated_at triggers
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger if not exists projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

create trigger if not exists tasks_updated_at
  before update on public.tasks
  for each row execute function public.handle_updated_at();

-- RLS Policies
create policy "Users can view their own projects" on public.projects
  for select using (auth.uid() = user_id);

create policy "Users can create their own projects" on public.projects
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own projects" on public.projects
  for update using (auth.uid() = user_id);

create policy "Users can delete their own projects" on public.projects
  for delete using (auth.uid() = user_id);

create policy "Users can view tasks for their projects" on public.tasks
  for select using (
    exists (
      select 1 from public.projects
      where projects.id = tasks.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can create tasks for their projects" on public.tasks
  for insert with check (
    exists (
      select 1 from public.projects
      where projects.id = tasks.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can update tasks for their projects" on public.tasks
  for update using (
    exists (
      select 1 from public.projects
      where projects.id = tasks.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can view generated code for their projects" on public.generated_code
  for select using (
    exists (
      select 1 from public.projects
      where projects.id = generated_code.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can create generated code for their projects" on public.generated_code
  for insert with check (
    exists (
      select 1 from public.projects
      where projects.id = generated_code.project_id
      and projects.user_id = auth.uid()
    )
  );