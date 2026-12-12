-- Keep employer contact emails private while allowing approved jobs to appear
-- on the public board. Run once after supabase-setup.sql.
revoke select on public.jobs from anon, authenticated;
grant select (
  id, company, website, title, location, workplace, employment_type,
  experience_level, salary_min, salary_max, description, application_url,
  status, created_at
) on public.jobs to anon, authenticated;
