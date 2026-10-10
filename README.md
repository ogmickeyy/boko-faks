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
`nRisk scores are calculated using a fictional classroom model: min(spend share / 25%, 1) × 60 + min(contract value / annual spend / 3, 1) × 40, rounded to a whole number. Zero spend with a positive contract contributes 40 contract exposure points. All supplier scores recalculate when financial records change. Supplier names are unchanged; all financial data remains randomized and fictional.
