import { useState, useEffect } from "react";
import "./styles.css";
import {
  KPICard,
  BarChart,
  DataTable,
  DonutChart,
  MLGauge,
  PredictionBox,
} from "./Components";

const data = {
  kpis: [
    {
      label: "Total Orders",
      value: "10,000",
      unit: "",
      delta: "+12.4%",
      positive: true,
    },
    {
      label: "OTD Rate",
      value: "82",
      unit: "%",
      delta: "-2.1%",
      positive: false,
    },
    {
      label: "Avg Delay",
      value: "2.3",
      unit: "days",
      delta: "+0.3d",
      positive: false,
    },
    {
      label: "Total Shipping Cost",
      value: "$45M",
      unit: "",
      delta: "+8.7%",
      positive: false,
    },
  ],
  routeDelay: [
    { route: "Asia-EU", delay: 3.8, orders: 2400 },
    { route: "NA-EU", delay: 1.9, orders: 1800 },
    { route: "Asia-NA", delay: 2.7, orders: 2100 },
    { route: "Domestic", delay: 0.9, orders: 1500 },
    { route: "Middle East", delay: 4.2, orders: 1200 },
    { route: "Africa-EU", delay: 5.1, orders: 1000 },
  ],
  monthlyOrders: [
    { month: "Jan", orders: 720 },
    { month: "Feb", orders: 680 },
    { month: "Mar", orders: 890 },
    { month: "Apr", orders: 950 },
    { month: "May", orders: 840 },
    { month: "Jun", orders: 1020 },
    { month: "Jul", orders: 980 },
    { month: "Aug", orders: 870 },
    { month: "Sep", orders: 920 },
    { month: "Oct", orders: 1100 },
    { month: "Nov", orders: 1050 },
    { month: "Dec", orders: 980 },
  ],
  tableData: [
    {
      id: "ORD-0021",
      route: "Asia-EU",
      delay: 5.2,
      score: 42,
      risk: "Critical",
    },
    { id: "ORD-1847", route: "NA-EU", delay: 1.1, score: 88, risk: "Low" },
    { id: "ORD-3302", route: "Asia-NA", delay: 3.7, score: 61, risk: "High" },
    { id: "ORD-0089", route: "Domestic", delay: 0.5, score: 94, risk: "Low" },
    {
      id: "ORD-2211",
      route: "Middle East",
      delay: 6.4,
      score: 31,
      risk: "Critical",
    },
    {
      id: "ORD-4405",
      route: "Africa-EU",
      delay: 7.1,
      score: 24,
      risk: "Critical",
    },
    { id: "ORD-1123", route: "NA-EU", delay: 0.8, score: 91, risk: "Low" },
    { id: "ORD-5580", route: "Asia-NA", delay: 2.3, score: 74, risk: "Medium" },
    { id: "ORD-6612", route: "Asia-EU", delay: 4.1, score: 53, risk: "High" },
    { id: "ORD-7741", route: "Domestic", delay: 0.2, score: 97, risk: "Low" },
  ],
  riskDist: [
    { level: "Low", count: 4820, pct: 48.2 },
    { level: "Medium", count: 2510, pct: 25.1 },
    { level: "High", count: 1370, pct: 13.7 },
    { level: "Critical", count: 1300, pct: 13.0 },
  ],
  ml: {
    r2: 0.745,
    mae: 1.24,
    rmse: 1.87,
    accuracy: 79.3,
    disruption: 13,
    features: [
      { name: "Geopolitical Risk", importance: 0.34 },
      { name: "Weather Score", importance: 0.27 },
      { name: "Port Congestion", importance: 0.19 },
      { name: "Carrier Reliability", importance: 0.12 },
      { name: "Distance", importance: 0.08 },
    ],
  },
};

export default function App() {
  const [page, setPage] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, [page]);

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="logo-mark" />
          <div>
            <div className="header-title">Supply Chain Intelligence</div>
            <div className="header-sub">Global Operations Dashboard</div>
          </div>
        </div>
        <nav className="nav">
          <button
            className={`nav-btn${page === 0 ? " active" : ""}`}
            onClick={() => setPage(0)}
          >
            Overview
          </button>
          <button
            className={`nav-btn${page === 1 ? " active" : ""}`}
            onClick={() => setPage(1)}
          >
            ML Analytics
          </button>
        </nav>
        <div className="header-status">
          <div className="status-dot" /> Live · Updated now
        </div>
      </header>

      <main className="main">
        {page === 0 ? (
          <>
            <section>
              <div className="section-heading">Key Performance Indicators</div>
              <div className="kpi-grid">
                {data.kpis.map((k, i) => (
                  <KPICard key={i} kpi={k} index={i} visible={visible} />
                ))}
              </div>
            </section>
            <section className="charts-row">
              <div className="chart-card">
                <BarChart
                  data={data.routeDelay}
                  xKey="route"
                  yKey="delay"
                  label="Avg Delay by Route (days)"
                />
              </div>
              <div className="chart-card">
                <BarChart
                  data={data.monthlyOrders}
                  xKey="month"
                  yKey="orders"
                  color="#a855f7"
                  label="Orders by Month"
                />
              </div>
            </section>
            <section>
              <div className="section-heading">Order Data</div>
              <DataTable rows={data.tableData} />
            </section>
          </>
        ) : (
          <>
            <section>
              <div className="section-heading">ML Model Performance</div>
              <div className="ml-grid">
                <div className="ml-card">
                  <div className="ml-card-title">Model Accuracy Metrics</div>
                  <div className="gauges-row">
                    <MLGauge value={data.ml.r2} label="R-Squared" />
                    <MLGauge
                      value={data.ml.accuracy}
                      label="Accuracy %"
                      max={100}
                    />
                  </div>
                </div>
                <div className="ml-card">
                  <div className="ml-card-title">Error Metrics</div>
                  <div className="metrics-grid">
                    <div className="metric-item">
                      <div className="metric-val">{data.ml.mae}</div>
                      <div className="metric-lbl">MAE (days)</div>
                    </div>
                    <div className="metric-item">
                      <div className="metric-val">{data.ml.rmse}</div>
                      <div className="metric-lbl">RMSE (days)</div>
                    </div>
                    <div className="metric-item">
                      <div className="metric-val">{data.ml.disruption}%</div>
                      <div className="metric-lbl">Disruption Rate</div>
                    </div>
                    <div className="metric-item">
                      <div className="metric-val">10K</div>
                      <div className="metric-lbl">Training Samples</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <section>
              <div className="section-heading">
                Risk Distribution & Feature Importance
              </div>
              <div className="ml-card">
                <div className="risk-section">
                  <DonutChart segments={data.riskDist} />
                  <div className="feature-importance">
                    <div className="ml-card-title">Feature Importance</div>
                    {data.ml.features.map((f, i) => (
                      <div key={i} className="feat-row">
                        <div className="feat-header">
                          <span>{f.name}</span>
                          <span>{(f.importance * 100).toFixed(0)}%</span>
                        </div>
                        <div className="feat-track">
                          <div
                            className="feat-fill"
                            style={{ width: `${f.importance * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            <section>
              <div className="section-heading">Delay Prediction Engine</div>
              <PredictionBox />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
