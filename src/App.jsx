import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Overview from './pages/Overview';
import MyFunds from './pages/MyFunds';
import Allocation from './pages/Allocation';
import SIPTracker from './pages/SIPTracker';
import Calculator from './pages/Calculator';
import { loadSheet2 } from './data/excelParser';
import './index.css';

export const NAV_ITEMS = [
  { id: 'overview',   label: 'Overview',    icon: '⬡' },
  { id: 'funds',      label: 'My Funds',    icon: '◧' },
  { id: 'allocation', label: 'Allocation',  icon: '◕' },
  { id: 'sip',        label: 'SIP Tracker', icon: '⟳' },
  { id: 'calculator', label: 'Calculator',  icon: '⊞' },
];

const PAGE_TITLES = {
  overview: 'Overview', funds: 'My Funds',
  allocation: 'Allocation', sip: 'SIP Tracker', calculator: 'Calculator',
};

export default function App() {
  const [activePage, setActivePage]   = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Excel data state
  const [funds, setFunds]             = useState([]);
  const [sectorAlloc, setSectorAlloc] = useState([]);
  const [totals, setTotals]           = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);

  useEffect(() => {
    loadSheet2()
      .then(({ funds, sectorAlloc, totals }) => {
        setFunds(funds);
        setSectorAlloc(sectorAlloc);
        setTotals(totals);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load Excel:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const navigate = (page) => { setActivePage(page); setSidebarOpen(false); };

  const renderPage = () => {
    if (loading) return <LoadingScreen />;
    if (error)   return <ErrorScreen message={error} />;
    switch (activePage) {
      case 'overview':   return <Overview   funds={funds} totals={totals} />;
      case 'funds':      return <MyFunds    funds={funds} />;
      case 'allocation': return <Allocation funds={funds} sectorAlloc={sectorAlloc} totals={totals} />;
      case 'sip':        return <SIPTracker funds={funds} totals={totals} />;
      case 'calculator': return <Calculator />;
      default:           return null;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={navigate} isOpen={sidebarOpen} />
      <main className="main">
        <Topbar pageTitle={PAGE_TITLES[activePage]} onMenuToggle={() => setSidebarOpen(o => !o)} />
        {renderPage()}
      </main>
      {sidebarOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="page-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
      <div className="loader-ring" />
      <p style={{ color: 'var(--text2)', fontSize: '.9rem' }}>Loading your portfolio from Excel…</p>
    </div>
  );
}

function ErrorScreen({ message }) {
  return (
    <div className="page-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
      <div style={{ fontSize: '2rem' }}>⚠️</div>
      <p style={{ color: 'var(--loss)', fontWeight: 600 }}>Failed to load Investments.xlsx</p>
      <p style={{ color: 'var(--text2)', fontSize: '.82rem' }}>{message}</p>
      <p style={{ color: 'var(--text2)', fontSize: '.78rem' }}>Make sure <code>public/Investments.xlsx</code> exists and Sheet 2 has the correct format.</p>
    </div>
  );
}
