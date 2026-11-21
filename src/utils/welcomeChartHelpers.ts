import { Transaction } from '../types';

export interface SimpleChartBarPoint {
  dateKey: string;
  label: string;
  revenue: number;
  count: number;
  heightPct: number;
}

export interface SimpleWelcomeChartSummary {
  points: SimpleChartBarPoint[];
  totalRevenue: number;
  totalTransactions: number;
  maxRevenue: number;
}

export function buildSimpleSalesChartSummary(
  transactions: Transaction[],
  maxBars = 7
): SimpleWelcomeChartSummary {
  const byDay = new Map<string, { revenue: number; count: number }>();

  for (const tx of transactions) {
    const rawDate = (tx.date || '').slice(0, 10);
    const key = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : 'Lainnya';
    const prev = byDay.get(key) || { revenue: 0, count: 0 };
    byDay.set(key, {
      revenue: prev.revenue + (Number.isFinite(tx.totalRevenue) ? tx.totalRevenue : 0),
      count: prev.count + 1,
    });
  }

  const sortedKeys = Array.from(byDay.keys()).sort();
  const recentKeys = sortedKeys.slice(-maxBars);

  const rawPoints = recentKeys.map((key) => {
    const entry = byDay.get(key)!;
    let label = key;
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
      const [y, m, d] = key.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      label = dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }
    return {
      dateKey: key,
      label,
      revenue: entry.revenue,
      count: entry.count,
    };
  });

  const maxRevenue = rawPoints.reduce((m, p) => Math.max(m, p.revenue), 0);
  const points: SimpleChartBarPoint[] = rawPoints.map((p) => ({
    ...p,
    heightPct: maxRevenue > 0 ? Math.max(10, Math.round((p.revenue / maxRevenue) * 100)) : 10,
  }));

  const totalRevenue = transactions.reduce(
    (sum, t) => sum + (Number.isFinite(t.totalRevenue) ? t.totalRevenue : 0),
    0
  );

  return {
    points,
    totalRevenue,
    totalTransactions: transactions.length,
    maxRevenue,
  };
}

export function formatCompactRupiah(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return 'Rp 0';
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `Rp ${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)} jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)} rb`;
  }
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}
