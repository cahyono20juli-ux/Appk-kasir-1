import { Expense, PayrollRecord, Transaction } from '../types';

export interface WeeklySalesPoint {
  weekKey: string;
  weekLabel: string;
  weekFullRange: string;
  weekNumber: number;
  omset: number;
  hpp: number;
  labaKotor: number;
  beban: number;
  labaBersih: number;
  count: number;
  avgTicket: number;
  marginPct: number;
  growthPct: number | null;
}

export interface WeeklySalesTrendResult {
  points: WeeklySalesPoint[];
  hasData: boolean;
  totalOmset: number;
  totalLabaKotor: number;
  totalTransactions: number;
  latestWeek: WeeklySalesPoint | null;
  previousWeek: WeeklySalesPoint | null;
  weekOverWeekDeltaPct: number | null;
  bestWeek: WeeklySalesPoint | null;
  avgWeeklyOmset: number;
  activeWeeksCount: number;
}

const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function parseCalendarDate(input: string | Date): Date | null {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return null;
    return new Date(input.getFullYear(), input.getMonth(), input.getDate());
  }
  const trimmed = String(input || '').trim();
  if (!trimmed) return null;

  // Preserve YYYY-MM-DD calendar date without UTC timezone shift
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    return new Date(year, month, day);
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMondayOfWeek(date: Date): Date {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = local.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  local.setDate(local.getDate() + diffToMonday);
  return local;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function getIsoWeekNumber(mondayDate: Date): number {
  const target = new Date(Date.UTC(mondayDate.getFullYear(), mondayDate.getMonth(), mondayDate.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil((((target.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export function formatWeekRangeLabels(mondayDate: Date): { weekLabel: string; weekFullRange: string } {
  const sundayDate = addDays(mondayDate, 6);
  const d1 = String(mondayDate.getDate()).padStart(2, '0');
  const m1 = MONTH_SHORT_ID[mondayDate.getMonth()];
  const y1 = mondayDate.getFullYear();

  const d2 = String(sundayDate.getDate()).padStart(2, '0');
  const m2 = MONTH_SHORT_ID[sundayDate.getMonth()];
  const y2 = sundayDate.getFullYear();

  const weekLabel =
    mondayDate.getMonth() === sundayDate.getMonth()
      ? `${d1}–${d2} ${m2}`
      : `${d1} ${m1}–${d2} ${m2}`;

  const weekFullRange =
    y1 === y2
      ? `${d1} ${m1} – ${d2} ${m2} ${y2}`
      : `${d1} ${m1} ${y1} – ${d2} ${m2} ${y2}`;

  return { weekLabel, weekFullRange };
}

function getYearMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function buildWeeklySalesTrend(params: {
  transactions: Transaction[];
  expenses?: Expense[];
  payrolls?: PayrollRecord[];
  selectedYear?: string;
  selectedMonth?: string;
  weekCount?: number;
  referenceDate?: Date;
}): WeeklySalesTrendResult {
  const {
    transactions,
    expenses = [],
    payrolls = [],
    selectedYear = 'all',
    selectedMonth = 'all',
    weekCount = 8,
    referenceDate = new Date(),
  } = params;

  const isMonthFiltered = Boolean(selectedMonth && selectedMonth !== 'all');
  const isYearFiltered = Boolean(selectedYear && selectedYear !== 'all');

  const matchesPeriod = (date: Date): boolean => {
    if (isMonthFiltered) {
      return getYearMonthKey(date) === selectedMonth;
    }
    if (isYearFiltered) {
      return String(date.getFullYear()) === selectedYear;
    }
    return true;
  };

  const filteredTx = transactions
    .map((tx) => ({ tx, date: parseCalendarDate(tx.date) }))
    .filter((entry): entry is { tx: Transaction; date: Date } => Boolean(entry.date && matchesPeriod(entry.date)));

  const filteredExpenses = expenses
    .map((exp) => ({ exp, date: parseCalendarDate(exp.date) }))
    .filter((entry): entry is { exp: Expense; date: Date } => Boolean(entry.date && matchesPeriod(entry.date)));

  const filteredPayrolls = payrolls
    .map((pay) => ({ pay, date: parseCalendarDate(pay.paymentDate || pay.periodStart || '') }))
    .filter((entry): entry is { pay: PayrollRecord; date: Date } => Boolean(entry.date && matchesPeriod(entry.date)));

  const weekMondays: Date[] = [];

  if (isMonthFiltered) {
    const [yStr, mStr] = selectedMonth.split('-');
    const yearNum = Number(yStr);
    const monthIdx = Number(mStr) - 1;
    if (!Number.isNaN(yearNum) && !Number.isNaN(monthIdx) && monthIdx >= 0 && monthIdx < 12) {
      const monthStart = new Date(yearNum, monthIdx, 1);
      const monthEnd = new Date(yearNum, monthIdx + 1, 0);
      let cursor = getMondayOfWeek(monthStart);
      const endMonday = getMondayOfWeek(monthEnd);
      while (cursor.getTime() <= endMonday.getTime()) {
        weekMondays.push(cursor);
        cursor = addDays(cursor, 7);
      }
    }
  } else {
    const todayLocal = parseCalendarDate(referenceDate) || new Date();
    const todayMonday = getMondayOfWeek(todayLocal);

    let maxTxMonday: Date | null = null;
    for (const item of filteredTx) {
      const mon = getMondayOfWeek(item.date);
      if (!maxTxMonday || mon.getTime() > maxTxMonday.getTime()) {
        maxTxMonday = mon;
      }
    }

    let anchorMonday = todayMonday;
    if (isYearFiltered && String(todayLocal.getFullYear()) !== selectedYear) {
      anchorMonday = maxTxMonday || getMondayOfWeek(new Date(Number(selectedYear), 11, 31));
    } else if (maxTxMonday && maxTxMonday.getTime() > todayMonday.getTime()) {
      anchorMonday = maxTxMonday;
    }

    const safeCount = Math.max(2, Math.min(52, weekCount));
    for (let i = safeCount - 1; i >= 0; i -= 1) {
      weekMondays.push(addDays(anchorMonday, -i * 7));
    }
  }

  const bucketMap = new Map<string, WeeklySalesPoint>();
  for (const monday of weekMondays) {
    const key = formatDateKey(monday);
    const { weekLabel, weekFullRange } = formatWeekRangeLabels(monday);
    bucketMap.set(key, {
      weekKey: key,
      weekLabel,
      weekFullRange,
      weekNumber: getIsoWeekNumber(monday),
      omset: 0,
      hpp: 0,
      labaKotor: 0,
      beban: 0,
      labaBersih: 0,
      count: 0,
      avgTicket: 0,
      marginPct: 0,
      growthPct: null,
    });
  }

  for (const { tx, date } of filteredTx) {
    const key = formatDateKey(getMondayOfWeek(date));
    const bucket = bucketMap.get(key);
    if (!bucket) continue;
    bucket.omset += tx.totalRevenue;
    bucket.hpp += tx.totalCost;
    bucket.count += 1;
  }

  for (const { exp, date } of filteredExpenses) {
    const key = formatDateKey(getMondayOfWeek(date));
    const bucket = bucketMap.get(key);
    if (!bucket) continue;
    bucket.beban += exp.amount;
  }

  for (const { pay, date } of filteredPayrolls) {
    const key = formatDateKey(getMondayOfWeek(date));
    const bucket = bucketMap.get(key);
    if (!bucket) continue;
    bucket.beban += pay.netSalary;
  }

  const points = weekMondays
    .map((m) => bucketMap.get(formatDateKey(m))!)
    .sort((a, b) => a.weekKey.localeCompare(b.weekKey));

  for (let i = 0; i < points.length; i += 1) {
    const cur = points[i];
    cur.labaKotor = cur.omset - cur.hpp;
    cur.labaBersih = cur.labaKotor - cur.beban;
    cur.avgTicket = cur.count > 0 ? cur.omset / cur.count : 0;
    cur.marginPct = cur.omset > 0 ? (cur.labaKotor / cur.omset) * 100 : 0;
    if (i > 0) {
      const prev = points[i - 1];
      cur.growthPct = prev.omset > 0 ? ((cur.omset - prev.omset) / prev.omset) * 100 : null;
    }
  }

  const totalOmset = points.reduce((s, p) => s + p.omset, 0);
  const totalLabaKotor = points.reduce((s, p) => s + p.labaKotor, 0);
  const totalTransactions = points.reduce((s, p) => s + p.count, 0);
  const activeWeeks = points.filter((p) => p.count > 0 || p.omset > 0);
  const hasData = activeWeeks.length > 0;

  const latestWeek = points.length > 0 ? points[points.length - 1] : null;
  const previousWeek = points.length > 1 ? points[points.length - 2] : null;
  const weekOverWeekDeltaPct = latestWeek?.growthPct ?? null;

  const bestWeek = activeWeeks.reduce<WeeklySalesPoint | null>((best, cur) => {
    if (!best || cur.omset > best.omset) return cur;
    return best;
  }, null);

  const avgWeeklyOmset = activeWeeks.length > 0 ? totalOmset / activeWeeks.length : 0;

  return {
    points,
    hasData,
    totalOmset,
    totalLabaKotor,
    totalTransactions,
    latestWeek,
    previousWeek,
    weekOverWeekDeltaPct,
    bestWeek,
    avgWeeklyOmset,
    activeWeeksCount: activeWeeks.length,
  };
}
