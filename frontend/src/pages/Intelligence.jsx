import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend
);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      mode: 'index',
      intersect: false,
      backgroundColor: '#162033',
      borderColor: '#1e2d47',
      borderWidth: 1,
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      padding: 10,
    },
  },
  scales: {
    x: { grid: { color: '#1e2d47' }, ticks: { color: '#475569', font: { size: 11 } } },
    y: { grid: { color: '#1e2d47' }, ticks: { color: '#475569', font: { size: 11 } } },
  },
};

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function round(n, digits = 2) {
  const p = Math.pow(10, digits);
  return Math.round(n * p) / p;
}

function Badge({ variant = 'ok', children }) {
  const cls =
    variant === 'crit'
      ? 'badge red'
      : variant === 'warn'
        ? 'badge yellow'
        : variant === 'ok'
          ? 'badge green'
          : 'badge';
  return <span className={cls}>{children}</span>;
}

function KPIHeader({ title, desc, kpis }) {
  return (
    <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
      <div>
        <div className="page-title">{title}</div>
        <div className="page-desc">{desc}</div>
      </div>
      {kpis?.length ? (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {kpis.map((k) => (
            <div key={k.label} className="metric-chip" style={{ minWidth: 140 }}>
              <span className="lbl">{k.label}</span>
              <span className="val">{k.value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function FormulaPanel({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="card-icon" style={{ background: 'var(--blue-soft)' }}>∑</div>
          {title}
        </div>
        <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => setOpen((v) => !v)}>
          {open ? 'Collapse' : 'Expand'}
        </button>
      </div>
      {open ? (
        <div style={{ padding: 16, color: 'var(--text-primary)' }}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

function StepExpander({ steps }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => setOpen((v) => !v)}>
        {open ? 'Hide' : 'View'} steps
      </button>
      {open ? (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
          {steps.map((s, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: idx === steps.length - 1 ? 0 : 8 }}>
              <div style={{ width: 18, height: 18, borderRadius: 6, background: 'var(--purple-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'var(--accent-2)' }}>
                {idx + 1}
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.5, color: 'var(--text-primary)' }}>{s}</div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SupplierIntelligence() {
  // S1 — EOQ & ROP
  const supplierSkus = useMemo(
    () => [
      { sku: 'A100', name: 'Raw Material A', dailyDemand: 14, leadTimeDays: 7, demandStdDev: 3.0, unitCost: 45, orderCost: 120, holdingPct: 0.25, currentStock: 420 },
      { sku: 'B200', name: 'Finished Good B', dailyDemand: 8, leadTimeDays: 10, demandStdDev: 2.0, unitCost: 125, orderCost: 200, holdingPct: 0.25, currentStock: 220 },
      { sku: 'C310', name: 'Component C', dailyDemand: 5, leadTimeDays: 12, demandStdDev: 1.5, unitCost: 22, orderCost: 80, holdingPct: 0.2, currentStock: 85 },
      { sku: 'D450', name: 'Packaging D', dailyDemand: 60, leadTimeDays: 5, demandStdDev: 10.0, unitCost: 3.2, orderCost: 50, holdingPct: 0.15, currentStock: 1800 },
      { sku: 'E501', name: 'Sub-assembly E', dailyDemand: 3, leadTimeDays: 14, demandStdDev: 1.0, unitCost: 89, orderCost: 150, holdingPct: 0.25, currentStock: 30 },
    ],
    []
  );

  const Z = 1.645; // 95% service level

  const inventoryComputed = useMemo(() => {
    return supplierSkus.map((r) => {
      const SS = Z * r.demandStdDev * Math.sqrt(r.leadTimeDays);
      const ROP = r.dailyDemand * r.leadTimeDays + SS;
      const D = r.dailyDemand * 365;
      const H = r.holdingPct * r.unitCost;
      const EOQ = Math.sqrt((2 * D * r.orderCost) / H);
      const daysRemaining = r.currentStock / r.dailyDemand;

      const status = r.currentStock <= SS ? 'CRITICAL' : r.currentStock <= ROP ? 'REORDER' : 'OK';
      const statusVariant = status === 'CRITICAL' ? 'crit' : status === 'REORDER' ? 'warn' : 'ok';

      const steps = [
        `Safety Stock (SS) = Z × σ × √L = ${Z.toFixed(3)} × ${r.demandStdDev} × √${r.leadTimeDays} = ${round(SS, 2)}`,
        `Reorder Point (ROP) = (d × L) + SS = (${r.dailyDemand} × ${r.leadTimeDays}) + ${round(SS, 2)} = ${round(ROP, 2)}`,
        `Annual Demand (D) = d × 365 = ${r.dailyDemand} × 365 = ${round(D, 0)}`,
        `Holding Cost (H) = h × unit_cost = ${r.holdingPct} × ${r.unitCost} = ${round(H, 2)}`,
        `EOQ = √(2 × D × S / H) = √(2 × ${round(D, 0)} × ${r.orderCost} / ${round(H, 2)}) = ${round(EOQ, 2)}`,
        `Days Remaining = current_stock / d = ${r.currentStock} / ${r.dailyDemand} = ${round(daysRemaining, 2)} days`,
        `Status: current_stock (${r.currentStock}) ${r.currentStock <= SS ? '≤ SS' : r.currentStock <= ROP ? '≤ ROP' : '> ROP'} → ${status}`,
      ];

      return { ...r, SS, ROP, EOQ, daysRemaining, status, statusVariant, steps };
    });
  }, [supplierSkus]);

  const kpisS1 = useMemo(() => {
    const total = inventoryComputed.length;
    const critical = inventoryComputed.filter((x) => x.status === 'CRITICAL').length;
    const reorder = inventoryComputed.filter((x) => x.status === 'REORDER').length;
    const ok = inventoryComputed.filter((x) => x.status === 'OK').length;
    return [
      { label: 'Total SKUs', value: total },
      { label: 'Critical', value: critical },
      { label: 'Reorder', value: reorder },
      { label: 'OK', value: ok },
    ];
  }, [inventoryComputed]);

  // S2 — Bottleneck score heatmap
  const stages = useMemo(
    () => [
      { stage: 'Procurement', delayRate: 0.08, throughputPct: 95, capacity: 100 },
      { stage: 'Inbound Logistics', delayRate: 0.22, throughputPct: 78, capacity: 90 },
      { stage: 'Warehousing', delayRate: 0.05, throughputPct: 99, capacity: 120 },
      { stage: 'Production', delayRate: 0.31, throughputPct: 69, capacity: 80 },
      { stage: 'Quality Control', delayRate: 0.12, throughputPct: 88, capacity: 100 },
      { stage: 'Dispatch', delayRate: 0.09, throughputPct: 91, capacity: 110 },
      { stage: 'Outbound Logistics', delayRate: 0.19, throughputPct: 81, capacity: 85 },
    ],
    []
  );

  const bottlenecks = useMemo(() => {
    return stages.map((s) => {
      const score = s.delayRate * 50 + (100 - s.throughputPct) * 0.5;
      const status = score >= 70 ? 'CRITICAL' : score >= 40 ? 'WARNING' : 'OK';
      const color = status === 'CRITICAL' ? '#ef4444' : status === 'WARNING' ? '#f59e0b' : '#10b981';
      return { ...s, score: round(score, 1), status, color };
    });
  }, [stages]);

  const kpisS2 = useMemo(() => {
    const critical = bottlenecks.filter((b) => b.status === 'CRITICAL').length;
    const warning = bottlenecks.filter((b) => b.status === 'WARNING').length;
    return { critical, warning };
  }, [bottlenecks]);

  // S3 — Production demand forecast (local synthetic)
  function seededGaussian(seed) {
    // Deterministic pseudo-random based on seed -> approx Gaussian via Box-Muller
    let x = Math.sin(seed) * 10000;
    let u1 = x - Math.floor(x);
    x = Math.sin(seed + 1.2345) * 10000;
    let u2 = x - Math.floor(x);
    u1 = u1 <= 0 ? 1e-9 : u1;
    const r = Math.sqrt(-2.0 * Math.log(u1));
    const theta = 2.0 * Math.PI * u2;
    return r * Math.cos(theta);
  }

  const forecast = useMemo(() => {
    const months = 24;
    const sales = [];
    for (let t = 0; t < months; t++) {
      const trend = 80 + (100 * t) / (months - 1); // 80 -> 180
      const seasonality = 20 * Math.sin((2 * Math.PI * t) / 12);
      const noise = seededGaussian(100 + t) * 6;
      const val = Math.max(0, trend + seasonality + noise);
      sales.push(val);
    }

    const horizon = 5;
    const X = (i) => sales[i];

    // ARIMA-like
    const arima = [];
    for (let h = 1; h <= horizon; h++) {
      const window = sales.slice(Math.max(0, months - 6), months - 1); // t-6..t-1 style on last point
      const MA6 = window.reduce((a, b) => a + b, 0) / window.length;
      const diffs = window.slice(1).map((v, idx) => v - window[idx]);
      const dMean = diffs.reduce((a, b) => a + b, 0) / Math.max(1, diffs.length);
      arima.push(MA6 + dMean * h);
    }

    // XGBoost-like simplified linear regression on handcrafted features
    // Build a small training matrix from last 12 points (deterministic)
    const buildFeaturesAt = (tIndex) => {
      // features: [trend_index, month, lag_1, rolling_3_avg]
      const month = tIndex % 12;
      const lag1 = tIndex > 0 ? X(tIndex - 1) : X(tIndex);
      const r3 = tIndex >= 2 ? (X(tIndex) + X(tIndex - 1) + X(tIndex - 2)) / 3 : X(tIndex);
      return [tIndex, month, lag1, r3];
    };

    // Normal equation w = (X^T X)^-1 X^T y (small dimensions; use pseudo inverse via adjoint for 4x4)
    // For simplicity and determinism, use ridge stabilization and a small solver.
    const horizonSteps = horizon;

    const trainStart = months - 12;
    const Xmat = [];
    const yvec = [];
    for (let t = trainStart; t < months; t++) {
      const feats = buildFeaturesAt(t);
      Xmat.push([1, ...feats]); // bias
      const target = t < months - 1 ? X(t + 1) : X(t);
      yvec.push(target);
    }

    const dim = 5; // [bias, trend_index, month, lag_1, rolling_3_avg]
    const XtX = Array.from({ length: dim }, () => Array(dim).fill(0));
    const Xty = Array(dim).fill(0);

    for (let i = 0; i < Xmat.length; i++) {
      const xi = Xmat[i];
      for (let a = 0; a < dim; a++) {
        Xty[a] += xi[a] * yvec[i];
        for (let b = 0; b < dim; b++) {
          XtX[a][b] += xi[a] * xi[b];
        }
      }
    }

    // Ridge term
    const ridge = 1e-3;
    for (let i = 0; i < dim; i++) XtX[i][i] += ridge;

    // Solve XtX * w = Xty using Gauss-Jordan (dim=5)
    const A = XtX.map((row) => row.slice());
    const B = Xty.slice();

    // Augment
    const M = A.map((row, i) => [...row, B[i]]);

    for (let col = 0; col < dim; col++) {
      // find pivot
      let pivot = col;
      for (let r = col + 1; r < dim; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
      }
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;

      const div = M[col][col] || 1e-12;
      for (let c = col; c < dim + 1; c++) M[col][c] = M[col][c] / div;

      for (let r = 0; r < dim; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        for (let c = col; c < dim + 1; c++) {
          M[r][c] -= factor * M[col][c];
        }
      }
    }

    const w = M.map((row) => row[dim]);

    // Forecast using features for future points (using synthetic month and lag1 approximated)
    // We'll extrapolate lag_1 from last known sales.
    const xgb = [];
    for (let h = 1; h <= horizonSteps; h++) {
      const tFuture = months - 1 + h;
      const month = tFuture % 12;
      const lag1 = sales[months - 1];
      const roll3Avg = (sales[months - 1] + sales[months - 2] + sales[months - 3]) / 3;
      const feats = [1, tFuture, month, lag1, roll3Avg];
      let pred = 0;
      for (let i = 0; i < dim; i++) pred += w[i] * feats[i];
      xgb.push(pred);
    }

    const alpha = 0.6;
    const ensemble = xgb.map((v, i) => alpha * v + (1 - alpha) * arima[i]);
    const lower = ensemble.map((v) => v * 0.9);
    const upper = ensemble.map((v) => v * 1.1);

    const lastMonth = 24;
    const labels = Array.from({ length: months + horizon }, (_, i) => (i < months ? `M${i + 1}` : `F${i - months + 1}`));

    const historyLabels = Array.from({ length: months }, (_, i) => `M${i + 1}`);
    const forecastLabels = Array.from({ length: horizon }, (_, i) => `F${i + 1}`);

    return {
      sales,
      arima,
      xgb,
      ensemble,
      lower,
      upper,
      historyLabels,
      forecastLabels,
      labels,
    };
  }, []);

  const lineData = useMemo(() => {
    // chart expects same length datasets; we use null gaps where not applicable
    const historyPart = forecast.sales;
    const horizon = forecast.horizon ?? 5;
    const forecastPart = forecast.ensemble;
    const upperPart = forecast.upper;
    const lowerPart = forecast.lower;

    const fullLen = historyPart.length + forecastPart.length;

    const series = (arr, offsetStart) => {
      const out = Array(fullLen).fill(null);
      for (let i = 0; i < arr.length; i++) out[offsetStart + i] = arr[i];
      return out;
    };

    return {
      labels: forecast.labels,
      datasets: [
        {
          label: 'Historical Sales',
          data: series(historyPart, 0),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.08)',
          pointRadius: 3,
          tension: 0.4,
          fill: true,
        },
        {
          label: 'Forecast',
          data: series(forecastPart, historyPart.length),
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139,92,246,0.06)',
          borderDash: [6, 3],
          pointRadius: 3,
          tension: 0.4,
          fill: false,
        },
        {
          label: 'Upper',
          data: series(upperPart, historyPart.length),
          borderColor: 'rgba(139,92,246,0.25)',
          borderDash: [3, 3],
          pointRadius: 0,
          tension: 0.4,
        },
        {
          label: 'Lower',
          data: series(lowerPart, historyPart.length),
          borderColor: 'rgba(139,92,246,0.25)',
          borderDash: [3, 3],
          pointRadius: 0,
          tension: 0.4,
        },
      ],
    };
  }, [forecast]);

  const historyAndForecastTable = useMemo(() => {
    return forecast.forecastLabels.map((lab, i) => ({
      period: lab,
      forecast: round(forecast.ensemble[i], 1),
      lower: round(forecast.lower[i], 1),
      upper: round(forecast.upper[i], 1),
    }));
  }, [forecast]);

  return (
    <div>
      <KPIHeader
        title="🧠 AI Intelligence"
        desc="Supplier view — inventory optimization, bottleneck risk, and production volume forecasting (local ML math)."
        kpis={kpisS1}
      />

      <div style={{ height: 18 }} />

      {/* S1 */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div className="card-title">
            <div className="card-icon" style={{ background: 'var(--purple-soft)' }}>
              📦
            </div>
            S1 — EOQ & ROP Calculator (Inventory Optimization)
          </div>
        </div>

        <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr', gap: 14 }}>
          <FormulaPanel title="Formulas (shown on-screen)" defaultOpen>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div><strong>Safety Stock</strong> &nbsp;SS = Z × σ × √L &nbsp;→ Z=1.645 (95% service level)</div>
              <div><strong>Reorder Point</strong> &nbsp;ROP = (d × L) + SS</div>
              <div><strong>Annual Demand</strong> &nbsp;D = d × 365</div>
              <div><strong>Holding Cost</strong> &nbsp;H = h × unit_cost</div>
              <div><strong>EOQ</strong> &nbsp;EOQ = √(2 × D × S / H)</div>
              <div><strong>Days Remaining</strong> &nbsp;= current_stock / d</div>
            </div>
          </FormulaPanel>

          <table className="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Daily Demand (d)</th>
                <th>SS</th>
                <th>ROP</th>
                <th>EOQ</th>
                <th>Days Remaining</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {inventoryComputed.map((row) => (
                <tr key={row.sku} style={{ cursor: 'pointer' }}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="tx-hash" style={{ background: 'var(--purple-soft)', color: 'var(--accent-2)', width: 'fit-content' }}>{row.sku}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{row.name}</span>
                    </div>
                  </td>
                  <td>{row.dailyDemand}</td>
                  <td style={{ color: 'var(--red)' }}>{round(row.SS, 2)}</td>
                  <td style={{ color: 'var(--yellow)' }}>{round(row.ROP, 2)}</td>
                  <td>{round(row.EOQ, 2)}</td>
                  <td style={{ fontWeight: 700 }}>{round(row.daysRemaining, 1)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      <Badge variant={row.statusVariant}>{row.status}</Badge>
                      <div style={{ minWidth: 220 }}>
                        <div style={{ position: 'relative', height: 8, background: 'var(--bg-hover)', borderRadius: 99, overflow: 'hidden' }}>
                          {(() => {
                            const max = Math.max(row.currentStock, row.ROP * 2, row.SS * 2, 100);
                            const pctOnHand = (row.currentStock / max) * 100;
                            const pctRop = (row.ROP / max) * 100;
                            const pctSS = (row.SS / max) * 100;
                            const barColor = row.currentStock <= row.SS ? '#ef4444' : row.currentStock <= row.ROP ? '#f59e0b' : '#10b981';
                            return (
                              <>
                                <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pctOnHand}%`, background: barColor, transition: 'width 0.5s ease' }} />
                                <div style={{ position: 'absolute', top: -3, left: `${pctRop}%`, width: 2, height: 14, background: '#f59e0b', borderRadius: 1 }} title={`ROP: ${round(row.ROP, 2)}`} />
                                <div style={{ position: 'absolute', top: -3, left: `${pctSS}%`, width: 2, height: 14, background: '#ef4444', borderRadius: 1 }} title={`SS: ${round(row.SS, 2)}`} />
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <StepExpander steps={row.steps} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* S2 */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div className="card-title">
            <div className="card-icon" style={{ background: 'var(--red-soft)' }}>⚠️</div>
            S2 — Bottleneck Score Heatmap
          </div>
        </div>

        <div style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr', gap: 14 }}>
          <FormulaPanel title="Bottleneck score math" defaultOpen>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div><strong>Bottleneck Score</strong> = (DelayRate × 50) + ((100 − Throughput%) × 0.5)</div>
              <div>Score ≥ 70 → 🔴 CRITICAL</div>
              <div>Score ≥ 40 → 🟡 WARNING</div>
              <div>Score &lt; 40 → 🟢 OK</div>
            </div>
          </FormulaPanel>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, alignItems: 'stretch' }}>
            <div className="card" style={{ background: 'transparent', border: '1px solid var(--border)' }}>
              <div style={{ padding: 10, borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-primary)' }}>Stage Bottleneck Scores</div>
              </div>
              <div style={{ height: 260 }}>
                <Bar
                  data={{
                    labels: bottlenecks.map((b) => b.stage),
                    datasets: [
                      {
                        label: 'Bottleneck Score',
                        data: bottlenecks.map((b) => b.score),
                        backgroundColor: bottlenecks.map((b) => b.color),
                        borderRadius: 8,
                        barThickness: 26,
                      },
                    ],
                  }}
                  options={{
                    ...chartDefaults,
                    indexAxis: 'y',
                    plugins: { legend: { display: false }, tooltip: chartDefaults.plugins.tooltip },
                    scales: {
                      x: { ...chartDefaults.scales.x, grid: { color: '#1e2d47' } },
                      y: { ...chartDefaults.scales.y, grid: { display: false } },
                    },
                  }}
                />
              </div>
            </div>

            <div className="card" style={{ border: '1px solid var(--border)' }}>
              <div style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Summary</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <div className="metric-chip" style={{ minWidth: 160 }}>
                    <span className="lbl">CRITICAL stages</span>
                    <span className="val" style={{ color: 'var(--red)' }}>{kpisS2.critical}</span>
                  </div>
                  <div className="metric-chip" style={{ minWidth: 160 }}>
                    <span className="lbl">WARNING stages</span>
                    <span className="val" style={{ color: 'var(--yellow)' }}>{kpisS2.warning}</span>
                  </div>
                </div>

                <div style={{ height: 12 }} />

                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  <div><strong>Interpretation:</strong> Higher score = higher predicted delay risk at that stage.</div>
                  <div>Use this to prioritize process fixes and capacity balancing.</div>
                </div>

                <div style={{ height: 14 }} />

                <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--accent)' }}>Highest risk stage</div>
                  {(() => {
                    const max = bottlenecks.slice().sort((a, b) => b.score - a.score)[0];
                    return (
                      <div style={{ marginTop: 6 }}>
                        <div style={{ fontSize: 14, fontWeight: 900, color: max?.color || 'var(--accent)' }}>{max?.stage}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Score: {max?.score}</div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* S3 */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div className="card-title">
            <div className="card-icon" style={{ background: 'var(--blue-soft)' }}>🔮</div>
            S3 — Production Demand Forecast (ARIMA + XGBoost Ensemble)
          </div>
        </div>

        <div style={{ padding: 16, display: 'grid', gap: 14 }}>
          <FormulaPanel title="Ensemble formulas" defaultOpen>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div><strong>Historical generation</strong>: trend + seasonality + Gaussian noise (clipped ≥ 0)</div>
              <div>Trend[t] = linspace(80 → 180), Seasonality = 20 × sin(2πt/12), ε ~ Normal(0, 6)</div>
              <div style={{ marginTop: 6 }}><strong>ARIMA-style</strong>: MA₆ + Δ × h</div>
              <div><strong>XGBoost-style</strong>: linear regression on features [trend_index, month, lag_1, rolling_3_avg]</div>
              <div><strong>Ensemble</strong> (α = 0.6): Forecast[h] = 0.6 × XGB[h] + 0.4 × ARIMA[h]</div>
              <div>Confidence Interval: ±10% (Upper = ×1.10, Lower = ×0.90)</div>
            </div>
          </FormulaPanel>

          <div className="card" style={{ border: '1px solid var(--border)' }}>
            <div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 900 }}>History + 5-Month Forecast + CI</div>
            </div>
            <div style={{ height: 320, padding: 12 }}>
              <Line
                data={lineData}
                options={{
                  ...chartDefaults,
                  scales: {
                    x: { ...chartDefaults.scales.x, grid: { color: '#1e2d47' } },
                    y: { ...chartDefaults.scales.y, beginAtZero: false },
                  },
                  plugins: {
                    ...chartDefaults.plugins,
                    legend: { display: true, labels: { color: '#94a3b8', font: { size: 11 } } },
                  },
                  interaction: { mode: 'index', intersect: false },
                }}
              />
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Forecast</th>
                <th>Lower</th>
                <th>Upper</th>
                <th>Δ vs last month</th>
              </tr>
            </thead>
            <tbody>
              {historyAndForecastTable.map((r, i) => {
                const prev = i === 0 ? forecast.sales[forecast.sales.length - 1] : forecast.ensemble[i - 1];
                const delta = r.forecast - prev;
                const deltaColor = delta >= 0 ? 'var(--green)' : 'var(--red)';
                return (
                  <tr key={r.period}>
                    <td className="primary">{r.period}</td>
                    <td style={{ color: 'var(--accent-2)', fontWeight: 700 }}>{r.forecast}</td>
                    <td>{r.lower}</td>
                    <td>{r.upper}</td>
                    <td style={{ fontWeight: 800, color: deltaColor }}>{delta >= 0 ? '+' : ''}{round(delta, 1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function RetailerIntelligence() {
  // R1
  const retailerSkus = useMemo(
    () => [
      { sku: 'RT-001', product: 'Amul Butter 500g', dailySales: 22, leadTime: 3, stdDev: 4.0, currentStock: 180 },
      { sku: 'RT-002', product: 'Maggi Noodles (Pack 12)', dailySales: 35, leadTime: 2, stdDev: 7.0, currentStock: 65 },
      { sku: 'RT-003', product: 'Surf Excel 1kg', dailySales: 18, leadTime: 4, stdDev: 3.5, currentStock: 20 },
      { sku: 'RT-004', product: 'Parle-G Biscuits (Box)', dailySales: 50, leadTime: 2, stdDev: 9.0, currentStock: 340 },
      { sku: 'RT-005', product: 'Colgate Toothpaste 200g', dailySales: 14, leadTime: 5, stdDev: 2.5, currentStock: 12 },
    ],
    []
  );

  const Z = 1.645;

  const alerts = useMemo(() => {
    return retailerSkus
      .map((r) => {
        const SS = Z * r.stdDev * Math.sqrt(r.leadTime);
        const ROP = r.dailySales * r.leadTime + SS;
        const urgency = 1 - clamp(r.currentStock / ROP, 0, 10);
        const statusVariant = r.currentStock <= SS ? 'crit' : r.currentStock <= ROP ? 'warn' : 'ok';
        const status = r.currentStock <= SS ? 'CRITICAL' : r.currentStock <= ROP ? 'REORDER' : 'OK';
        const daysUntil = r.dailySales > 0 ? r.currentStock / r.dailySales : 999;
        const max = Math.max(r.currentStock, ROP * 1.6, SS * 1.6, 50);
        const pctOnHand = (r.currentStock / max) * 100;
        const pctRop = (ROP / max) * 100;
        const pctSS = (SS / max) * 100;
        const barColor = statusVariant === 'crit' ? '#ef4444' : statusVariant === 'warn' ? '#f59e0b' : '#10b981';

        return {
          ...r,
          SS,
          ROP,
          urgency: round(urgency, 3),
          daysUntil,
          status,
          statusVariant,
          pctOnHand,
          pctRop,
          pctSS,
          barColor,
        };
      })
      .sort((a, b) => b.urgency - a.urgency);
  }, [retailerSkus]);

  const KPIcardsR1 = useMemo(() => {
    const critical = alerts.filter((a) => a.status === 'CRITICAL').length;
    const reorder = alerts.filter((a) => a.status === 'REORDER').length;
    const ok = alerts.filter((a) => a.status === 'OK').length;
    return [
      { label: 'Critical', value: critical },
      { label: 'Reorder', value: reorder },
      { label: 'OK', value: ok },
    ];
  }, [alerts]);

  // R2 — Sales Forecast (Retail) using local synthetic + ensemble (α=0.55, horizon=5, CI ±12%)
  const retailForecastModels = useMemo(() => {
    function seededGaussian(seed) {
      let x = Math.sin(seed) * 10000;
      let u1 = x - Math.floor(x);
      x = Math.sin(seed + 1.2345) * 10000;
      let u2 = x - Math.floor(x);
      u1 = u1 <= 0 ? 1e-9 : u1;
      const r = Math.sqrt(-2.0 * Math.log(u1));
      const theta = 2.0 * Math.PI * u2;
      return r * Math.cos(theta);
    }

    const horizon = 5;
    const months = 12;

    const mkSeries = (seedOffset, trendStart, trendEnd, seasonAmp) => {
      const sales = [];
      for (let t = 0; t < months; t++) {
        const trend = trendStart + ((trendEnd - trendStart) * t) / (months - 1);
        const seasonality = seasonAmp * Math.sin((2 * Math.PI * t) / 12);
        const noise = seededGaussian(200 + seedOffset + t) * 5;
        const val = Math.max(0, trend + seasonality + noise);
        sales.push(val);
      }
      return sales;
    };

    const forecastFor = (sales) => {
      const X = (i) => sales[i];

      // ARIMA-like
      const arima = [];
      for (let h = 1; h <= horizon; h++) {
        const window = sales.slice(Math.max(0, months - 6), months - 1);
        const MA6 = window.reduce((a, b) => a + b, 0) / window.length;
        const diffs = window.slice(1).map((v, idx) => v - window[idx]);
        const dMean = diffs.reduce((a, b) => a + b, 0) / Math.max(1, diffs.length);
        arima.push(MA6 + dMean * h);
      }

      // XGBoost-like linear regression on handcrafted features
      const buildFeaturesAt = (tIndex) => {
        const month = tIndex % 12;
        const lag1 = tIndex > 0 ? X(tIndex - 1) : X(tIndex);
        const r3 = tIndex >= 2 ? (X(tIndex) + X(tIndex - 1) + X(tIndex - 2)) / 3 : X(tIndex);
        return [tIndex, month, lag1, r3];
      };

      const dim = 5;
      const trainStart = months - 8;
      const Xmat = [];
      const yvec = [];
      for (let t = trainStart; t < months; t++) {
        const feats = buildFeaturesAt(t);
        Xmat.push([1, ...feats]);
        const target = t < months - 1 ? X(t + 1) : X(t);
        yvec.push(target);
      }

      const XtX = Array.from({ length: dim }, () => Array(dim).fill(0));
      const Xty = Array(dim).fill(0);

      for (let i = 0; i < Xmat.length; i++) {
        const xi = Xmat[i];
        for (let a = 0; a < dim; a++) {
          Xty[a] += xi[a] * yvec[i];
          for (let b = 0; b < dim; b++) {
            XtX[a][b] += xi[a] * xi[b];
          }
        }
      }

      const ridge = 1e-3;
      for (let i = 0; i < dim; i++) XtX[i][i] += ridge;

      const A = XtX.map((row) => row.slice());
      const B = Xty.slice();
      const M = A.map((row, i) => [...row, B[i]]);

      for (let col = 0; col < dim; col++) {
        let pivot = col;
        for (let r = col + 1; r < dim; r++) {
          if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
        }
        const tmp = M[col];
        M[col] = M[pivot];
        M[pivot] = tmp;

        const div = M[col][col] || 1e-12;
        for (let c = col; c < dim + 1; c++) M[col][c] = M[col][c] / div;

        for (let r = 0; r < dim; r++) {
          if (r === col) continue;
          const factor = M[r][col];
          for (let c = col; c < dim + 1; c++) {
            M[r][c] -= factor * M[col][c];
          }
        }
      }

      const w = M.map((row) => row[dim]);

      const xgb = [];
      for (let h = 1; h <= horizon; h++) {
        const tFuture = months - 1 + h;
        const month = tFuture % 12;
        const lag1 = sales[months - 1];
        const roll3Avg = (sales[months - 1] + sales[months - 2] + sales[months - 3]) / 3;
        const feats = [1, tFuture, month, lag1, roll3Avg];
        let pred = 0;
        for (let i = 0; i < dim; i++) pred += w[i] * feats[i];
        xgb.push(pred);
      }

      const alpha = 0.55;
      const ensemble = xgb.map((v, i) => alpha * v + (1 - alpha) * arima[i]);
      const lower = ensemble.map((v) => v * 0.88);
      const upper = ensemble.map((v) => v * 1.12);

      const labels = Array.from({ length: months + horizon }, (_, i) => (i < months ? `M${i + 1}` : `F${i - months + 1}`));
      const historyPart = sales;
      const series = (arr, offsetStart) => {
        const out = Array(months + horizon).fill(null);
        for (let i = 0; i < arr.length; i++) out[offsetStart + i] = arr[i];
        return out;
      };

      const lineData = {
        labels,
        datasets: [
          {
            label: 'Historical Sales',
            data: series(historyPart, 0),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.08)',
            pointRadius: 3,
            tension: 0.4,
            fill: true,
          },
          {
            label: 'Forecast',
            data: series(ensemble, months),
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139,92,246,0.06)',
            borderDash: [6, 3],
            pointRadius: 3,
            tension: 0.4,
            fill: false,
          },
          {
            label: 'Upper',
            data: series(upper, months),
            borderColor: 'rgba(139,92,246,0.25)',
            borderDash: [3, 3],
            pointRadius: 0,
            tension: 0.4,
          },
          {
            label: 'Lower',
            data: series(lower, months),
            borderColor: 'rgba(139,92,246,0.25)',
            borderDash: [3, 3],
            pointRadius: 0,
            tension: 0.4,
          },
        ],
      };

      const forecastLabels = Array.from({ length: horizon }, (_, i) => `F${i + 1}`);
      const tableRows = forecastLabels.map((lab, i) => ({
        period: lab,
        forecast: round(ensemble[i], 1),
        lower: round(lower[i], 1),
        upper: round(upper[i], 1),
      }));

      return {
        ensemble,
        lower,
        upper,
        lineData,
        tableRows,
      };
    };

    // Map each retailer SKU to its deterministic synthetic history
    const modelBySku = {};
    retailerSkus.forEach((r, idx) => {
      const sales = mkSeries(idx + 1, r.dailySales * 6, r.dailySales * 9, 0.45 * r.dailySales);
      modelBySku[r.sku] = forecastFor(sales);
    });

    return modelBySku;
  }, [retailerSkus]);

  const [activeRetailerSku, setActiveRetailerSku] = useState(retailerSkus[0]?.sku);
  const activeModel = retailForecastModels[activeRetailerSku];

  // R3 — ABC classification
  const abcProducts = useMemo(
    () => [
      { sku: 'RT-001', name: 'Amul Butter 500g', avgMonthlySales: 660, unitPrice: 58, avgDailySales: 660 / 30 },
      { sku: 'RT-002', name: 'Maggi Noodles', avgMonthlySales: 1050, unitPrice: 145, avgDailySales: 1050 / 30 },
      { sku: 'RT-003', name: 'Surf Excel 1kg', avgMonthlySales: 540, unitPrice: 220, avgDailySales: 540 / 30 },
      { sku: 'RT-004', name: 'Parle-G Box', avgMonthlySales: 1500, unitPrice: 85, avgDailySales: 1500 / 30 },
      { sku: 'RT-005', name: 'Colgate 200g', avgMonthlySales: 420, unitPrice: 95, avgDailySales: 420 / 30 },
      { sku: 'RT-006', name: 'Dettol Soap 3-Pack', avgMonthlySales: 280, unitPrice: 130, avgDailySales: 280 / 30 },
      { sku: 'RT-007', name: 'Lays Chips Family', avgMonthlySales: 820, unitPrice: 60, avgDailySales: 820 / 30 },
      { sku: 'RT-008', name: 'Tata Tea 500g', avgMonthlySales: 360, unitPrice: 180, avgDailySales: 360 / 30 },
    ],
    []
  );

  const abcComputed = useMemo(() => {
    const revenue = abcProducts.map((p) => ({
      ...p,
      revenue: p.unitPrice * p.avgMonthlySales,
    }));

    const totalRevenue = revenue.reduce((a, b) => a + b.revenue, 0) || 1;

    const withShare = revenue
      .map((p) => ({
        ...p,
        revenueShare: p.revenue / totalRevenue,
      }))
      .sort((a, b) => b.revenueShare - a.revenueShare);

    let cum = 0;
    const maxDaily = Math.max(...withShare.map((p) => p.avgDailySales), 1);

    const rows = withShare.map((p) => {
      cum += p.revenueShare;
      const cls = cum <= 0.7 ? 'A' : cum <= 0.9 ? 'B' : 'C';
      const velocity = (p.avgDailySales / maxDaily) * 100;
      return {
        ...p,
        cumulativeShare: cum,
        cls,
        velocity,
      };
    });

    const labels = rows.map((r) => r.sku);
    const cumPct = rows.map((r) => r.cumulativeShare * 100);

    return { rows, labels, cumPct };
  }, [abcProducts]);

  return (
    <div>
      <KPIHeader
        title="🧠 AI Intelligence"
        desc="Retailer view — smart reorder alerts, sales forecasting, and ABC classification (local ML math)."
        kpis={KPIcardsR1}
      />


      <div style={{ height: 18 }} />

      {/* R1 */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div className="card-title">
            <div className="card-icon" style={{ background: 'var(--purple-soft)' }}>🛒</div>
            R1 — Smart Reorder Alert Engine
          </div>
        </div>

        <div style={{ padding: 16, display: 'grid', gap: 14 }}>
          <FormulaPanel title="Reorder formulas" defaultOpen>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div><strong>Safety Stock</strong> &nbsp;SS = 1.645 × σ × √L</div>
              <div><strong>Reorder Point</strong> &nbsp;ROP = (d × L) + SS</div>
              <div><strong>Days Until Stockout</strong> &nbsp;= current_stock / d</div>
              <div><strong>Urgency Score</strong> &nbsp;= 1 − (current_stock / ROP)</div>
            </div>
          </FormulaPanel>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            {alerts.map((a) => (
              <div key={a.sku} className="card" style={{ margin: 0, border: '1px solid var(--border)', padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 13 }}>{a.product}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>SKU: {a.sku}</div>
                  </div>
                  <Badge variant={a.statusVariant}>{a.status}</Badge>
                </div>

                <div style={{ height: 10 }} />

                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Stock gauge</div>
                <div style={{ position: 'relative', height: 8, background: 'var(--bg-hover)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${a.pctOnHand}%`, background: a.barColor, transition: 'width 0.5s ease' }} />
                  <div style={{ position: 'absolute', top: -3, left: `${a.pctRop}%`, width: 2, height: 14, background: '#f59e0b', borderRadius: 1 }} title={`ROP: ${round(a.ROP, 2)}`} />
                  <div style={{ position: 'absolute', top: -3, left: `${a.pctSS}%`, width: 2, height: 14, background: '#ef4444', borderRadius: 1 }} title={`SS: ${round(a.SS, 2)}`} />
                </div>

                <div style={{ height: 10 }} />

                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>SS</div>
                    <div style={{ fontWeight: 900, color: 'var(--red)' }}>{round(a.SS, 1)}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ROP</div>
                    <div style={{ fontWeight: 900, color: 'var(--yellow)' }}>{round(a.ROP, 1)}</div>
                  </div>
                </div>

                <div style={{ height: 8 }} />

                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Days until stockout</div>
                <div style={{ fontSize: 26, fontWeight: 1000, lineHeight: 1, color: a.statusVariant === 'crit' ? 'var(--red)' : a.statusVariant === 'warn' ? 'var(--yellow)' : 'var(--green)' }}>
                  {round(a.daysUntil, 1)}d
                </div>

                <div style={{ height: 12 }} />

                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => {}}>
                  Reorder Now
                </button>

                <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                  Urgency: <strong style={{ color: 'var(--accent-2)' }}>{a.urgency}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* R2 */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div className="card-title">
            <div className="card-icon" style={{ background: 'var(--blue-soft)' }}>🔮</div>
            R2 — Sales Demand Forecast (Retail)
          </div>
        </div>

        <div style={{ padding: 16, display: 'grid', gap: 14 }}>
          <FormulaPanel title="Ensemble settings" defaultOpen>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div><strong>α</strong> = 0.55 (slightly more weight on ARIMA)</div>
              <div><strong>Horizon</strong> = 5 months</div>
              <div><strong>Confidence Interval</strong> = ±12%</div>
            </div>
          </FormulaPanel>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>Select SKU</div>
            <select
              className="btn btn-ghost"
              style={{ textAlign: 'left' }}
              value={activeRetailerSku}
              onChange={(e) => setActiveRetailerSku(e.target.value)}
            >
              {retailerSkus.map((r) => (
                <option key={r.sku} value={r.sku}>
                  {r.product} ({r.sku})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
            <div className="card" style={{ border: '1px solid var(--border)' }}>
              <div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 900, fontSize: 12 }}>History + Forecast + CI</div>
              </div>
              <div style={{ height: 300, padding: 12 }}>
                <Line
                  data={activeModel?.lineData}
                  options={{
                    ...chartDefaults,
                    scales: {
                      x: { ...chartDefaults.scales.x, grid: { color: '#1e2d47' } },
                      y: { ...chartDefaults.scales.y, beginAtZero: false },
                    },
                    plugins: {
                      ...chartDefaults.plugins,
                      legend: { display: true, labels: { color: '#94a3b8', font: { size: 11 } } },
                    },
                    interaction: { mode: 'index', intersect: false },
                  }}
                />
              </div>
            </div>

            <div className="card" style={{ border: '1px solid var(--border)', padding: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Confidence + trend</div>

              {(() => {
                const rows = activeModel?.tableRows ?? [];
                if (!rows.length) return <div style={{ color: 'var(--text-muted)' }}>No data</div>;
                const first = rows[0].forecast;
                const last = rows[rows.length - 1].forecast;
                const trend = last > first ? 'up' : last < first ? 'down' : 'flat';
                const conf = 100 - Math.min(25, (Math.abs(last - first) / Math.max(1, first)) * 120);
                return (
                  <>
                    <div style={{ fontWeight: 1000, fontSize: 30, color: trend === 'up' ? 'var(--green)' : trend === 'down' ? 'var(--red)' : 'var(--text-muted)' }}>
                      {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '→'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      Trend: {trend === 'up' ? 'Increasing' : trend === 'down' ? 'Decreasing' : 'Stable'}
                    </div>

                    <div style={{ height: 14 }} />

                    <div className="progress-bar" style={{ width: '100%', height: 12, background: 'var(--bg-hover)', borderRadius: 99 }}>
                      <div className="progress-fill" style={{ width: `${clamp(conf, 0, 100)}%`, background: 'var(--accent)' }} />
                    </div>
                    <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                      Confidence: <strong style={{ color: 'var(--accent-2)' }}>{clamp(conf, 0, 100).toFixed(0)}%</strong>
                    </div>

                    <div style={{ height: 14 }} />

                    <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Forecasted range</div>
                      <div style={{ fontWeight: 900, color: 'var(--text-primary)' }}>
                        {round(Math.min(...rows.map((r) => r.lower)), 1)} — {round(Math.max(...rows.map((r) => r.upper)), 1)} units
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Forecast</th>
                <th>Lower</th>
                <th>Upper</th>
              </tr>
            </thead>
            <tbody>
              {activeModel?.tableRows?.map((r) => (
                <tr key={r.period}>
                  <td className="primary">{r.period}</td>
                  <td style={{ color: 'var(--accent-2)', fontWeight: 700 }}>{r.forecast}</td>
                  <td>{r.lower}</td>
                  <td>{r.upper}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* R3 */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div className="card-title">
            <div className="card-icon" style={{ background: 'var(--green-soft)' }}>📊</div>
            R3 — ABC Product Classification (Pareto / ML Scoring)
          </div>
        </div>

        <div style={{ padding: 16, display: 'grid', gap: 14 }}>
          <FormulaPanel title="Pareto + velocity" defaultOpen>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <div><strong>Revenue Share</strong> = (unit_price × avg_monthly_sales) / Σ(all revenue)</div>
              <div><strong>Cumulative Share</strong> = running sum of sorted revenue_share</div>
              <div><strong>Class</strong>: A covers 0–70%, B covers 70–90%, C covers 90–100%</div>
              <div><strong>Velocity</strong> = avg_daily_sales / max_daily_sales × 100</div>
            </div>
          </FormulaPanel>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 520px', gap: 16 }}>
            <div className="card" style={{ border: '1px solid var(--border)', padding: 12 }}>
              <div style={{ fontWeight: 900, fontSize: 12, marginBottom: 8 }}>Cumulative revenue %</div>
              <div style={{ height: 280 }}>
                <Bar
                  data={{
                    labels: abcComputed.labels,
                    datasets: [
                      {
                        label: 'Cumulative %',
                        data: abcComputed.cumPct,
                        backgroundColor: abcComputed.rows.map((r) => (r.cls === 'A' ? '#10b981' : r.cls === 'B' ? '#f59e0b' : '#ef4444')),
                        borderRadius: 8,
                        borderWidth: 0,
                      },
                    ],
                  }}
                  options={{
                    ...chartDefaults,
                    indexAxis: 'x',
                    plugins: { legend: { display: false }, tooltip: chartDefaults.plugins.tooltip },
                    scales: {
                      x: { ...chartDefaults.scales.x, grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } },
                      y: { ...chartDefaults.scales.y, grid: { color: 'rgba(30,45,71,0.3)' }, ticks: { color: '#475569' } },
                    },
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#10b981' }} />A zone (0–70%)</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#f59e0b' }} />B zone (70–90%)</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#ef4444' }} />C zone (90–100%)</span>
              </div>
            </div>

            <div className="card" style={{ border: '1px solid var(--border)', padding: 12 }}>
              <div style={{ fontWeight: 900, fontSize: 12, marginBottom: 8 }}>ABC table</div>
              <table className="data-table" style={{ marginBottom: 0 }}>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Class</th>
                    <th>Revenue Share</th>
                    <th>Velocity</th>
                  </tr>
                </thead>
                <tbody>
                  {abcComputed.rows.map((r) => (
                    <tr key={r.sku}>
                      <td className="primary">{r.sku}</td>
                      <td>
                        <span
                          className={r.cls === 'A' ? 'badge green' : r.cls === 'B' ? 'badge yellow' : 'badge red'}
                        >
                          {r.cls}
                        </span>
                      </td>
                      <td style={{ fontWeight: 800 }}>{(r.revenueShare * 100).toFixed(1)}%</td>
                      <td style={{ color: 'var(--accent-2)', fontWeight: 800 }}>{r.velocity.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                Your A-class items generate{' '}
                <strong style={{ color: 'var(--accent-2)' }}>
                  {(abcComputed.rows.filter((x) => x.cls === 'A').reduce((a, b) => a + b.revenueShare, 0) * 100).toFixed(1)}%
                </strong>{' '}
                of revenue — prioritize these for restocking.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Intelligence({ user }) {
  const role = user?.role;
  const isSupplier = role === 'SUPPLIER';
  const isRetailer = role === 'RETAILER';

  if (isSupplier) return <SupplierIntelligence />;
  if (isRetailer) return <RetailerIntelligence />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">🧠 AI Intelligence</div>
        <div className="page-desc">Access restricted to SUPPLIER and RETAILER roles.</div>
      </div>
      <div className="card" style={{ padding: 24 }}>
        <div style={{ color: 'var(--text-muted)' }}>Your role: {role || 'UNKNOWN'}</div>
      </div>
    </div>
  );
}

