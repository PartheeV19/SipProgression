import * as XLSX from 'xlsx';

// ─── Risk inference ───────────────────────────────────────────
function inferRisk(category) {
  const map = {
    'Small Cap':   'Very High',
    'Midcap':      'High',
    'Mid Cap':     'High',
    'Foreign':     'High',
    'International':'High',
    'Flexi Cap':   'Moderate',
    'Large Cap':   'Moderate',
    'Index':       'Moderate',
    'Commodity':   'High',
    'Other':       'Moderate',
  };
  return map[category] || 'Moderate';
}

// ─── AMC inference ────────────────────────────────────────────
function inferAMC(name = '') {
  const n = name.toLowerCase();
  if (n.includes('icici'))       return 'ICICI Prudential';
  if (n.includes('sbi'))         return 'SBI MF';
  if (n.includes('quant'))       return 'Quant MF';
  if (n.includes('parag parikh'))return 'PPFAS';
  if (n.includes('motilal') || n.includes('moswal') || n.includes('mo ')) return 'Motilal Oswal';
  if (n.includes('bandhan'))     return 'Bandhan MF';
  if (n.includes('uti'))         return 'UTI MF';
  if (n.includes('edelweiss'))   return 'Edelweiss MF';
  return 'Unknown AMC';
}

// ─── Category normaliser ──────────────────────────────────────
function normaliseCategory(raw = '') {
  const r = raw.trim().toLowerCase();
  if (r === 'midcap')     return 'Mid Cap';
  if (r === 'foreign')    return 'International';
  if (r === 'large cap')  return 'Large Cap';
  if (r === 'small cap')  return 'Small Cap';
  if (r === 'flexi cap')  return 'Flexi Cap';
  if (r === 'commodity')  return 'Commodity';
  if (r === 'index')      return 'Index';
  return raw.trim() || 'Other';
}

/**
 * Loads Sheet 1 of Investments.xlsx.
 *
 * Layout (0-indexed columns):
 *   Col 0  – Category
 *   Col 1  – S.no
 *   Col 2  – Fund Name
 *   Col 3… – Monthly SIP amounts (one column per month)
 *
 * Row 0  – Year labels (2025 / 2026) spanning month columns
 * Row 1  – Headers: '', 'S.no', 'Fund / Month', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'March', 'April', 'May', …
 * Row 2+ – Fund data rows
 */
export async function loadSheet2() {
  const resp = await fetch('/Investments.xlsx');
  if (!resp.ok) throw new Error(`Cannot fetch Investments.xlsx (${resp.status})`);
  const buf = await resp.arrayBuffer();
  const wb  = XLSX.read(buf, { type: 'array' });

  // Read Sheet 1 (index 0)
  const ws   = wb.Sheets[wb.SheetNames[0]];
  const raw  = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  // ── Identify the month-label row (row with 'Fund / Month' in col 2)
  const headerRowIdx = raw.findIndex(r => String(r[2] || '').toLowerCase().includes('fund'));
  if (headerRowIdx === -1) throw new Error('Could not find the header row in Sheet 1');

  // Month columns start at index 3
  const monthLabels = raw[headerRowIdx].slice(3).map(m => String(m).trim()).filter(Boolean);

  // Build year context from row 0 (year row)
  // e.g. col 3 = 2025 (Oct,Nov,Dec), col 6 = 2026 (Jan,Feb,…)
  const yearRow = raw[0] || [];
  let currentYear = '';
  const monthYears = []; // parallel to monthLabels
  for (let c = 3; c < raw[headerRowIdx].length; c++) {
    if (yearRow[c] && String(yearRow[c]).match(/\d{4}/)) {
      currentYear = String(yearRow[c]);
    }
    const label = String(raw[headerRowIdx][c] || '').trim();
    if (label) monthYears.push(currentYear);
  }

  // ── Parse fund rows (everything after headerRow)
  const fundRows = raw.slice(headerRowIdx + 1).filter(r => {
    const sno  = r[1];
    const name = String(r[2] || '').trim();
    return typeof sno === 'number' && name !== '';
  });

  const funds = fundRows.map((r, i) => {
    const category = normaliseCategory(String(r[0] || ''));
    const name     = String(r[2] || '').trim();

    // Monthly amounts: one per month column
    const monthlyAmounts = r.slice(3, 3 + monthLabels.length).map(v => (v === '' ? 0 : Number(v)));

    const totalInvested = monthlyAmounts.reduce((a, b) => a + b, 0);
    const lastMonthAmt  = monthlyAmounts[monthlyAmounts.length - 1];  // May (or last available)
    const sipAmount     = [...monthlyAmounts].reverse().find(v => v > 0) || 0; // latest non-zero = recurring SIP

    return {
      id:           i + 1,
      name,
      amc:          inferAMC(name),
      category,
      risk:         inferRisk(category),
      invested:     totalInvested,
      currentValue: totalInvested,   // no current NAV in this sheet — same as invested
      sipAmount,
      monthlyAmounts,
      monthLabels,
      monthYears,
      prevPct:      0,  // not present in this sheet
      currPct:      0,
    };
  });

  // ── Compute allocation % from total invested
  const totalInvested = funds.reduce((a, f) => a + f.invested, 0);
  funds.forEach(f => {
    f.currPct = totalInvested ? (f.invested / totalInvested) * 100 : 0;
  });

  // ── Sector summary (group by category from fund rows — no separate table)
  const sectorMap = {};
  funds.forEach(f => { sectorMap[f.category] = (sectorMap[f.category] || 0) + f.invested; });
  const sectorAlloc = Object.entries(sectorMap).map(([sector, invested]) => ({ sector, invested }));

  // ── Totals
  const totalSIP = funds.reduce((a, f) => a + f.sipAmount, 0);
  const totals = {
    totalInvested,
    totalCurrent:  totalInvested,   // no NAV → equal to invested
    totalSIP,
  };

  return { funds, sectorAlloc, totals, monthLabels, monthYears };
}
