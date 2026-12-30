-- External medical and laboratory bill ledger, linked to each hospital visit.
create table if not exists public.hospital_external_accounts (
 id uuid primary key default gen_random_uuid(),
 visit_id uuid not null references public.hospital_visits(id) on delete cascade,
 patient_id uuid not null references public.hospital_patients(id) on delete cascade,
 kind text not null check (kind in ('medical','lab')),
 party_name text,
 item_name text not null,
 quantity numeric(12,2) not null default 1,
 bill_amount numeric(12,2) not null default 0,
 patient_paid numeric(12,2) not null default 0,
 vendor_paid numeric(12,2) not null default 0,
 entry_date date not null default current_date,
 notes text,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);
create index if not exists hospital_external_accounts_visit_idx on public.hospital_external_accounts(visit_id);
create index if not exists hospital_external_accounts_patient_idx on public.hospital_external_accounts(patient_id);
alter table public.hospital_external_accounts enable row level security;
drop policy if exists hospital_external_accounts_member_access on public.hospital_external_accounts;
create policy hospital_external_accounts_member_access on public.hospital_external_accounts
 for all to authenticated
 using (exists (select 1 from public.hospital_members hm where hm.user_id = auth.uid() and hm.is_active = true))
 with check (exists (select 1 from public.hospital_members hm where hm.user_id = auth.uid() and hm.is_active = true));
