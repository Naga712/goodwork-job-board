-- Require an authenticated account before an employer can submit a listing.
drop policy if exists "Anyone can submit a pending job" on public.jobs;
create policy "Signed-in employers can submit pending jobs"
on public.jobs for insert
to authenticated
with check (status = 'pending');

revoke insert on public.jobs from anon;
grant insert on public.jobs to authenticated;
