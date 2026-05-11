import {
  Chart as ChartJS, BarElement, LineElement, PointElement,
  CategoryScale, LinearScale, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { fmt } from '../data/funds';

ChartJS.register(BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler);

const TT = {
  backgroundColor: '#1c2240', borderColor: 'rgba(255,255,255,.08)',
  borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#8892a4', padding: 10,
};

const PALETTE = ['#00e5c3','#8b5cf6','#3b82f6','#ec4899','#f59e0b','#10b981','#f97316','#6366f1','#06b6d4','#a78bfa'];

export default function SIPTracker({ funds, totals }) {
  const sipFunds  = funds.filter(f => f.sipAmount > 0);
  const totalSIP  = sipFunds.reduce((a, f) => a + f.sipAmount, 0);
  const totalInvested = totals?.totalInvested ?? 0;
  const totalGain     = (totals?.totalCurrent ?? 0) - totalInvested;

  // ── Month labels from fund data (all funds share same labels)
  const monthLabels = funds[0]?.monthLabels ?? [];

  // ── Stacked bar: monthly investment per fund
  const stackedDatasets = funds.map((f, i) => ({
    label: f.name.length > 25 ? f.name.slice(0, 23) + '…' : f.name,
    data: f.monthlyAmounts ?? [],
    backgroundColor: PALETTE[i % PALETTE.length] + 'cc',
    borderRadius: 4,
    stack: 'total',
  }));

  // ── Line: cumulative total invested per month
  const monthlyTotals = monthLabels.map((_, mi) =>
    funds.reduce((sum, f) => sum + ((f.monthlyAmounts ?? [])[mi] || 0), 0)
  );
  const cumulative = monthlyTotals.reduce((acc, v) => {
    acc.push((acc[acc.length - 1] || 0) + v); return acc;
  }, []);

  const stackedOpts = {
    responsive: true,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom', labels: { color: '#8892a4', font: { size: 10 }, boxWidth: 10, padding: 10 } },
      tooltip: { ...TT, callbacks: { label: c => c.raw ? ` ${c.dataset.label}: ${fmt(c.raw)}` : null, filter: i => i.raw > 0 } },
    },
    scales: {
      x: { stacked: true, ticks: { color: '#8892a4', font: { size: 11 } }, grid: { display: false } },
      y: { stacked: true, ticks: { color: '#8892a4', callback: v => '₹' + (v/1000).toFixed(0) + 'K' }, grid: { color: 'rgba(255,255,255,.04)' } },
    },
  };

  const cumulativeOpts = {
    responsive: true,
    plugins: {
      legend: { labels: { color: '#8892a4', font: { size: 11 }, boxWidth: 12 } },
      tooltip: { ...TT, callbacks: { label: c => ' Cumulative: ' + fmt(c.raw) } },
    },
    scales: {
      x: { ticks: { color: '#8892a4' }, grid: { display: false } },
      y: { ticks: { color: '#8892a4', callback: v => '₹' + (v/1000).toFixed(0) + 'K' }, grid: { color: 'rgba(255,255,255,.04)' } },
    },
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h2 className="section-title">SIP Tracker</h2>
        <span className="section-badge">{sipFunds.length} Active SIPs</span>
      </div>

      {/* Summary KPIs */}
      <div className="sip-summary-row">
        {[
          { label: 'Monthly SIP',      val: fmt(totalSIP),     cls: 'teal-text' },
          { label: 'Total Invested',   val: fmt(totalInvested),cls: '' },
          { label: 'Months Tracked',   val: monthLabels.length, cls: 'purple-text' },
          { label: 'Funds in SIP',     val: sipFunds.length,   cls: '' },
        ].map(k => (
          <div className="kpi-card" key={k.label}>
            <div className="kpi-label">{k.label}</div>
            <div className={`kpi-value ${k.cls}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Stacked monthly bar chart */}
      {monthLabels.length > 0 && (
        <div className="chart-card" style={{ marginBottom: '1.2rem' }}>
          <div className="card-title" style={{ marginBottom: '1rem' }}>
            Monthly SIP by Fund (Stacked)
          </div>
          <Bar
            data={{ labels: monthLabels, datasets: stackedDatasets }}
            options={stackedOpts}
          />
        </div>
      )}

      {/* Cumulative line chart */}
      {monthLabels.length > 0 && (
        <div className="chart-card" style={{ marginBottom: '1.4rem' }}>
          <div className="card-title" style={{ marginBottom: '1rem' }}>
            Cumulative Investment Over Time
          </div>
          <Line
            data={{
              labels: monthLabels,
              datasets: [{
                label: 'Cumulative Invested',
                data: cumulative,
                borderColor: '#00e5c3',
                borderWidth: 2,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#00e5c3',
                fill: true,
                backgroundColor: ctx => {
                  const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 200);
                  g.addColorStop(0, 'rgba(0,229,195,.2)');
                  g.addColorStop(1, 'rgba(0,229,195,0)');
                  return g;
                },
              }],
            }}
            options={cumulativeOpts}
          />
        </div>
      )}

      {/* Fund-level SIP breakdown */}
      <div className="section-header">
        <h3 className="section-title" style={{ fontSize: '.9rem' }}>Fund-wise Breakdown</h3>
      </div>
      <div className="table-wrap">
        <table className="fund-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Fund Name</th>
              <th>Category</th>
              <th>Current SIP/mo</th>
              <th>Total Invested</th>
              <th>Allocation %</th>
              {monthLabels.map(m => <th key={m}>{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {funds.map((f, idx) => (
              <tr key={f.id}>
                <td className="mono" style={{ color: 'var(--text3)' }}>{idx + 1}</td>
                <td>
                  <div className="fund-name-cell">
                    <span className="fn">{f.name}</span>
                    <span className="fa">{f.amc}</span>
                  </div>
                </td>
                <td>
                  <span className="tag" style={{ background: `${PALETTE[idx % PALETTE.length]}22`, color: PALETTE[idx % PALETTE.length] }}>
                    {f.category}
                  </span>
                </td>
                <td className="mono teal-text">{f.sipAmount > 0 ? fmt(f.sipAmount) : <span style={{color:'var(--text3)'}}>—</span>}</td>
                <td className="mono">{fmt(f.invested)}</td>
                <td className="mono">{f.currPct.toFixed(1)}%</td>
                {(f.monthlyAmounts ?? []).map((amt, mi) => (
                  <td key={mi} className="mono" style={{ color: amt > 0 ? 'var(--teal)' : 'var(--text3)', fontSize: '.78rem' }}>
                    {amt > 0 ? fmt(amt) : '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--bg3)' }}>
              <td colSpan={4} className="mono" style={{ fontWeight: 700, color: 'var(--text2)', padding: '.75rem 1rem', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.06em' }}>
                Monthly Total
              </td>
              <td className="mono" style={{ fontWeight: 700, padding: '.75rem 1rem' }}>{fmt(totalInvested)}</td>
              <td></td>
              {monthlyTotals.map((t, i) => (
                <td key={i} className="mono" style={{ fontWeight: 700, color: 'var(--teal)', padding: '.75rem 1rem', fontSize: '.78rem' }}>
                  {t > 0 ? fmt(t) : '—'}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
