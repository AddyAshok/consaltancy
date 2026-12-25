# WorkForce Connect (demo)

A frontend-only demo of a contract staffing platform: requirements, matching, attendance, invoicing and payouts,
with separate Admin, Company and Worker views. There is no backend; everything lives in your browser's localStorage.

## Run it

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for calculations, matching, validation and seed data
npm run build    # production build in dist/
```

Pick a role on the login screen. Use the menu at the top right to switch role or identity at any time.
**Admin > Settings > Reset demo data** restores the sample data, dated around today. Do this if you come back
after a week or more, since attendance is seeded for the week of the first visit.

## A five-minute tour

1. **Worker** (Ramesh Kumar): check in, then check out.
2. **Company** (Suryodaya Logistics): approve or dispute that record under Attendance. Post a requirement.
3. **Admin**: open the requirement, assign a suggested worker, approve the week, generate an invoice, release payouts.
4. **Company**: pay the invoice. **Worker**: open the payslip.

## Structure

```
src/
  components/   shared UI (DataTable, Modal, Drawer, Badge, ...) and layout/
  pages/        Login, admin/, company/, worker/
  routes/       route table, role guard, navigation config
  store/        Zustand stores: app data, toasts, confirm dialog
  data/         constants and the seed generator
  utils/        calculations, matching, validation, dates, formatting, selectors
```

## Business rules

| Rule | Value |
| --- | --- |
| Half-day | 50% of the daily rate |
| PF | 12% of basic, where basic is 50% of gross |
| ESI | 0.75% of gross, only when weekly gross is under ₹21,000 |
| Professional tax | ₹200 flat per weekly payslip, capped so net pay is never negative |
| Client invoice | wages + platform margin (default 15%), then 18% GST |

Assumptions:

- **Margin is charged on one side.** By default it is added to the client invoice. Admin > Settings can deduct it from
  worker payouts instead, but never both.
- **Each approved day is billed once and paid once.** After that the attendance record is locked. Days approved later go
  on a further invoice or a supplementary payout without a second professional tax deduction.
- **Current-week attendance is capped at 40 records and never dated in the future**, so opening the demo early in the
  week shows fewer. Four earlier weeks are seeded as history. Sunday is the weekly off.
- **Only KYC-verified workers can be deployed.** Requirements close automatically after their end date.
- **"Revenue this month"** is the pre-GST value of invoices issued this month.
- Selfies and documents never leave the page; only a flag or the file name is stored.
- PDF download uses the browser print dialog: choose "Save as PDF".
