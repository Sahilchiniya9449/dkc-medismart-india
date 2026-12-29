# Thareja Child & General Hospital — HMS build specification

## Existing functionality retained
The existing secure login, patient master, OPD/IPD entry, editable records, bed/warmer/phototherapy/file/doctor/medicine/test charges, advance, and Supabase-backed record list remain in place. This build is additive; it does not drop or rewrite existing patient or visit data.

## Modules to build
1. Dashboard: daily OPD/IPD, current admissions, bed availability, lab workload, receipts, dues.
2. Patient master: unique hospital patient number, demographic/contact details, duplicate checks, visit timeline.
3. OPD: doctor, visit number, configurable fee, print/PDF slip, reprint, edit history.
4. IPD: admission/discharge, bed, daily bed/warmer/phototherapy rates, file/doctor/medicine/test/other charges, advance, final bill and discharge document.
5. Laboratory: configurable investigation catalogue and rates; in-house and referred tests; orders linked to patient/visit; sample and processing statuses; result entry with units/reference range; authorized verification; upload external PDF; printable report and invoice.
6. Billing & receipts: itemized OPD/IPD/lab charges, cash/UPI/card, advance, due, receipts, reprints, correction/refund reason.
7. Pharmacy/inventory: medicines issued to patients, batch/expiry and stock tracking.
8. Staff & HR: employee/sweeper records, joining date, designation, monthly salary, paid leave entitlement, leave applications/approval and active/left status. Salary records are admin-only. Payroll tracks each month’s salary, allowances, deductions, paid amount, partial payments and remaining due; salary payment history is retained.
9. Reports: daily/monthly collections, OPD/IPD, lab, doctor-wise, dues, expenses.
10. Notifications: WhatsApp first and SMS fallback for 7691009449 and 9413691800; configurable recipients. Include new OPD/IPD alerts and monthly staff payroll summaries (employee name/designation, month, net salary, paid and remaining due). Payroll creation/payment updates queue notices for both numbers. Actual delivery requires WhatsApp Business/SMS gateway credentials and delivery callbacks.
11. Audit & backup: record edit trail, who/when, secure exports and backups.

## Staff salary and leave details
- Record every employee including sweeper: name, designation, joining date, contact, monthly salary, paid leave entitlement and employment status.
- Record leave dates, type, days, reason and approval status; show leave used and remaining against configured entitlement.
- Create one payroll record per employee per month. Record gross/net salary, allowances, deductions, each partial/full payment, payment date/mode, paid total and remaining due.
- When monthly payroll is created or paid/due changes, queue a WhatsApp salary summary to both configured numbers. If WhatsApp is not delivered, SMS provider integration should send fallback. The SQL trigger queues notices only; it does not itself send messages.

## Important integration requirements
- WhatsApp delivery requires an approved WhatsApp Business Platform provider, business verification/templates and credentials.
- SMS fallback requires an SMS gateway, Indian DLT registration/templates and delivery callbacks.
- No notification is sent merely because phone numbers exist in settings. A secure server-side function and provider credentials are required.
- Detailed diagnosis, prescription, lab values and reports stay inside the authenticated portal; messages contain only patient/visit identifier, OPD/IPD event, timestamp, doctor and a secure sign-in link.
- PDF report storage should use a private Supabase Storage bucket with authenticated access.
- Lab reference ranges and result units are entered/configured by authorized staff; software does not diagnose or recommend treatment.

## Go-live sequence
1. Apply the additive SQL migration in Supabase SQL Editor.
2. Build and test the lab catalogue/order/result/invoice screens.
3. Add printable OPD/IPD/lab documents and PDF export.
4. Add role-specific navigation and audit logging.
5. Configure WhatsApp/SMS providers and test delivery to both approved numbers.
6. Test with dummy patients first; verify existing records remain intact before real use.
