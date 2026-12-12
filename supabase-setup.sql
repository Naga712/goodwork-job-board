-- Goodwork job board starter database.
-- Run this in Supabase Dashboard > SQL Editor after creating a project.

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company text not null check (char_length(company) between 1 and 100),
  contact_email text not null check (char_length(contact_email) <= 254),
  website text,
  title text not null check (char_length(title) between 1 and 120),
  location text not null check (char_length(location) between 1 and 100),
  workplace text not null check (workplace in ('Remote', 'Hybrid', 'On-site')),
  employment_type text not null check (employment_type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
  experience_level text,
  salary_min numeric check (salary_min is null or salary_min >= 0),
  salary_max numeric check (salary_max is null or salary_max >= salary_min),
  description text not null check (char_length(description) between 40 and 5000),
  application_url text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.jobs enable row level security;

-- Visitors can see only posts that have been approved in the Supabase dashboard.
create policy "Anyone can view approved jobs"
on public.jobs for select
to anon, authenticated
using (status = 'approved');

-- Public submissions are held for manual review. Never accept a submitted status.
create policy "Anyone can submit a pending job"
on public.jobs for insert
to anon, authenticated
with check (status = 'pending');

grant select, insert on public.jobs to anon, authenticated;
