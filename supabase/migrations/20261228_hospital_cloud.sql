-- Thareja Hospital cloud storage and access-control hardening.
-- Run once in Supabase SQL Editor after reviewing. Safe to re-run.
alter table public.hospital_patients
  add column if not exists created_by uuid references auth.users(id),
  add column if not exists address text;

alter table public.hospital_visits
  add column if not exists created_by uuid references auth.users(id),
  add column if not exists visit_no text,
  add column if not exists admission_date date,
  add column if not exists discharge_date date,
  add column if not exists bed_no text,
  add column if not exists bed_rate numeric(12,2) not null default 0,
  add column if not exists warmer_rate numeric(12,2) not null default 0,
  add column if not exists phototherapy_rate numeric(12,2) not null default 0,
  add column if not exists doctor_charge numeric(12,2) not null default 0,
  add column if not exists medicine_charge numeric(12,2) not null default 0,
  add column if not exists test_charge numeric(12,2) not null default 0,
  add column if not exists discount numeric(12,2) not null default 0,
  add column if not exists advance numeric(12,2) not null default 0,
  add column if not exists op_fee numeric(12,2) not null default 0,
  add column if not exists weight text,
  add column if not exists temperature text,
  add column if not exists blood_pressure text,
  add column if not exists pulse text,
  add column if not exists next_visit date,
  add column if not exists diagnosis text,
  add column if not exists prescription text,
  add column if not exists note text;

-- Active members can read/write records; only admins can delete.
drop policy if exists "authorized staff read patients" on public.hospital_patients;
drop policy if exists "authorized staff insert patients" on public.hospital_patients;
drop policy if exists "authorized staff update patients" on public.hospital_patients;
drop policy if exists "hospital admin delete patients" on public.hospital_patients;
create policy "authorized staff read patients" on public.hospital_patients
for select to authenticated using (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
);
create policy "authorized staff insert patients" on public.hospital_patients
for insert to authenticated with check (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
);
create policy "authorized staff update patients" on public.hospital_patients
for update to authenticated using (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
) with check (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
);
create policy "hospital admin delete patients" on public.hospital_patients
for delete to authenticated using (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.role = 'admin' and m.is_active = true)
);

drop policy if exists "authorized staff read visits" on public.hospital_visits;
drop policy if exists "authorized staff insert visits" on public.hospital_visits;
drop policy if exists "authorized staff update visits" on public.hospital_visits;
drop policy if exists "hospital admin delete visits" on public.hospital_visits;
create policy "authorized staff read visits" on public.hospital_visits
for select to authenticated using (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
);
create policy "authorized staff insert visits" on public.hospital_visits
for insert to authenticated with check (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
);
create policy "authorized staff update visits" on public.hospital_visits
for update to authenticated using (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
) with check (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.is_active = true)
);
create policy "hospital admin delete visits" on public.hospital_visits
for delete to authenticated using (
  exists (select 1 from public.hospital_members m
    where m.user_id = auth.uid() and m.role = 'admin' and m.is_active = true)
);
