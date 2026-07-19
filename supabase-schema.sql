-- CodeLens — AI Code Review Assistant
-- Run this once in Supabase SQL Editor.
-- "Users" table is handled by Supabase Auth (auth.users) already,
-- we don't recreate it, we just reference auth.users(id).

create extension if not exists "pgcrypto";

-- PROJECTS -------------------------------------------------
create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  project_name text not null,
  github_url text not null,
  deploy_url text,
  created_at timestamptz default now() not null
);

alter table projects enable row level security;

create policy "Users can view their own projects"
  on projects for select using (auth.uid() = user_id);

create policy "Users can create their own projects"
  on projects for insert with check (auth.uid() = user_id);

create policy "Users can delete their own projects"
  on projects for delete using (auth.uid() = user_id);

-- REVIEWS ----------------------------------------------------
create table reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade not null,
  review_type text default 'full_repo' not null,
  overall_score int not null check (overall_score between 0 and 100),
  summary text not null,
  created_at timestamptz default now() not null
);

alter table reviews enable row level security;

create policy "Users can view reviews of their own projects"
  on reviews for select using (
    exists (
      select 1 from projects
      where projects.id = reviews.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can create reviews on their own projects"
  on reviews for insert with check (
    exists (
      select 1 from projects
      where projects.id = reviews.project_id
      and projects.user_id = auth.uid()
    )
  );

-- REVIEW FINDINGS ----------------------------------------------
create table review_findings (
  id uuid primary key default gen_random_uuid(),
  review_id uuid references reviews(id) on delete cascade not null,
  severity text not null check (severity in ('high', 'medium', 'low')),
  issue text not null,
  explanation text not null,
  suggested_fix text not null,
  file_name text not null,
  line_number int,
  created_at timestamptz default now() not null
);

alter table review_findings enable row level security;

create policy "Users can view findings of their own reviews"
  on review_findings for select using (
    exists (
      select 1 from reviews
      join projects on projects.id = reviews.project_id
      where reviews.id = review_findings.review_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can create findings on their own reviews"
  on review_findings for insert with check (
    exists (
      select 1 from reviews
      join projects on projects.id = reviews.project_id
      where reviews.id = review_findings.review_id
      and projects.user_id = auth.uid()
    )
  );
