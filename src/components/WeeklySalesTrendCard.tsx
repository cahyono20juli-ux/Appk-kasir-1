import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, CalendarRange, TrendingUp } from 'lucide-react';
import { WeeklySalesPoint, WeeklySalesTrendResult } from '../utils/weeklySalesTrend';
import { toRupiah } from '../utils/printHelpers';

export type WeeklyChartMode = 'area' | 'composed';

interface WeeklySalesTrendCardProps {
  trend: WeeklySalesTrendResult;
  weekCount: number;
  onChangeWeekCount: (count: number) => void;
  chartMode: WeeklyChartMode;
  onChangeChartMode: (mode: WeeklyChartMode) => void;
  isMonthFiltered: boolean;
  selectedMonthLabel?: string;
}

interface CustomTooltipPayloadItem {
  payload?: WeeklySalesPoint;
}

const WeeklyTrendTooltip: React.FC<{
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-xl shadow-lg border border-slate-700/80 text-xs space-y-1.5 min-w-[210px]">
      <div className="border-b border-slate-700/70 pb-1.5">
        <div className="font-bold text-white">Minggu {point.weekNumber}</div>
        <div className="text-[11px] text-slate-300">{point.weekFullRange}</div>
      </div>

      <div className="space-y-1 tabular-nums font-mono">
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-slate-300">Omset Penjualan</span>
          <span className="font-bold text-orange-400">{toRupiah(point.omset)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-slate-300">Laba Kotor</span>
          <span className="font-bold text-emerald-400">{toRupiah(point.labaKotor)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-slate-300">Rata-rata Nota</span>
          <span className="font-semibold text-blue-300">{toRupiah(point.avgTicket)}</span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-800">
          <span className="font-sans text-slate-400">Transaksi / Margin</span>
          <span className="text-slate-200">
            {point.count} nota · {point.marginPct.toFixed(1)}%
          </span>
        </div>
        {point.growthPct !== null && (
          <div className="flex items-center justify-between gap-4">
            <span className="font-sans text-slate-400">Perubahan Mingguan</span>
            <span className={point.growthPct >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
              {point.growthPct >= 0 ? '+' : ''}
              {point.growthPct.toFixed(1)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const WeeklySalesTrendCard: React.FC<WeeklySalesTrendCardProps> = ({
  trend,
  weekCount,
  onChangeWeekCount,
  chartMode,
  onChangeChartMode,
  isMonthFiltered,
  selectedMonthLabel,
}) => {
  const { points, hasData, latestWeek, weekOverWeekDeltaPct, bestWeek, avgWeeklyOmset } = trend;

  const formatYAxis = (value: number) => {
    if (value >= 1_000_000) {
      const jt = value / 1_000_000;
      return `${Number.isInteger(jt) ? jt : jt.toFixed(1)}Jt`;
    }
    if (value >= 1_000) {
      return `${Math.round(value / 1_000)}rb`;
    }
    return String(value);
  };

  return (
    <div id="weekly-sales-trend-card" className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
      {/* Header & Interactive Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="font-sans font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-orange-500" />
            <span>
              Visualisasi Tren Penjualan Mingguan
              {isMonthFiltered && selectedMonthLabel ? ` (${selectedMonthLabel})` : ''}
            </span>
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
            <span>
              {isMonthFiltered
                ? `${points.length} pekan kalender pada bulan terpilih`
                : `${weekCount} minggu terakhir (Senin–Minggu)`}
            </span>
            <span aria-hidden="true">·</span>
            <span>Perbandingan Omset, Laba Kotor, dan Rata-rata Nota</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Week window switcher when month filter is all */}
          {!isMonthFiltered && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70">
              {[4, 8, 12].map((cnt) => (
                <button
                  key={cnt}
                  id={`btn-weekly-range-${cnt}`}
                  type="button"
                  onClick={() => onChangeWeekCount(cnt)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    weekCount === cnt
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cnt} Minggu
                </button>
              ))}
            </div>
          )}

          {/* Chart style switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70">
            <button
              id="btn-weekly-chart-area"
              type="button"
              onClick={() => onChangeChartMode('area')}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                chartMode === 'area'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tren Area
            </button>
            <button
              id="btn-weekly-chart-composed"
              type="button"
              onClick={() => onChangeChartMode('composed')}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                chartMode === 'composed'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Batang &amp; Rata Nota
            </button>
          </div>
        </div>
      </div>

      {/* Inline KPI Strip — clean divider rhythm, tabular numerals, zero nested cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3.5 border-y border-slate-100">
        <div>
          <span className="text-[11px] font-semibold text-slate-500 block">
            Omset Minggu Terakhir
          </span>
          <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
            <span className="font-mono tabular-nums font-black text-base text-slate-900">
              {toRupiah(latestWeek?.omset || 0)}
            </span>
            {weekOverWeekDeltaPct !== null && (
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold tabular-nums ${
                  weekOverWeekDeltaPct >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {weekOverWeekDeltaPct >= 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                {weekOverWeekDeltaPct >= 0 ? '+' : ''}
                {weekOverWeekDeltaPct.toFixed(1)}% vs minggu lalu
              </span>
            )}
          </div>
        </div>

        <div>
          <span className="text-[11px] font-semibold text-slate-500 block">
            Rata-rata Omset per Minggu Aktif
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-mono tabular-nums font-black text-base text-slate-900">
              {toRupiah(avgWeeklyOmset)}
            </span>
            <span className="text-xs text-slate-400">
              {trend.activeWeeksCount} minggu aktif
            </span>
          </div>
        </div>

        <div>
          <span className="text-[11px] font-semibold text-slate-500 block">
            Performa Mingguan Tertinggi
          </span>
          <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
            <span className="font-mono tabular-nums font-black text-base text-emerald-700">
              {bestWeek ? toRupiah(bestWeek.omset) : 'Rp 0'}
            </span>
            {bestWeek && (
              <span className="text-xs text-slate-500">
                · {bestWeek.weekLabel} ({bestWeek.count} nota)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-orange-600">
            <span className="w-3 h-1.5 rounded-sm bg-orange-500 inline-block" />
            Omset Mingguan
          </span>
          <span className="flex items-center gap-1.5 text-emerald-600">
            <span className="w-3 h-1.5 rounded-sm bg-emerald-500 inline-block" />
            Laba Kotor
          </span>
          {chartMode === 'composed' && (
            <span className="flex items-center gap-1.5 text-blue-600">
              <span className="w-3 h-0.5 bg-blue-600 inline-block" />
              Rata-rata Nilai Nota
            </span>
          )}
        </div>
        <span className="text-[11px] text-slate-400 font-normal">
          Total periode: {trend.totalTransactions} transaksi
        </span>
      </div>

      {/* Recharts Canvas */}
      <div className="h-72 w-full text-[11px]">
        {!hasData ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 gap-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 px-4">
            <CalendarRange className="w-7 h-7 text-slate-300" />
            <div className="text-xs font-bold text-slate-600">
              Belum ada transaksi penjualan pada rentang mingguan ini
            </div>
            <p className="text-[11px] text-slate-400 max-w-md">
              Catat transaksi di menu Kasir POS atau pilih tahun/bulan lain untuk melihat grafik performa mingguan toko.
            </p>
          </div>
        ) : chartMode === 'area' ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="weeklyOmsetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="weeklyProfitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.26} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="weekLabel" stroke="#94a3b8" tickLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} tickFormatter={formatYAxis} />
              <Tooltip content={<WeeklyTrendTooltip />} />
              <Area
                type="monotone"
                dataKey="omset"
                name="Omset Mingguan"
                stroke="#f97316"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#weeklyOmsetGrad)"
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="labaKotor"
                name="Laba Kotor"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#weeklyProfitGrad)"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={points} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="weekLabel" stroke="#94a3b8" tickLine={false} />
              <YAxis stroke="#94a3b8" tickLine={false} tickFormatter={formatYAxis} />
              <Tooltip content={<WeeklyTrendTooltip />} />
              <Bar dataKey="omset" name="Omset Mingguan" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={36} />
              <Bar dataKey="labaKotor" name="Laba Kotor" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={36} />
              <Line
                type="monotone"
                dataKey="avgTicket"
                name="Rata-rata Nilai Nota"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#2563eb' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
