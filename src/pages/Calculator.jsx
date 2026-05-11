import { useState, useCallback } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { fmt } from '../data/funds';

ChartJS.register(ArcElement, Tooltip, Legend);

const TT = { backgroundColor: '#1c2240', borderColor: 'rgba(255,255,255,.08)', borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#8892a4', padding: 10 };

function calcSIP(P, ratePA, years) {
  const r = ratePA / 12 / 100;
  const n = years * 12;
  const FV = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  return { invested: P * n, total: FV };
}

function calcLump(P, ratePA, years) {
  const FV = P * Math.pow(1 + ratePA / 100, years);
  return { invested: P, total: FV };
}

function Slider({ id, label, min, max, step, value, onChange, display }) {
  return (
    <div className="input-group">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" className="range-slider" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} />
      <div className="range-val">{display(value)}</div>
    </div>
  );
}

export default function Calculator() {
  const [mode, setMode] = useState('sip');
  const [sipAmt, setSipAmt]     = useState(5000);
  const [sipRate, setSipRate]   = useState(12);
  const [sipYears, setSipYears] = useState(10);
  const [lumpAmt, setLumpAmt]   = useState(100000);
  const [lumpRate, setLumpRate] = useState(12);
  const [lumpYears, setLumpYears] = useState(10);

  const result = useCallback(() => {
    return mode === 'sip'
      ? calcSIP(sipAmt, sipRate, sipYears)
      : calcLump(lumpAmt, lumpRate, lumpYears);
  }, [mode, sipAmt, sipRate, sipYears, lumpAmt, lumpRate, lumpYears]);

  const { invested, total } = result();
  const returns = total - invested;

  const donutData = {
    labels: ['Invested', 'Est. Returns'],
    datasets: [{ data: [invested, returns], backgroundColor: ['rgba(139,92,246,.8)', 'rgba(0,229,195,.8)'], borderWidth: 2, borderColor: '#1c2240', hoverOffset: 6 }],
  };
  const donutOpts = {
    responsive: true, cutout: '58%',
    plugins: {
      legend: { position: 'bottom', labels: { color: '#8892a4', font: { size: 11 }, boxWidth: 12, padding: 14 } },
      tooltip: { ...TT, callbacks: { label: c => ' ' + fmt(c.raw) } },
    },
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <h2 className="section-title">SIP / Lumpsum Calculator</h2>
      </div>

      <div className="calc-layout">
        {/* Input Panel */}
        <div className="calc-panel">
          <div className="calc-tabs">
            <button className={`calc-tab${mode==='sip'?' active':''}`} onClick={() => setMode('sip')}>SIP</button>
            <button className={`calc-tab${mode==='lump'?' active':''}`} onClick={() => setMode('lump')}>Lumpsum</button>
          </div>

          {mode === 'sip' ? (
            <>
              <Slider id="sipAmt"   label="Monthly Investment (₹)" min={500}   max={100000} step={500}  value={sipAmt}   onChange={setSipAmt}   display={v => '₹' + v.toLocaleString('en-IN')} />
              <Slider id="sipRate"  label="Expected Return (% p.a.)" min={1}   max={30}     step={0.5}  value={sipRate}  onChange={setSipRate}  display={v => v + '%'} />
              <Slider id="sipYears" label="Duration (Years)"          min={1}   max={30}     step={1}    value={sipYears} onChange={setSipYears} display={v => v + ' yrs'} />
            </>
          ) : (
            <>
              <Slider id="lumpAmt"   label="Investment Amount (₹)"    min={10000}  max={5000000} step={10000} value={lumpAmt}   onChange={setLumpAmt}   display={v => '₹' + v.toLocaleString('en-IN')} />
              <Slider id="lumpRate"  label="Expected Return (% p.a.)" min={1}      max={30}      step={0.5}   value={lumpRate}  onChange={setLumpRate}  display={v => v + '%'} />
              <Slider id="lumpYears" label="Duration (Years)"          min={1}      max={30}      step={1}     value={lumpYears} onChange={setLumpYears} display={v => v + ' yrs'} />
            </>
          )}
        </div>

        {/* Result Panel */}
        <div className="calc-panel">
          <div className="result-row"><span>Invested Amount</span><strong>{fmt(invested)}</strong></div>
          <div className="result-row"><span>Estimated Returns</span><strong className="gain-text">{fmt(returns)}</strong></div>
          <div className="result-divider" />
          <div className="result-row total"><span>Total Value</span><strong className="gain-text">{fmt(total)}</strong></div>
          <div style={{ marginTop: '.5rem' }}>
            <div className="result-row" style={{ paddingTop: 0 }}><span>Return Multiple</span><strong className="teal-text">{(total/invested).toFixed(2)}x</strong></div>
          </div>
          <Doughnut data={donutData} options={donutOpts} />
        </div>
      </div>
    </div>
  );
}
