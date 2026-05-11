import { fmt, pct, cval, gain, ret, TAG_CLASSES } from '../data/funds';

export default function MyFunds({ funds }) {
  return (
    <div className="page-content">
      <div className="section-header">
        <h2 className="section-title">My Funds</h2>
        <span className="section-badge">{funds.length} Funds</span>
        <span style={{ marginLeft: 'auto', fontSize: '.75rem', color: 'var(--text2)' }}>
          Data from <code style={{ color: 'var(--teal)', fontSize: '.72rem' }}>Investments.xlsx → Sheet 2</code>
        </span>
      </div>

      <div className="fund-cards-grid">
        {funds.map(f => {
          const g = gain(f), r = ret(f);
          return (
            <div className="fund-card" key={f.id}>
              <div className="fund-card-accent" />
              <span className={`tag ${TAG_CLASSES[f.category] || 'tag-other'}`}>{f.category}</span>
              <div className="fc-name">{f.name}</div>
              <div className="fc-meta">{f.amc} · Risk: <strong>{f.risk}</strong></div>
              <div className="fc-metrics">
                <div className="fc-metric">
                  <label>Invested</label>
                  <span>{fmt(f.invested)}</span>
                </div>
                <div className="fc-metric">
                  <label>Current Value</label>
                  <span className={r >= 0 ? 'gain-text' : 'loss-text'}>{fmt(cval(f))}</span>
                </div>
                <div className="fc-metric">
                  <label>Gain / Loss</label>
                  <span className={g >= 0 ? 'gain-text' : 'loss-text'}>{g >= 0 ? '+' : ''}{fmt(g)}</span>
                </div>
                <div className="fc-metric">
                  <label>Return %</label>
                  <span className={r >= 0 ? 'gain-text' : 'loss-text'}>{pct(r)}</span>
                </div>
              </div>
              <div className="fc-footer">
                <div className="fc-return">
                  Monthly SIP: <span className="teal-text">{f.sipAmount > 0 ? fmt(f.sipAmount) + '/mo' : 'Lumpsum'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                  {/* Allocation bars from Excel */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '.6rem', color: 'var(--text2)', marginBottom: '.15rem' }}>Alloc (prev → now)</div>
                    <div className="mono" style={{ fontSize: '.75rem' }}>
                      <span style={{ color: 'var(--text2)' }}>{f.prevPct.toFixed(1)}%</span>
                      <span style={{ color: 'var(--text3)', margin: '0 .25rem' }}>→</span>
                      <span style={{ color: 'var(--teal)' }}>{f.currPct.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
