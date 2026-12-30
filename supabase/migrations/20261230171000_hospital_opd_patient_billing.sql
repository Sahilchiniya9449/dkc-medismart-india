-- Thareja Hospital: OPD patient billing columns
alter table public.hospital_visits
  add column if not exists lab_bill_amount numeric(12,2) not null default 0,
  add column if not exists medicine_bill_amount numeric(12,2) not null default 0;

-- Backfill OPD totals for existing records (existing OPD fee remains intact).
update public.hospital_visits
set total_amount = coalesce(op_fee, 0)
  + coalesce(lab_bill_amount, 0)
  + coalesce(medicine_bill_amount, 0)
where visit_type = 'OPD';
