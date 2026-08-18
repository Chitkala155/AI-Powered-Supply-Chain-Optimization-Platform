# 🧠 AI Intelligence Page — Implementation Plan

**File to replace:** [`Intelligence.jsx`](file:///d:/com_Code/chainsight/frontend/src/pages/Intelligence.jsx) (currently a 24-line placeholder)  
**No backend changes needed** — all ML math runs in pure JavaScript inside the component.  
**Chart library already installed** — `react-chartjs-2` + `chart.js` is used in `DemandForecasting.jsx` and `Bottleneck.jsx`.

---

## Overview

The page detects the logged-in user's **role** (`SUPPLIER` or `RETAILER`) and renders a completely different set of ML sections tailored to their domain. Both views share the same premium dark-glass design system already in `index.css`.

---

## Role Switch Logic

```jsx
// Intelligence.jsx top-level
const isSupplier = user.role === 'SUPPLIER';
const isRetailer = user.role === 'RETAILER';
// Render supplier sections OR retailer sections based on role
```

---

## 🟦 SUPPLIER VIEW — 3 ML Sections

Supplier cares about: production planning, when to restock raw materials, and where their supply chain is breaking down.

---

### Section S1 — EOQ & ROP Calculator (Inventory Optimization)

**Purpose:** Tell the supplier exactly how much to order and when.

**Sample Data (hardcoded, realistic):**

| SKU | Name | Daily Demand (d) | Lead Time (L days) | Demand Std Dev (σ) | Unit Cost (₹) | Order Cost (S ₹) | Holding % (h) | Current Stock |
|-----|------|-----------------|-------------------|-------------------|--------------|-----------------|--------------|--------------|
| A100 | Raw Material A | 14 | 7 | 3.0 | ₹45 | ₹120 | 25% | 420 |
| B200 | Finished Good B | 8 | 10 | 2.0 | ₹125 | ₹200 | 25% | 220 |
| C310 | Component C | 5 | 12 | 1.5 | ₹22 | ₹80 | 20% | 85 |
| D450 | Packaging D | 60 | 5 | 10.0 | ₹3.2 | ₹50 | 15% | 1800 |
| E501 | Sub-assembly E | 3 | 14 | 1.0 | ₹89 | ₹150 | 25% | 30 |

**Formulas used (shown visually on-screen):**

```
Safety Stock    SS  = Z × σ × √L          Z = 1.645 (95% service level)
Reorder Point   ROP = (d × L) + SS
Annual Demand   D   = d × 365
Holding Cost    H   = h × unit_cost
EOQ             EOQ = √(2 × D × S / H)
Days Remaining      = current_stock / d
```

**Status Logic:**
- `current_stock ≤ SS`  → 🔴 CRITICAL
- `current_stock ≤ ROP` → 🟡 REORDER  
- else → 🟢 OK

**UI:**
- Top: 4 KPI cards (Total SKUs, Critical count, Reorder count, OK count)
- Formula explainer panel (collapsible, shows the math with variable definitions)
- Interactive table: each row shows SKU, daily demand, SS, ROP, EOQ, days remaining, status badge, stock bar
- Clicking any row expands a **step-by-step calculation breakdown** for that SKU

---

### Section S2 — Bottleneck Score Heatmap

**Purpose:** Show which supply chain stage is causing delays, scored mathematically.

**Sample Data (7 stages, hardcoded):**

| Stage | Base Delay Rate | Base Throughput% | Capacity |
|-------|----------------|-----------------|----------|
| Procurement | 8% | 95% | 100 |
| Inbound Logistics | 22% | 78% | 90 |
| Warehousing | 5% | 99% | 120 |
| Production | 31% | 69% | 80 |
| Quality Control | 12% | 88% | 100 |
| Dispatch | 9% | 91% | 110 |
| Outbound Logistics | 19% | 81% | 85 |

**Formula used (shown on screen):**

```
Bottleneck Score = (DelayRate × 50) + ((100 − Throughput%) × 0.5)

Score ≥ 70  → 🔴 CRITICAL
Score ≥ 40  → 🟡 WARNING
Score < 40  → 🟢 OK
```

**UI:**
- Horizontal bar chart (Chart.js `Bar` horizontal) — one bar per stage, colored by status (red/yellow/green)
- Score badge + status on each bar
- Formula callout box showing the math
- Summary row: "X stages critical, Y warnings"

---

### Section S3 — Production Demand Forecast (ARIMA + XGBoost Ensemble)

**Purpose:** Help the supplier plan production volumes for the next 5 months.

**Sample Data (24 months of synthetic history, generated in JS):**

```js
// Trend: linear growth from 80 → 180 units/month
// Seasonality: 20 × sin(2π × month / 12)  [peaks in summer]
// Noise: Gaussian(0, 6)
// Total: trend + seasonality + noise, clipped ≥ 0
```

**Formulas used (shown in formula panel):**

```
Historical generation:
  sales[t] = trend[t] + seasonality[t] + ε
  trend[t]      = linspace(80, 180, 24)[t]
  seasonality[t] = 20 × sin(2π × t / 12)
  ε ~ Normal(0, 6)

ARIMA-style (Moving Average + Trend):
  MA₆     = mean(sales[t-6 .. t-1])
  Δ       = mean(diff(sales[t-6 .. t-1]))
  ARIMA[t+h] = MA₆ + Δ × h

XGBoost-style (Linear Regression on features):
  Features: [trend_index, month, lag_1, rolling_3_avg]
  Weights solved via Normal Equation: w = (XᵀX)⁻¹ Xᵀy
  XGB[t+h]   = w · [1, trend+h, month, lag₁, roll₃]

Ensemble (α = 0.6):
  Forecast[h] = 0.6 × XGB[h] + 0.4 × ARIMA[h]

Confidence Interval (±10%):
  Upper[h] = Forecast[h] × 1.10
  Lower[h] = Forecast[h] × 0.90
```

**UI:**
- Line chart with historical (blue), forecast (purple dashed), upper/lower CI bands (faint)
- Formula panel showing the blend equation and what α = 0.6 means
- Forecast table: Date | Forecast | Lower | Upper | Δ vs last month

---

## 🟩 RETAILER VIEW — 3 ML Sections

Retailer cares about: when to reorder stock, predicting what customers will buy, and which products to promote.

---

### Section R1 — Smart Reorder Alert Engine

**Purpose:** Tell the retailer which products they need to reorder NOW using ROP/SS math.

**Sample Data (5 retail SKUs, hardcoded):**

| SKU | Product | Daily Sales | Lead Time | Std Dev | Current Stock | Reorder Point | Safety Stock |
|-----|---------|------------|----------|---------|--------------|---------------|--------------|
| RT-001 | Amul Butter 500g | 22 | 3 | 4.0 | 180 | 95 | 22 |
| RT-002 | Maggi Noodles (Pack 12) | 35 | 2 | 7.0 | 65 | 84 | 23 |
| RT-003 | Surf Excel 1kg | 18 | 4 | 3.5 | 20 | 85 | 18 |
| RT-004 | Parle-G Biscuits (Box) | 50 | 2 | 9.0 | 340 | 118 | 30 |
| RT-005 | Colgate Toothpaste 200g | 14 | 5 | 2.5 | 12 | 91 | 14 |

**Formulas (identical to S1 but framed for retail "reorder from supplier"):**

```
Safety Stock    SS  = 1.645 × σ × √L
Reorder Point   ROP = (d × L) + SS
Days Until Stockout = current_stock / d
Urgency Score       = 1 − (current_stock / ROP)   [higher = more urgent]
```

**UI:**
- Urgency-sorted card list (not a table) — each card shows:
  - Product name + SKU
  - Visual stock gauge (current vs ROP vs SS)
  - Days until stockout (large colored number)
  - "Reorder Now" action button (visual only)
  - The calculated SS and ROP values shown explicitly
- Formula explainer at top

---

### Section R2 — Sales Demand Forecast (Retail)

**Purpose:** Predict next 5 months of customer demand for top retail SKUs.

**Sample Data:** 5 SKUs × 12 months of history (synthetic, generated in JS per SKU with different trend/seasonal patterns)

**Formulas:** Same ensemble as S3 above (ARIMA + XGBoost blend) but with retail-specific parameters:
```
α = 0.55  (slightly more weight on ARIMA for retail — sales are noisier)
Horizon = 5 months
CI = ±12% (retail has higher variance)
```

**UI:**
- SKU selector dropdown (5 products)
- Line chart updates when you change SKU
- Below chart: confidence score bar + trend direction
- Mini forecast table for selected SKU

---

### Section R3 — ABC Product Classification (Pareto / ML Scoring)

**Purpose:** Classify products by revenue contribution using Pareto analysis — a key retail ML tool.

**Formula (shown on screen):**

```
Revenue Share[i] = (unit_price × avg_monthly_sales) / Σ(all revenue)
Cumulative Share = running sum of revenue_share (sorted descending)

Classification:
  A-class: top products covering 0–70% cumulative revenue  → high priority
  B-class: next products covering 70–90%                   → medium priority  
  C-class: remaining products covering 90–100%             → low priority

Velocity Score = avg_daily_sales / max_daily_sales × 100
```

**Sample Data (8 retail products, hardcoded):**

| SKU | Product | Avg Monthly Sales | Unit Price ₹ |
|-----|---------|------------------|-------------|
| RT-001 | Amul Butter 500g | 660 | 58 |
| RT-002 | Maggi Noodles | 1050 | 145 |
| RT-003 | Surf Excel 1kg | 540 | 220 |
| RT-004 | Parle-G Box | 1500 | 85 |
| RT-005 | Colgate 200g | 420 | 95 |
| RT-006 | Dettol Soap 3-Pack | 280 | 130 |
| RT-007 | Lays Chips Family | 820 | 60 |
| RT-008 | Tata Tea 500g | 360 | 180 |

**UI:**
- Horizontal stacked bar chart showing cumulative revenue % with A/B/C zones marked
- Table with Class badge (A=green, B=yellow, C=red), revenue share %, velocity score
- Callout: "Your A-class items generate X% of revenue — prioritize these for restocking"

---

## File Changes

### [MODIFY] [Intelligence.jsx](file:///d:/com_Code/chainsight/frontend/src/pages/Intelligence.jsx)

Complete rewrite from 24-line stub to ~400-line full component. Structure:

```
Intelligence({ user })
  ├── isSupplier → <SupplierIntelligence />
  │     ├── KPI header bar
  │     ├── <Section> EOQ & ROP Table + step-by-step expander
  │     ├── <Section> Bottleneck Score Bar Chart
  │     └── <Section> Production Forecast Line Chart
  └── isRetailer → <RetailerIntelligence />
        ├── KPI header bar
        ├── <Section> Smart Reorder Alert Cards
        ├── <Section> Sales Forecast (per-SKU selector)
        └── <Section> ABC Classification Chart + Table
```

> [!NOTE]
> All ML math is written in plain JavaScript using `Math.sqrt`, `Math.sin`, array operations. No external ML library needed. The same algorithms from `ml/demand_forecasting.py`, `ml/inventory_optimizer.py`, and `ml/bottleneck_detector.py` are ported to JS.

### [MODIFY] [Sidebar.jsx](file:///d:/com_Code/chainsight/frontend/src/components/Sidebar.jsx)

Add `RETAILER` to the roles that can see `/intelligence`:

```diff
- roles: ['ADMIN', 'DISTRIBUTOR', 'SUPPLIER']
+ roles: ['ADMIN', 'DISTRIBUTOR', 'SUPPLIER', 'RETAILER']
```

---

## Formula Summary Table

| Formula | Where Used | Roles |
|---------|-----------|-------|
| `SS = Z × σ × √L` | S1, R1 | Both |
| `ROP = (d × L) + SS` | S1, R1 | Both |
| `EOQ = √(2DS/H)` | S1 | Supplier |
| `Days = stock / d` | S1, R1 | Both |
| `Bottleneck = (DR×50) + ((100−T)×0.5)` | S2 | Supplier |
| `ARIMA: MA + Δ×h` | S3, R2 | Both |
| `XGB: w·features (Normal Eq.)` | S3, R2 | Both |
| `Ensemble = α·XGB + (1−α)·ARIMA` | S3, R2 | Both |
| `CI = forecast ± 10%` | S3, R2 | Both |
| `Revenue Share = (price × sales) / Σ` | R3 | Retailer |
| `ABC Cumulative Pareto` | R3 | Retailer |
| `Urgency = 1 − (stock/ROP)` | R1 | Retailer |

---

## Open Questions

> [!IMPORTANT]
> **Q1: Should the Sidebar be updated to show `/intelligence` to RETAILER users?**  
> Currently it's only visible to ADMIN, DISTRIBUTOR, SUPPLIER. We'll add RETAILER.

> [!NOTE]  
> **Q2: Do you want the formula panels open by default or collapsed?**  
> My suggestion: show them open. They make the page feel mathematically rich.

> [!NOTE]
> **Q3: Should the forecast use the 5 retail SKUs from sample data, or should it read real products from the backend?**  
> Plan is to use hardcoded sample data (no extra API calls). The existing `/forecast` page already uses the backend — this page is purely local ML computation.
