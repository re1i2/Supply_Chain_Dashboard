import { useState, useEffect } from "react";

const riskColors = {
  Low: "#7c3aed",
  Medium: "#a855f7",
  High: "#e879f9",
  Critical: "#ff4dc4",
};

function useCountUp(target, duration = 1200, trigger = true) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let start = null;
    const num = parseFloat(target.toString().replace(/[^0-9.]/g, ""));
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(eased * num);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [trigger, target, duration]);
  return val;
}

export function KPICard({ kpi, index, visible }) {
  const num = useCountUp(kpi.value, 1000, visible);
  const isPercent = kpi.unit === "%";
  const isDays = kpi.unit === "days";
  const isDollar = kpi.value.includes("$");
  const displayVal = isDollar
    ? `$${(num / 1000000).toFixed(0)}M`
    : isPercent
    ? `${num.toFixed(0)}%`
    : isDays
    ? num.toFixed(1)
    : num.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return (
    <div
      className="kpi-card"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${
          index * 0.1
        }s`,
      }}
    >
      <div className="kpi-glow" />
      <div className="kpi-label">{kpi.label}</div>
      <div className="kpi-value">
        {displayVal}
        {isDays && <span className="kpi-unit"> days</span>}
      </div>
      <div className={`kpi-delta ${kpi.positive ? "positive" : "negative"}`}>
        {kpi.delta} vs last period
      </div>
    </div>
  );
}

export function BarChart({
  data: chartData,
  xKey,
  yKey,
  color = "#7c3aed",
  label,
}) {
  const max = Math.max(...chartData.map((d) => d[yKey]));
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="chart-wrap">
      <div className="chart-label">{label}</div>
      <div className="bar-chart">
        {chartData.map((d, i) => {
          const heightPct = (d[yKey] / max) * 100;
          return (
            <div key={i} className="bar-col">
              <div className="bar-val">
                {typeof d[yKey] === "number" && d[yKey] > 100
                  ? d[yKey].toLocaleString()
                  : d[yKey]}
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    height: animated ? `${heightPct}%` : "0%",
                    background: `linear-gradient(180deg, ${color}, ${color}55)`,
                    transition: `height 0.7s cubic-bezier(0.4,0,0.2,1) ${
                      i * 0.06
                    }s`,
                    boxShadow: `0 0 12px ${color}66`,
                    borderTop: `2px solid ${color}`,
                  }}
                />
              </div>
              <div className="bar-x">{d[xKey]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DataTable({ rows }) {
  const [sort, setSort] = useState({ key: "delay", dir: -1 });
  const sorted = [...rows].sort((a, b) => {
    const av = a[sort.key],
      bv = b[sort.key];
    return typeof av === "number"
      ? (av - bv) * sort.dir
      : String(av).localeCompare(String(bv)) * sort.dir;
  });
  const cols = [
    { key: "id", label: "Order ID" },
    { key: "route", label: "Route" },
    { key: "delay", label: "Delay (days)" },
    { key: "score", label: "Perf. Score" },
    { key: "risk", label: "Risk Level" },
  ];
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th
                key={c.key}
                onClick={() =>
                  setSort({
                    key: c.key,
                    dir: sort.key === c.key ? -sort.dir : -1,
                  })
                }
                className="sortable"
              >
                {c.label}{" "}
                {sort.key === c.key ? (sort.dir === -1 ? "↓" : "↑") : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={i} style={{ animationDelay: `${i * 0.03}s` }}>
              <td className="mono">{r.id}</td>
              <td>{r.route}</td>
              <td
                className={
                  r.delay > 4 ? "danger" : r.delay > 2 ? "warn" : "good"
                }
              >
                {r.delay}
              </td>
              <td>
                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{
                      width: `${r.score}%`,
                      background:
                        r.score > 80
                          ? "#7c3aed"
                          : r.score > 60
                          ? "#a855f7"
                          : "#ff4dc4",
                    }}
                  />
                  <span>{r.score}</span>
                </div>
              </td>
              <td>
                <span
                  className="risk-badge"
                  style={{
                    borderColor: riskColors[r.risk],
                    color: riskColors[r.risk],
                  }}
                >
                  {r.risk}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DonutChart({ segments }) {
  const total = segments.reduce((s, d) => s + d.count, 0);
  let cumulative = 0;
  const colors = ["#7c3aed", "#a855f7", "#e879f9", "#ff4dc4"];
  const paths = segments.map((seg, i) => {
    const pct = seg.count / total;
    const start = cumulative;
    cumulative += pct;
    const startAngle = start * 2 * Math.PI - Math.PI / 2;
    const endAngle = cumulative * 2 * Math.PI - Math.PI / 2;
    const r = 70,
      cx = 90,
      cy = 90;
    const x1 = cx + r * Math.cos(startAngle),
      y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle),
      y2 = cy + r * Math.sin(endAngle);
    const large = pct > 0.5 ? 1 : 0;
    return {
      d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`,
      color: colors[i],
    };
  });
  return (
    <div className="donut-wrap">
      <svg width="180" height="180" viewBox="0 0 180 180">
        <circle
          cx="90"
          cy="90"
          r="70"
          fill="transparent"
          stroke="#1a0a2e"
          strokeWidth="1"
        />
        {paths.map((p, i) => (
          <path key={i} d={p.d} fill={p.color} opacity="0.9" />
        ))}
        <circle cx="90" cy="90" r="40" fill="#0d0618" />
        <text
          x="90"
          y="86"
          textAnchor="middle"
          fill="#e2d9f3"
          fontSize="14"
          fontWeight="700"
        >
          10K
        </text>
        <text x="90" y="102" textAnchor="middle" fill="#7c3aed" fontSize="9">
          ORDERS
        </text>
      </svg>
      <div className="donut-legend">
        {segments.map((s, i) => (
          <div key={i} className="legend-item">
            <span className="legend-dot" style={{ background: colors[i] }} />
            <span className="legend-label">{s.level}</span>
            <span className="legend-pct">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MLGauge({ value, label, max = 1 }) {
  const pct = (value / max) * 100;
  const r = 54,
    cx = 70,
    cy = 70;
  const circumference = Math.PI * r;
  const offset = circumference - (pct / 100) * circumference;
  return (
    <div className="gauge-wrap">
      <svg width="140" height="85" viewBox="0 0 140 85">
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#1a0a2e"
          strokeWidth="10"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#7c3aed"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: "stroke-dashoffset 1.5s cubic-bezier(.4,0,.2,1)",
            filter: "drop-shadow(0 0 8px #7c3aed)",
          }}
        />
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          fill="#e2d9f3"
          fontSize="20"
          fontWeight="800"
        >
          {max === 1 ? value.toFixed(3) : `${value}%`}
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fill="#7c3aed" fontSize="9">
          {label}
        </text>
      </svg>
    </div>
  );
}

export function PredictionBox() {
  const [inputs, setInputs] = useState({
    geo: 0.6,
    weather: 0.4,
    port: 0.5,
    carrier: 0.7,
    distance: 3200,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const predict = () => {
    setLoading(true);
    setTimeout(() => {
      const delay = (
        inputs.geo * 4.8 +
        inputs.weather * 3.2 +
        inputs.port * 2.9 -
        inputs.carrier * 3.1 +
        inputs.distance / 4000
      ).toFixed(1);
      const risk =
        delay > 5
          ? "Critical"
          : delay > 3
          ? "High"
          : delay > 1.5
          ? "Medium"
          : "Low";
      const score = Math.max(10, Math.min(99, Math.round(100 - delay * 12)));
      setResult({ delay, risk, score });
      setLoading(false);
    }, 800);
  };

  return (
    <div className="prediction-box">
      <div className="pred-title">Prediction Engine</div>
      <div className="pred-inputs">
        {[
          { key: "geo", label: "Geopolitical Risk", max: 1, step: 0.01 },
          { key: "weather", label: "Weather Score", max: 1, step: 0.01 },
          { key: "port", label: "Port Congestion", max: 1, step: 0.01 },
          { key: "carrier", label: "Carrier Reliability", max: 1, step: 0.01 },
          { key: "distance", label: "Distance (km)", max: 20000, step: 100 },
        ].map(({ key, label, max, step }) => (
          <div key={key} className="pred-row">
            <label>{label}</label>
            <div className="pred-slider-wrap">
              <input
                type="range"
                min={0}
                max={max}
                step={step}
                value={inputs[key]}
                onChange={(e) =>
                  setInputs({ ...inputs, [key]: parseFloat(e.target.value) })
                }
              />
              <span className="pred-val">
                {key === "distance"
                  ? `${inputs[key].toLocaleString()} km`
                  : inputs[key].toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>
      <button className="pred-btn" onClick={predict} disabled={loading}>
        {loading ? "Computing..." : "Run Prediction"}
      </button>
      {result && (
        <div
          className="pred-result"
          style={{ borderColor: riskColors[result.risk] }}
        >
          <div className="pred-result-row">
            <div className="pred-metric">
              <div
                className="pred-metric-val"
                style={{ color: riskColors[result.risk] }}
              >
                {result.delay}d
              </div>
              <div className="pred-metric-label">Predicted Delay</div>
            </div>
            <div className="pred-metric">
              <div className="pred-metric-val">{result.score}</div>
              <div className="pred-metric-label">Performance Score</div>
            </div>
            <div className="pred-metric">
              <div className="pred-metric-val">
                <span
                  className="risk-badge"
                  style={{
                    borderColor: riskColors[result.risk],
                    color: riskColors[result.risk],
                  }}
                >
                  {result.risk}
                </span>
              </div>
              <div className="pred-metric-label">Risk Level</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
