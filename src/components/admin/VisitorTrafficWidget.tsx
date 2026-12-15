import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  RefreshCw,
  TrendingUp,
  TrendingDown,
  BarChart3,
  ArrowUpRight,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import {
  generateSimulatedTrafficData,
  TrafficRange,
} from '../../utils/trafficSimulator';

interface VisitorTrafficWidgetProps {
  isDark?: boolean;
}

type SeriesKey = 'visits' | 'uniqueVisitors' | 'pageviews';

interface TooltipPayloadEntry {
  dataKey?: string;
  name?: string;
  value?: number;
  color?: string;
  payload?: {
    fullDateLabel?: string;
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  isDark: boolean;
}

const formatNumber = (val: number): string =>
  new Intl.NumberFormat('en-US').format(Math.round(val));

const CustomTrafficTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  isDark,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const fullDate = payload[0]?.payload?.fullDateLabel || '';

  return (
    <div
      className={`rounded-lg border px-3.5 py-2.5 text-xs shadow-lg min-w-[180px] ${
        isDark
          ? 'bg-[#151f2b] border-slate-700 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div
        className={`pb-1.5 mb-1.5 border-b font-semibold text-[11px] ${
          isDark
            ? 'border-slate-700/80 text-slate-300'
            : 'border-slate-100 text-slate-600'
        }`}
      >
        {fullDate}
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.dataKey}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
              <span
                className="w-2 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
              {formatNumber(Number(entry.value) || 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const VisitorTrafficWidget: React.FC<VisitorTrafficWidgetProps> = ({
  isDark = false,
}) => {
  const { data } = useSchool();

  const [range, setRange] = useState<TrafficRange>('30d');
  const [refreshSeed, setRefreshSeed] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    visits: true,
    uniqueVisitors: true,
    pageviews: true,
  });

  const snapshot = useMemo(
    () => generateSimulatedTrafficData(data, range, refreshSeed),
    [data, range, refreshSeed]
  );

  const handleToggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => {
      const activeCount = Object.values(prev).filter(Boolean).length;
      // Always keep at least one series visible so the chart is never empty
      if (prev[key] && activeCount <= 1) return prev;
      return { ...prev, [key]: !prev[key] };
    });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setRefreshSeed((prev) => prev + 1);
      setIsRefreshing(false);
    }, 180);
  };

  const palette = useMemo(
    () => ({
      visits: isDark ? '#10B981' : '#0F4C3A',
      uniqueVisitors: isDark ? '#2DD4BF' : '#0D9488',
      pageviews: isDark ? '#94A3B8' : '#475569',
      grid: isDark ? '#1e293b' : '#e2e8f0',
      axis: isDark ? '#94a3b8' : '#64748b',
    }),
    [isDark]
  );

  const rangeOptions: { id: TrafficRange; label: string; compareLabel: string }[] = [
    { id: '7d', label: '7D', compareLabel: 'vs prev 7d' },
    { id: '30d', label: '30D', compareLabel: 'vs prev 30d' },
    { id: '90d', label: '90D', compareLabel: 'vs prev 90d' },
  ];

  const activeCompareLabel =
    rangeOptions.find((r) => r.id === range)?.compareLabel || 'vs prev period';

  const kpiCards = [
    {
      key: 'visits' as SeriesKey,
      labelBn: 'মোট ভিজিট',
      labelEn: 'Total Visits',
      value: snapshot.kpis.totalVisits,
      delta: snapshot.kpis.visitsDeltaPercent,
      color: palette.visits,
    },
    {
      key: 'uniqueVisitors' as SeriesKey,
      labelBn: 'ইউনিক ভিজিটর',
      labelEn: 'Unique Visitors',
      value: snapshot.kpis.uniqueVisitors,
      delta: snapshot.kpis.uniqueDeltaPercent,
      color: palette.uniqueVisitors,
    },
    {
      key: 'pageviews' as SeriesKey,
      labelBn: 'মোট পেজভিউ',
      labelEn: 'Total Pageviews',
      value: snapshot.kpis.totalPageviews,
      delta: snapshot.kpis.pageviewsDeltaPercent,
      color: palette.pageviews,
    },
  ];

  const seriesMeta: { key: SeriesKey; label: string; color: string }[] = [
    { key: 'pageviews', label: 'Pageviews', color: palette.pageviews },
    { key: 'visits', label: 'Visits', color: palette.visits },
    { key: 'uniqueVisitors', label: 'Unique Visitors', color: palette.uniqueVisitors },
  ];

  return (
    <section
      aria-label="Visitor Traffic Trends"
      className="bg-white dark:bg-[#111922] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
    >
      {/* Header Toolbar */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#0F4C3A] dark:text-emerald-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
              ভিজিটর ট্রাফিক ট্রেন্ডস (Visitor Traffic Trends)
            </h2>
          </div>
          <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            <span>সিমুলেটেড অ্যানালিটিক্স প্রিভিউ</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{data.profile.nameBn}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-mono tabular-nums">Updated {snapshot.generatedAtLabel}</span>
          </p>
        </div>

        {/* Segmented Range Selector + Refresh */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <div
            role="group"
            aria-label="Time range"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            {rangeOptions.map((opt) => {
              const active = range === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`px-3 py-1 rounded-md text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="নতুন সিমুলেটেড ট্রাফিক ডেটা জেনারেট করুন"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202c] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">রিফ্রেশ</span>
          </button>
        </div>
      </div>

      {/* 3-Column KPI Summary Strip (Flat Hairline Dividers, Zero Nested Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
        {kpiCards.map((kpi) => {
          const isPositive = kpi.delta >= 0;
          return (
            <div key={kpi.key} className="px-5 py-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium truncate">
                  {kpi.labelBn} · {kpi.labelEn}
                </span>
                <span
                  className="w-2.5 h-1 rounded-full shrink-0"
                  style={{ backgroundColor: kpi.color }}
                  aria-hidden="true"
                />
              </div>

              {isRefreshing ? (
                <div className="h-8 w-28 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ) : (
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white tracking-tight">
                    {formatNumber(kpi.value)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-0.5 text-xs font-mono tabular-nums font-semibold ${
                      isPositive
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isPositive ? (
                      <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {isPositive ? '+' : ''}
                      {kpi.delta}%
                    </span>
                    <span className="text-[11px] font-sans font-normal text-slate-400 dark:text-slate-500 ml-1">
                      {activeCompareLabel}
                    </span>
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Smooth Area Chart Viewport */}
      <div className="px-5 pt-4 pb-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
        {/* Series Visibility Controls + Pages/Visit Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {seriesMeta.map((s) => {
              const active = visibleSeries[s.key];
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => handleToggleSeries(s.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                      : 'border-transparent bg-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-xs shrink-0 transition-opacity"
                    style={{
                      backgroundColor: s.color,
                      opacity: active ? 1 : 0.35,
                    }}
                  />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-[11.5px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Avg. {snapshot.kpis.avgPagesPerVisit} pages / visit
          </div>
        </div>

        {/* Recharts Area Chart */}
        <div className="w-full h-[270px] sm:h-[300px] relative">
          {isRefreshing ? (
            <div className="w-full h-full rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/70 flex flex-col justify-end p-4 gap-3 animate-pulse">
              <div className="h-32 w-full rounded bg-slate-200/70 dark:bg-slate-800/70" />
              <div className="flex justify-between">
                <div className="h-3 w-12 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-12 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-12 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-12 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={snapshot.series}
                margin={{ top: 10, right: 8, left: -14, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="trafficGradPageviews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.pageviews} stopOpacity={isDark ? 0.22 : 0.16} />
                    <stop offset="95%" stopColor={palette.pageviews} stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="trafficGradVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.visits} stopOpacity={isDark ? 0.34 : 0.24} />
                    <stop offset="95%" stopColor={palette.visits} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="trafficGradUnique" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.uniqueVisitors} stopOpacity={isDark ? 0.28 : 0.2} />
                    <stop offset="95%" stopColor={palette.uniqueVisitors} stopOpacity={0.01} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={palette.grid}
                />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: palette.axis, fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: palette.grid }}
                  minTickGap={range === '7d' ? 12 : 28}
                />
                <YAxis
                  tick={{ fill: palette.axis, fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) =>
                    val >= 1000 ? `${(val / 1000).toFixed(1)}k` : String(val)
                  }
                />
                <Tooltip
                  content={<CustomTrafficTooltip isDark={isDark} />}
                  cursor={{
                    stroke: palette.axis,
                    strokeWidth: 1,
                    strokeDasharray: '3 3',
                  }}
                />

                {visibleSeries.pageviews && (
                  <Area
                    type="monotone"
                    dataKey="pageviews"
                    name="Pageviews"
                    stroke={palette.pageviews}
                    strokeWidth={1.75}
                    fillOpacity={1}
                    fill="url(#trafficGradPageviews)"
                    activeDot={{ r: 4, strokeWidth: 0 }}
                    animationDuration={280}
                  />
                )}
                {visibleSeries.visits && (
                  <Area
                    type="monotone"
                    dataKey="visits"
                    name="Visits"
                    stroke={palette.visits}
                    strokeWidth={2.25}
                    fillOpacity={1}
                    fill="url(#trafficGradVisits)"
                    activeDot={{ r: 4.5, strokeWidth: 0 }}
                    animationDuration={280}
                  />
                )}
                {visibleSeries.uniqueVisitors && (
                  <Area
                    type="monotone"
                    dataKey="uniqueVisitors"
                    name="Unique Visitors"
                    stroke={palette.uniqueVisitors}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#trafficGradUnique)"
                    activeDot={{ r: 4, strokeWidth: 0 }}
                    animationDuration={280}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top Pages Breakdown Table (High-Density 38-42px Rows) */}
      <div>
        <div className="px-5 py-3 flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
          <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
            শীর্ষ ভিজিটকৃত পাতাসমূহ (Top Pages)
          </h3>
          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {range.toUpperCase()} distribution
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pl-5 pr-3">পাতা (Page)</th>
                <th className="py-2.5 px-3 text-right">পেজভিউ</th>
                <th className="py-2.5 px-3 text-right hidden sm:table-cell">ইউনিক ভিজিটর</th>
                <th className="py-2.5 px-3 text-right hidden md:table-cell">গড় সময়</th>
                <th className="py-2.5 px-3 w-32 hidden sm:table-cell">অংশ (%)</th>
                <th className="py-2.5 pl-3 pr-5 text-right">ট্রেন্ড</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {snapshot.topPages.map((page) => {
                const isUp = page.deltaPercent >= 0;
                return (
                  <tr
                    key={page.path}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-2.5 pl-5 pr-3 min-w-[160px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {page.titleBn}
                        </span>
                        <ArrowUpRight className="w-3 h-3 text-slate-400 shrink-0" />
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {page.path}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatNumber(page.pageviews)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap hidden sm:table-cell">
                      {formatNumber(page.uniqueVisitors)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap hidden md:table-cell">
                      {page.avgDuration}
                    </td>
                    <td className="py-2.5 px-3 hidden sm:table-cell">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0F4C3A] dark:bg-emerald-500"
                            style={{ width: `${Math.min(100, page.sharePercent * 2.2)}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300 w-9 text-right">
                          {page.sharePercent}%
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center justify-end gap-0.5 font-mono tabular-nums font-semibold text-[11.5px] ${
                          isUp
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isUp ? '+' : ''}
                        {page.deltaPercent}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
