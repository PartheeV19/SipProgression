// ─── Chart palette ───────────────────────────────────────────
export const CHART_COLORS = [
  '#00e5c3', '#8b5cf6', '#3b82f6', '#ec4899',
  '#f59e0b', '#10b981', '#f97316', '#6366f1',
  '#06b6d4', '#a78bfa',
];

// ─── Recommended allocation % by category ────────────────────
export const CATEGORY_RECOMMENDED = {
  'Large Cap': 30, 'Mid Cap': 20, 'Small Cap': 15,
  'Flexi Cap': 15, 'International': 10, 'Index': 10,
  'Commodity': 5,  'Other': 5,
};

// ─── Category → CSS tag class ────────────────────────────────
export const TAG_CLASSES = {
  'Large Cap':    'tag-largecap',
  'Mid Cap':      'tag-midcap',
  'Small Cap':    'tag-smallcap',
  'Flexi Cap':    'tag-flexi',
  'Index':        'tag-index',
  'International':'tag-intl',
  'Commodity':    'tag-commodity',
  'Other':        'tag-other',
};

// ─── Helpers ─────────────────────────────────────────────────
export const fmt = v =>
  '₹' + Number(v).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export const pct = v =>
  (v >= 0 ? '+' : '') + Number(v).toFixed(2) + '%';

/** Current market value of a fund */
export const cval = f => f.currentValue ?? f.invested;

/** Absolute gain/loss */
export const gain = f => cval(f) - f.invested;

/** Return % */
export const ret = f => {
  if (!f.invested) return 0;
  return ((cval(f) - f.invested) / f.invested) * 100;
};
