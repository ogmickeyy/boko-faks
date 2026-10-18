# Procurement Intelligence

A responsive procurement dashboard inspired by a supplier battle-card workflow. All initial financial figures and supplier performance scores are randomized sample data. No real supplier claims or financial forecasts are made.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

```sh
npm test
npm run build
```

## Features

- Dashboard totals calculated from editable supplier records
- Annual spend and proportional month/quarter estimates
- Monthly spend distribution and category allocation
- Supplier search, risk filters, and add/edit forms
- Supplier battle cards with generation timestamps and downloadable text briefings
- Contract renewal register
- Buyer notes, CSV export, and validated JSON backup/restore
- Responsive layout, keyboard-accessible forms, and print styling

## Storage and access

This first version is a working sample-data application. Supplier records are saved in localStorage in the current browser. Data is not shared between users or devices, and there is no employee authentication. Only enter demonstration data. For a production internal system, add company SSO, a shared database, role-based access and audit history before importing confidential procurement records. Vercel deployment protection can additionally restrict access at the hosting layer where supported by your plan.

## Deploy from GitHub to Vercel

Push this folder as the root of a GitHub repository. Import the repository into Vercel and select the Vite framework preset. Build command: `npm run build`; output directory: `dist`. No environment variables are required for the sample workspace. Subsequent pushes deploy through the Git integration.

## Sample-data semantics

Risk: low below 35, moderate 35–64, high 65+. Savings estimates are annual spend multiplied by each supplier's savings target. The month and quarter dashboard filters divide annual spending and savings by 12 and 4; they are estimates, not transaction-level accounting. The monthly chart distributes annual spending across 12 randomized weights which sum to the supplier's annual spend. Editing a supplier marks an existing battle card outdated; generating it refreshes the timestamp. Names are references for the demo, not endorsements or verified company performance.

## Fictional company finances and risk

Company revenue, net profit, expenses, liabilities, debt, employee count, credit score and legal form are fictional randomized values. Existing records receive these fields once without changing names or notes. Credit standing and the letter rating are derived from the editable credit score. Debt is part of liabilities and cannot exceed them.

Risk uses profit margin (25 points; zero risk at 15% margin, maximum at -15%), expense/revenue ratio (20 points; zero at 70%, maximum at 110%), liabilities/revenue (25 points; maximum at 120%), debt/revenue (20 points; maximum at 80%), and credit score (10 points; higher credit means lower risk). Contributions are clamped to their bounds and the total rounded to 0–100. At zero revenue, positive obligations or expenses receive maximum points for the relevant ratio. Employees and entity type do not affect the score. This classroom model is fictional, not a real credit assessment.


## Logistics analytics

The Logistics / Логистика page supports English and Macedonian, editable shipments linked to suppliers and materials, inventory counts, lead times, three historical consumption periods, shipment filters, JSON backup/restore and CSV export. It starts with labeled fictional records. Logistics data uses a separate browser storage key (`procurement-logistics-v1`); supplier backups and supplier reset do not include or reset logistics. Export a logistics backup separately. Restored supplier IDs may no longer match shipment records; edit affected shipments to select a supplier.

KPIs cover received orders: on-time rate, mean nonnegative days late (including zero), fully fulfilled order rate, and actual-versus-planned cost variance. Missing denominators display a dash. Open overdue orders are counted separately. The three-period consumption chart uses equal 30-day periods, oldest to newest (P1–P3). Daily demand is total consumption / 90; the next 30-day estimate is its three-period average. Suggested purchase is max(0, forecast + minimum reserve − physical stock − pending quantities due today through 30 days). Overdue incoming shipments are excluded. Inventory is critical below minimum reserve or when coverage is shorter than lead time. Receiving shipments does not automatically mutate physical inventory; update the count separately to avoid double counting.

Delay assessment is the historical late-receipt rate of the same supplier, with sample size and an insufficient-sample label below five completed orders. It is descriptive, not a calibrated probability or trained ML model; overdue orders are explicitly identified. This version stores period totals rather than individual consumption transactions and has no shared backend.
