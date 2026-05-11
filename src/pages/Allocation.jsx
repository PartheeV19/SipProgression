import {
  Chart as ChartJS, ArcElement, BarElement,
  CategoryScale, LinearScale, Tooltip, Legend,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { fmt, pct, cval, TAG_CLASSES, CHART_COLORS, CATEGORY_RECOMMENDED } from '../data/funds';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const TT = {
  backgroundColor: '#1c2240', borderColor: 'rgba(255,255,255,.08)',
  borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#8892a4', padding: 10,
};

export default function Allocation({ funds, sectorAlloc, totals }) {
  const totalVal = totals?.totalCurrent ?? funds.reduce((a, f) => a + cval(f), 0);

  // ── By category (from fund rows) ────────────────────────────
  const catTotals = {};
  funds.forEach(f => { catTotals[f.category] = (catTotals[f.category] || 0) + cval(f); });

  // ── By sector (from the sector summary in Excel) ────────────
  const hasSector = sectorAlloc && sectorAlloc.length > 0;
  const sectorLabels  = hasSector ? sectorAlloc.map(s => s.sector) : [];
  const sectorValues  = hasSector ? sectorAlloc.map(s => s.invested) : [];
  const sectorTotal   = sectorValues.reduce((a, b) => a + b, 0);

  // ── By SIP vs Lumpsum ───────────────────────────────────────
  const sipTotal  = funds.reduce((a, f) => a + (f.sipAmount > 0 ? f.invested : 0), 0);
  const lumpTotal = funds.reduce((a, f) => a + (f.sipAmount === 0 ? f.invested : 0), 0);

  const pieOpts = (total) => ({
    responsive: true, cutout: '60%',
    plugins: {
      legend: { position: 'bottom', labels: { color: '#8892a4', font: { size: 11 }, boxWidth: 12, padding: 12 } },
      tooltip: { ...TT, callbacks: { label: c => ` ${(total ? (c.raw / total * 100).toFixed(1) : 0)}%  (${fmt(c.raw)})` } },
    },
  });

  const barOpts = {
    responsive: true, indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: { ...TT, callbacks: { label: c => ' ' + fmt(c.raw) } },
    },
    scales: {
      x: { ticks: { color: '#8892a4', callback: v => '₹' + (v / 1000).toFixed(0) + 'K' }, grid: { color: 'rgba(255,255,255,.04)' } },
      y: { ticks: { color: '#8892a4' }, grid: { display: false } },
    },
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h2 className="section-title">Portfolio Allocation</h2>
        <span className="section-badge">Total: {fmt(totalVal)}</span>
      </div>

      <div className="charts-row">
        {/* Category donut */}
        <div className="chart-card">
          <div className="card-title" style={{ marginBottom: '1rem' }}>By Category</div>
          <Doughnut
            data={{
              labels: Object.keys(catTotals),
              datasets: [{ data: Object.values(catTotals), backgroundColor: CHART_COLORS, borderWidth: 2, borderColor: '#1c2240', hoverOffset: 8 }],
            }}
            options={pieOpts(totalVal)}
          />
        </div>

        {/* Sector breakdown from Excel */}
        {hasSector && (
          <div className="chart-card">
            <div className="card-title" style={{ marginBottom: '1rem' }}>By Sector (Excel)</div>
            <Doughnut
              data={{
                labels: sectorLabels,
                datasets: [{ data: sectorValues, backgroundColor: CHART_COLORS.slice(2), borderWidth: 2, borderColor: '#1c2240', hoverOffset: 8 }],
              }}
              options={pieOpts(sectorTotal)}
            />
          </div>
        )}

        {/* SIP vs Lumpsum */}
        <div className="chart-card">
          <div className="card-title" style={{ marginBottom: '1rem' }}>SIP vs. Lumpsum</div>
          <Doughnut
            data={{
              labels: ['Via SIP', 'Lumpsum'],
              datasets: [{ data: [sipTotal, lumpTotal], backgroundColor: ['#00e5c3', '#8b5cf6'], borderWidth: 2, borderColor: '#1c2240', hoverOffset: 8 }],
            }}
            options={pieOpts(sipTotal + lumpTotal)}
          />
        </div>
      </div>

      {/* Fund-level deviation vs recommended */}
      <div className="section-header" style={{ marginTop: '.5rem' }}>
        <h3 className="section-title" style={{ fontSize: '.9rem' }}>Current Allocation vs Recommended</h3>
      </div>
      <div className="table-wrap">
        <table className="fund-table">
          <thead>
            <tr>
              <th>Fund</th>
              <th>Category</th>
              <th>Invested</th>
              <th>Current Value</th>
              <th>Alloc %</th>
              <th>Recommended %</th>
              <th>Deviation</th>
            </tr>
          </thead>
          <tbody>
            {funds.map(f => {
              const allocPct = totalVal ? (cval(f) / totalVal) * 100 : 0;
              const recPct   = CATEGORY_RECOMMENDED[f.category] || 5;
              const dev      = allocPct - recPct;
              const barW     = Math.min(Math.abs(dev) * 5, 70);
              return (
                <tr key={f.id}>
                  <td className="fn">{f.name}</td>
                  <td><span className={`tag ${TAG_CLASSES[f.category] || 'tag-other'}`}>{f.category}</span></td>
                  <td className="mono">{fmt(f.invested)}</td>
                  <td className="mono">{fmt(cval(f))}</td>
                  <td className="mono">{allocPct.toFixed(1)}%</td>
                  <td className="mono">{recPct}%</td>
                  <td>
                    <div className="dev-row">
                      <div className="dev-bar" style={{ width: barW, background: dev >= 0 ? 'var(--gain)' : 'var(--loss)' }} />
                      <span className={`mono ${dev >= 0 ? 'gain-text' : 'loss-text'}`} style={{ fontSize: '.73rem' }}>
                        {dev >= 0 ? '+' : ''}{dev.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Sector summary from Excel */}
      {hasSector && (
        <>
          <div className="section-header" style={{ marginTop: '1.4rem' }}>
            <h3 className="section-title" style={{ fontSize: '.9rem' }}>Sector Summary (from Excel)</h3>
          </div>
          <div className="table-wrap">
            <table className="fund-table">
              <thead>
                <tr><th>Sector</th><th>Invested</th><th>% of Portfolio</th></tr>
              </thead>
              <tbody>
                {sectorAlloc.map(s => (
                  <tr key={s.sector}>
                    <td className="fn">{s.sector}</td>
                    <td className="mono">{fmt(s.invested)}</td>
                    <td className="mono">{sectorTotal ? (s.invested / sectorTotal * 100).toFixed(1) : 0}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
