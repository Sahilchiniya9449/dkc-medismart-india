-- Thareja Child & General Hospital: additive HMS foundation
-- Safe, non-destructive migration. Existing OPD/IPD tables and records are preserved.
create extension if not exists pgcrypto;

create table if not exists public.hospital_investigations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  specimen text,
  unit text,
  reference_range text,
  default_rate numeric(12,2) not null default 0 check (default_rate >= 0),
  is_external boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists hospital_investigations_name_uq
  on public.hospital_investigations (lower(name));

create table if not exists public.hospital_lab_orders (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.hospital_patients(id) on delete restrict,
  visit_id uuid references public.hospital_visits(id) on delete set null,
  order_no text not null unique,
  ordered_at timestamptz not null default now(),
  ordered_by uuid references auth.users(id),
  status text not null default 'pending'
    check (status in ('pending','sample_collected','in_process','completed','cancelled')),
  clinical_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.hospital_lab_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.hospital_lab_orders(id) on delete cascade,
  investigation_id uuid references public.hospital_investigations(id) on delete set null,
  test_name text not null,
  is_external boolean not null default false,
  referred_to text,
  rate numeric(12,2) not null default 0 check (rate >= 0),
  status text not null default 'pending'
    check (status in ('pending','sample_collected','in_process','completed','cancelled')),
  result_text text,
  result_unit text,
  reference_range text,
  result_file_path text,
  entered_by uuid references auth.users(id),
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.hospital_lab_invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.hospital_lab_orders(id) on delete restrict,
  invoice_no text not null unique,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  paid numeric(12,2) not null default 0,
  payment_mode text check (payment_mode in ('cash','upi','card','other')),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

create table if not exists public.hospital_payments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.hospital_patients(id) on delete restrict,
  visit_id uuid references public.hospital_visits(id) on delete restrict,
  lab_invoice_id uuid references public.hospital_lab_invoices(id) on delete restrict,
  receipt_no text not null unique,
  amount numeric(12,2) not null check (amount > 0),
  payment_mode text not null check (payment_mode in ('cash','upi','card','bank','other')),
  note text,
  received_at timestamptz not null default now(),
  received_by uuid references auth.users(id)
);

create table if not exists public.hospital_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  entity_type text not null,
  entity_id uuid,
  action text not null,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.hospital_notification_settings (
  id boolean primary key default true check (id),
  phone_primary text not null default '7691009449',
  phone_secondary text not null default '9413691800',
  whatsapp_enabled boolean not null default true,
  sms_fallback_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
insert into public.hospital_notification_settings (id)
values (true) on conflict (id) do nothing;

create table if not exists public.hospital_notification_queue (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  entity_id uuid,
  recipient_phone text not null,
  channel text not null check (channel in ('whatsapp','sms')),
  safe_message text not null,
  status text not null default 'queued'
    check (status in ('queued','sent','delivered','failed','skipped')),
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.hospital_investigations enable row level security;
alter table public.hospital_lab_orders enable row level security;
alter table public.hospital_lab_order_items enable row level security;
alter table public.hospital_lab_invoices enable row level security;
alter table public.hospital_payments enable row level security;
alter table public.hospital_audit_log enable row level security;
alter table public.hospital_notification_settings enable row level security;
alter table public.hospital_notification_queue enable row level security;

-- All active hospital members may use clinical/lab/billing data.
-- Only admin can manage the investigation catalogue and notification settings.
do $$
declare t text;
begin
  foreach t in array array[
    'hospital_investigations','hospital_lab_orders','hospital_lab_order_items',
    'hospital_lab_invoices','hospital_payments','hospital_audit_log',
    'hospital_notification_settings','hospital_notification_queue'
  ] loop
    execute format('drop policy if exists "hospital members access %I" on public.%I',t,t);
  end loop;
end $$;

create policy "hospital members access hospital_investigations" on public.hospital_investigations
for all to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active))
with check (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active));
create policy "hospital members access hospital_lab_orders" on public.hospital_lab_orders
for all to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active))
with check (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active));
create policy "hospital members access hospital_lab_order_items" on public.hospital_lab_order_items
for all to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active))
with check (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active));
create policy "hospital members access hospital_lab_invoices" on public.hospital_lab_invoices
for all to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active))
with check (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active));
create policy "hospital members access hospital_payments" on public.hospital_payments
for all to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active))
with check (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active));
create policy "hospital members access hospital_audit_log" on public.hospital_audit_log
for select to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active));
create policy "hospital members insert hospital_audit_log" on public.hospital_audit_log
for insert to authenticated with check (actor_id=auth.uid() and exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.is_active));
create policy "hospital admin access hospital_notification_settings" on public.hospital_notification_settings
for all to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.role='admin' and m.is_active))
with check (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.role='admin' and m.is_active));
create policy "hospital admin access hospital_notification_queue" on public.hospital_notification_queue
for all to authenticated using (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.role='admin' and m.is_active))
with check (exists(select 1 from public.hospital_members m where m.user_id=auth.uid() and m.role='admin' and m.is_active));

-- Do not put diagnosis, prescription, lab results, or other sensitive clinical details
-- in WhatsApp/SMS. The queue stores only a minimal notification summary.
