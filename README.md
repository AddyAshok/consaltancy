# WorkForce Connect (demo)

A frontend-only demo of a contract staffing platform: requirements, matching, attendance, invoicing and payouts,
with a public landing page and separate Admin, Company and Worker views. There is no backend; everything lives in your browser's localStorage.

## Run it

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for calculations, matching, validation, exports and seed data
npm run build    # production build in dist/
npm run preview  # serve that build locally
```

The public site has a home page and `/services`, `/how-it-works`, `/jobs` (live requirements with open positions),
`/insights`, `/about`, `/stay-safe` and `/contact`. Photos are public domain; see `src/assets/photos/CREDITS.md`. Its contact form saves to this browser and shows up in
**Admin > Enquiries**; the newsletter form saves nothing. Pick a role at `/login`. Use the menu at the top right to switch role or identity at any time.
**Admin > Settings > Reset demo data** restores the sample data, dated around today. Do this if you come back
after a week or more, since attendance is seeded for the week of the first visit.

Upgrading from the first version replaces its saved demo data with a fresh sample set.

## Deploy to Vercel

1. Push the project to GitHub, then import the repository in Vercel.
2. Vercel detects Vite: build command `npm run build`, output directory `dist`. No environment variables are needed.
3. `vercel.json` sends every path to `index.html`, so refreshing a deep link such as `/company/post` works.
   `public/_redirects` does the same on Netlify.

## Salary slips and exports

- **Worker > Earnings** and **Admin > Payouts**: *Download PDF* gives a one-page A4 payslip.
- **Admin > Payouts**: *Download all payslips (ZIP)*, plus Excel, CSV and PDF exports of the table.
- **Invoices** download as PDF, and paid ones have a receipt.
- Plus Jakarta Sans is embedded in the PDFs because the standard PDF fonts have no ₹ sign.

## A five-minute tour

1. **Worker** (Ramesh Kumar): check in, then check out with overtime. Switch to हिंदी under Profile.
2. **Company** (Suryodaya Logistics): approve or dispute that record under Attendance. Post a requirement.
3. **Admin**: open the requirement, assign a suggested worker, approve the week, generate an invoice, release payouts.
4. **Company**: pay the invoice. **Worker**: download the payslip.

Ctrl/Cmd + K searches pages and records from anywhere.

## Structure

```
src/
  components/   ui/, layout/, charts/, animations/
  pages/        landing/, auth/, admin/, company/, worker/
  routes/       route table, role guard, navigation config
  store/        Zustand stores: app data, toasts, confirm dialog
  data/         constants and the seed generator
  hooks/        form handling, translation, first-load state
  utils/        calculations, insights (attendance, punctuality, fill rate), matching, selectors, PDF, exports, translations, validation, dates
```

## Business rules

| Rule | Value |
| --- | --- |
| Half-day | 50% of the daily rate |
| On time | checked in within 10 minutes of the shift start |
| Overtime | hours above 8 a day at 1.5 times the hourly rate (daily rate / 8) |
| Weekly gross | approved days x rate, plus overtime |
| PF | 12% of basic, where basic is 50% of gross |
| ESI | 0.75% of gross, only when weekly gross is under ₹21,000 |
| Professional tax | ₹200 flat per weekly payslip, capped so net pay is never negative |
| Client invoice | wages + platform margin (default 15%), then 18% GST |

PF, ESI, GST and margin can be changed in Admin > Settings.

Assumptions:

- **Margin is charged on one side.** By default it is added to the client invoice. Admin > Settings can deduct it from
  worker payouts instead, but never both.
- **Each approved day is billed once and paid once.** After that the attendance record is locked. Days approved later go
  on a further invoice or a supplementary payout without a second professional tax deduction.
- **Current-week attendance is capped at 40 records and never dated in the future**, so opening the demo early in the
  week shows fewer. Eight earlier weeks are seeded as history. Sunday is the weekly off.
- **Only KYC-verified workers can be deployed.** Requirements close automatically after their end date.
- **"Revenue this month"** is the pre-GST value of invoices issued this month.
- Selfies and documents never leave the page; only a flag or the file name is stored.
- **Payslips are weekly**, because payouts are. Each shows its month and exact period.
- **Mock parts:** login, GPS, site map, distances, reminders, payments and notifications are simulated. Landing page
  figures and testimonials are fictional.
- `xlsx` is installed from the official SheetJS CDN because the npm copy is outdated and has known vulnerabilities.
