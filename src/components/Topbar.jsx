export default function Topbar({ pageTitle, onMenuToggle }) {
  const now = new Date().toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-btn" onClick={onMenuToggle}>☰</button>
        <div className="page-title">{pageTitle}</div>
      </div>
      <div className="topbar-right">
        <div className="market-ticker">
          <span className="ticker-item ticker-gain">
            NIFTY 50 <strong>24,842.65</strong> <em>+1.23%</em>
          </span>
          <span className="ticker-item ticker-loss">
            SENSEX <strong>81,502.10</strong> <em>-0.42%</em>
          </span>
        </div>
        <div className="topbar-date">{now}</div>
      </div>
    </header>
  );
}
