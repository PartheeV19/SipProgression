import { useState, useEffect } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { fmt, pct, cval, gain, ret, TAG_CLASSES, CHART_COLORS } from '../data/funds';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const TT = {
  backgroundColor: '#1c2240', borderColor: 'rgba(255,255,255,.08)',
  borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#8892a4', padding: 10,
};

function buildPortfolioData(range, totalInvested, totalCurrent) {
  const ranges = { '1m': 30, '3m': 90, '6m': 180, '1y': 365, 'all': 730 };
  const days = ranges[range] || 365;
  const pts  = Math.min(days, 55);
  const step = days / pts;
  const now  = new Date();
  const labels = [], invested = [], values = [];
  for (let i = 0; i <= pts; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - Math.round((pts - i) * step));
    labels.push(d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
    const p = i / pts;
    invested.push(Math.round(totalInvested * p));
    const noise = (Math.random() - 0.47) * (totalCurrent * 0.012);
    values.push(Math.round(totalInvested + (totalCurrent - totalInvested) * p + noise));
  }
  return { labels, invested, values };
}

export default function Overview({ funds, totals }) {
  const [range, setRange] = useState('1y');
  const totalInvested = totals?.totalInvested ?? funds.reduce((a, f) => a + f.invested, 0);
  const totalCurrent  = totals?.totalCurrent  ?? funds.reduce((a, f) => a + cval(f), 0);
  const totalSIP      = totals?.totalSIP      ?? funds.reduce((a, f) => a + (f.sipAmount || 0), 0);
  const totalGain     = totalCurrent - totalInvested;
  const totalRet      = totalInvested ? (totalGain / totalInvested) * 100 : 0;

  const [portfolioData, setPortfolioData] = useState(() => buildPortfolioData('1y', totalInvested, totalCurrent));
  useEffect(() => { setPortfolioData(buildPortfolioData(range, totalInvested, totalCurrent)); }, [range, totalInvested, totalCurrent]);

  // Donut: group by category
  const catTotals = {};
  funds.forEach(f => { catTotals[f.category] = (catTotals[f.category] || 0) + cval(f); });
  const catLabels = Object.keys(catTotals);
  const catValues = Object.values(catTotals);

  const lineData = {
    labels: portfolioData.labels,
    datasets: [
      {
        label: 'Portfolio Value', data: portfolioData.values,
        borderColor: '#00e5c3', borderWidth: 2, tension: 0.4,
        pointRadius: 0, fill: true,
        backgroundColor: ctx => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 280);
          g.addColorStop(0, 'rgba(0,229,195,.25)');
          g.addColorStop(1, 'rgba(0,229,195,0)');
          return g;
        },
      },
      {
        label: 'Invested', data: portfolioData.invested,
        borderColor: 'rgba(139,92,246,.7)', borderWidth: 2,
        borderDash: [5, 4], tension: 0.4, pointRadius: 0, fill: false,
      },
    ],
  };

  const lineOpts = {
    responsive: true, interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { color: '#8892a4', boxWidth: 12, font: { size: 11 } } },
      tooltip: { ...TT, callbacks: { label: c => ' ' + fmt(c.raw) } },
    },
    scales: {
      x: { ticks: { color: '#8892a4', maxTicksLimit: 8, font: { size: 10 } }, grid: { color: 'rgba(255,255,255,.04)' } },
      y: { ticks: { color: '#8892a4', callback: v => '₹' + (v / 1000).toFixed(0) + 'K', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,.04)' } },
    },
  };

  const donutData = {
    labels: catLabels,
    datasets: [{ data: catValues, backgroundColor: CHART_COLORS, borderWidth: 2, borderColor: '#1c2240', hoverOffset: 8 }],
  };
  const donutOpts = {
    responsive: true, cutout: '65%',
    plugins: {
      legend: { display: false },
      tooltip: { ...TT, callbacks: { label: c => ' ' + fmt(c.raw) + '  (' + (totalCurrent ? (c.raw / totalCurrent * 100).toFixed(1) : 0) + '%)' } },
    },
  };

  return (
    <div className="page-content">
      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Invested</div>
          <div className="kpi-value">{fmt(totalInvested)}</div>
          <div className="kpi-sub">Across {funds.length} funds</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Current Value</div>
          <div className={`kpi-value ${totalGain >= 0 ? 'gain-text' : 'loss-text'}`}>{fmt(totalCurrent)}</div>
          <div className={`kpi-sub ${totalGain >= 0 ? 'gain-text' : 'loss-text'}`}>
            {totalGain >= 0 ? '+' : ''}{fmt(totalGain)} total gain
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Absolute Return</div>
          <div className={`kpi-value ${totalRet >= 0 ? 'gain-text' : 'loss-text'}`}>{pct(totalRet)}</div>
          <div className="kpi-sub">Since inception</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Monthly SIP</div>
          <div className="kpi-value teal-text">{fmt(totalSIP)}</div>
          <div className="kpi-sub">{funds.filter(f => f.sipAmount > 0).length} active SIPs</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        <div className="chart-card wide">
          <div className="card-header">
            <div className="card-title">Portfolio Value Over Time</div>
            <div className="time-tabs">
              {['1m','3m','6m','1y','all'].map(r => (
                <button key={r} className={`ttab${range===r?' active':''}`} onClick={() => setRange(r)}>
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <Line data={lineData} options={lineOpts} />
        </div>
        <div className="chart-card">
          <div className="card-header"><div className="card-title">Asset Allocation</div></div>
          <Doughnut data={donutData} options={donutOpts} />
          <div className="donut-legend">
            {catLabels.map((l, i) => (
              <div className="legend-item" key={l}>
                <span className="legend-dot" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {l} {totalCurrent ? (catValues[i] / totalCurrent * 100).toFixed(1) : 0}%
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="section-header">
        <h2 className="section-title">Holdings</h2>
        <span className="section-badge">{funds.length} Funds</span>
      </div>
      <div className="table-wrap">
        <table className="fund-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Fund Name</th>
              <th>Category</th>
              <th>Invested</th>
              <th>Current Value</th>
              <th>Gain / Loss</th>
              <th>Return %</th>
              <th>Monthly SIP</th>
              <th>Alloc %</th>
            </tr>
          </thead>
          <tbody>
            {funds.map((f, idx) => {
              const g = gain(f), r = ret(f);
              const allocPct = totalCurrent ? (cval(f) / totalCurrent * 100).toFixed(1) : '—';
              return (
                <tr key={f.id}>
                  <td className="mono" style={{ color: 'var(--text3)' }}>{idx + 1}</td>
                  <td>
                    <div className="fund-name-cell">
                      <span className="fn">{f.name}</span>
                      <span className="fa">{f.amc}</span>
                    </div>
                  </td>
                  <td><span className={`tag ${TAG_CLASSES[f.category] || 'tag-other'}`}>{f.category}</span></td>
                  <td className="mono">{fmt(f.invested)}</td>
                  <td className="mono">{fmt(cval(f))}</td>
                  <td className={`mono ${g >= 0 ? 'gain-text' : 'loss-text'}`}>{g >= 0 ? '+' : ''}{fmt(g)}</td>
                  <td className={`mono ${r >= 0 ? 'gain-text' : 'loss-text'}`}>{pct(r)}</td>
                  <td className="mono teal-text">{f.sipAmount > 0 ? fmt(f.sipAmount) : <span style={{color:'var(--text3)'}}>—</span>}</td>
                  <td className="mono">{allocPct}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
