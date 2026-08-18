# Implementation Edit Plan (Intelligence: Supplier + Retailer only)

## Information gathered
- `frontend/src/pages/Intelligence.jsx` is currently a 24-line placeholder (“AI Intelligence Warming Up”).
- Existing frontend pages `DemandForecasting.jsx` and `Bottleneck.jsx` already use `react-chartjs-2` + `chart.js` and include dark theme chart defaults.
- `frontend/src/components/Sidebar.jsx` currently includes `/intelligence` with roles: `['ADMIN', 'DISTRIBUTOR', 'SUPPLIER']`.
- Repo has no requirement that Intelligence must call backend; your plan states all ML math is local, using formulas from `implementation1_plan.md`.

## Plan
### File 1: `frontend/src/pages/Intelligence.jsx`
- Replace the placeholder component with:
  - `Intelligence({ user })` top-level.
  - `isSupplier = user.role === 'SUPPLIER'`
  - `isRetailer = user.role === 'RETAILER'`
  - Render **only** the supplier or retailer subtree; otherwise show an access message.
- Implement two internal components (can be in same file):
  - `<SupplierIntelligence />`
    - KPI header bar.
    - S1 EOQ & ROP calculator:
      - Hardcoded sample table as specified.
      - Compute SS, ROP, EOQ, days remaining.
      - Status: `<= SS` critical, `<= ROP` reorder else OK.
      - Interactive table: each row expands a step-by-step breakdown.
    - S2 Bottleneck score chart:
      - Hardcoded 7 stages.
      - Compute bottleneck score and status thresholds (>=70 critical, >=40 warning, else OK).
      - Horizontal bar chart with color coding.
      - Show formula callout + summary counts.
    - S3 Production forecast:
      - Generate synthetic 24-month history in JS.
      - Compute ARIMA-like + XGBoost-like forecasts as per plan.
      - Ensemble α=0.6 and CI ±10%.
      - Line chart + forecast table.
  - `<RetailerIntelligence />`
    - KPI header bar.
    - R1 Smart reorder alert cards:
      - Hardcoded sample SKUs.
      - Compute SS, ROP, urgency score.
      - Render urgency-sorted cards + “Reorder Now” button (visual).
    - R2 Sales forecast:
      - Hardcoded SKU list with synthetic 12-month history per SKU.
      - Ensemble α=0.55 horizon 5 months CI ±12%.
      - SKU dropdown; update chart + mini table.
    - R3 ABC classification:
      - Hardcoded 8 products.
      - Compute revenue share, cumulative share sorted.
      - Classify A/B/C by cumulative thresholds 0–70/70–90/90–100.
      - Velocity score.
      - Render chart with A/B/C zones + table.
- Ensure local JS computations are deterministic and fast (use fixed synthetic generation with seeded math if needed).

### File 2: `frontend/src/components/Sidebar.jsx`
- Update `/intelligence` roles from `['ADMIN','DISTRIBUTOR','SUPPLIER']` to **only** `['SUPPLIER','RETAILER']`.

## Dependent files to edit
- `frontend/src/pages/Intelligence.jsx`
- `frontend/src/components/Sidebar.jsx`

## Followup steps
- Run frontend build/test to ensure no syntax or import issues.
  - From `frontend/`: `npm test` (if configured) and `npm run build`.


