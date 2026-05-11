import { NAV_ITEMS } from '../App';

export default function Sidebar({ activePage, onNavigate, isOpen }) {
  return (
    <aside className={`sidebar${isOpen ? ' open' : ''}`}>
      <div className="sidebar-logo">
        <span className="logo-icon">◈</span>
        <span className="logo-text">FolioTrack</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`nav-item${activePage === item.id ? ' active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">PR</div>
          <div>
            <span className="user-name">Partheev R.</span>
            <span className="user-plan">Pro Investor</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
