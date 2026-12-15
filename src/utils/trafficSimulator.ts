import { SchoolDatabase } from '../types/school';

export type TrafficRange = '7d' | '30d' | '90d';

export interface TrafficPoint {
  dateLabel: string;
  fullDateLabel: string;
  visits: number;
  uniqueVisitors: number;
  pageviews: number;
}

export interface TrafficKpis {
  totalVisits: number;
  visitsDeltaPercent: number;
  uniqueVisitors: number;
  uniqueDeltaPercent: number;
  totalPageviews: number;
  pageviewsDeltaPercent: number;
  avgPagesPerVisit: number;
}

export interface TopPageStat {
  path: string;
  titleBn: string;
  titleEn: string;
  pageviews: number;
  uniqueVisitors: number;
  avgDuration: string;
  sharePercent: number;
  deltaPercent: number;
}

export interface SimulatedTrafficSnapshot {
  range: TrafficRange;
  series: TrafficPoint[];
  kpis: TrafficKpis;
  topPages: TopPageStat[];
  generatedAtLabel: string;
}

/**
 * Deterministic mulberry32 PRNG so each school project produces stable,
 * realistic simulated traffic curves without jitter on unrelated React re-renders.
 */
function createSeededRandom(seedInput: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedInput.length; i++) {
    h ^= seedInput.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatShortDate(d: Date): string {
  return `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

function formatFullDate(d: Date): string {
  return `${SHORT_DAYS[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

const PORTAL_PAGES: {
  path: string;
  titleBn: string;
  titleEn: string;
  weight: number;
  baseDurationSec: number;
}[] = [
  { path: '/', titleBn: 'হোম পেজ', titleEn: 'Home Page', weight: 0.34, baseDurationSec: 138 },
  { path: '/notices/', titleBn: 'নোটিশ বোর্ড', titleEn: 'Notice Board', weight: 0.22, baseDurationSec: 164 },
  { path: '/teachers/', titleBn: 'শিক্ষক ও কর্মচারী', titleEn: 'Teachers & Staff', weight: 0.16, baseDurationSec: 142 },
  { path: '/admission/', titleBn: 'ভর্তি তথ্য ও আবেদন', titleEn: 'Admission Portal', weight: 0.13, baseDurationSec: 215 },
  { path: '/academics/', titleBn: 'একাডেমিক ও রুটিন', titleEn: 'Academics & Routine', weight: 0.09, baseDurationSec: 156 },
  { path: '/about/', titleBn: 'প্রতিষ্ঠান পরিচিতি', titleEn: 'About Institution', weight: 0.06, baseDurationSec: 112 },
];

function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = Math.max(0, Math.round(totalSec % 60));
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

/**
 * Generates realistic simulated visitor traffic trends for an educational portal.
 * Models weekly school activity (higher Sun-Thu traffic, lighter Fri-Sat weekend dips)
 * and occasional notice/result publication spikes.
 */
export function generateSimulatedTrafficData(
  data: SchoolDatabase,
  range: TrafficRange,
  refreshSeed: number = 0
): SimulatedTrafficSnapshot {
  const schoolKey = `${data.profile?.eiin || '000000'}-${data.profile?.nameEn || data.profile?.nameBn || 'school'}`;
  const rand = createSeededRandom(`${schoolKey}|${range}|v1|seed:${refreshSeed}`);

  // Scale base daily visits organically with institution size (students + staff + notices)
  const totalStudents = (data.studentStats || []).reduce(
    (sum, s) => sum + (Number(s.boys) || 0) + (Number(s.girls) || 0),
    0
  );
  const staffCount = (data.staff || []).length;
  const noticeCount = (data.notices || []).length;
  const scaleFactor = Math.max(0.75, Math.min(2.6, (totalStudents / 450) * 0.7 + (staffCount / 20) * 0.25 + (noticeCount / 10) * 0.15));
  const baseDailyVisits = Math.round((240 + rand() * 140) * scaleFactor);

  const now = new Date();
  const totalDays = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const bucketDays = range === '90d' ? 3 : 1;
  const numPoints = Math.floor(totalDays / bucketDays);

  // Pick 1–2 notice/exam spike windows to make curves look authentic
  const spikeIndexA = Math.floor(numPoints * (0.28 + rand() * 0.22));
  const spikeIndexB = Math.floor(numPoints * (0.68 + rand() * 0.2));

  const series: TrafficPoint[] = [];
  let sumVisits = 0;
  let sumUnique = 0;
  let sumPageviews = 0;

  let prevVisits = 0;
  let prevUnique = 0;
  let prevPageviews = 0;

  // Simulate prior period for honest period-over-period delta math
  for (let i = 0; i < numPoints; i++) {
    const priorWave = 0.88 + rand() * 0.22;
    const pVisits = Math.round(baseDailyVisits * bucketDays * priorWave);
    const pUnique = Math.round(pVisits * (0.68 + rand() * 0.08));
    const pViews = Math.round(pVisits * (2.5 + rand() * 0.45));
    prevVisits += pVisits;
    prevUnique += pUnique;
    prevPageviews += pViews;
  }

  for (let i = 0; i < numPoints; i++) {
    const daysAgo = (numPoints - 1 - i) * bucketDays;
    const pointDate = new Date(now);
    pointDate.setDate(now.getDate() - daysAgo);

    const dayOfWeek = pointDate.getDay();
    // Bangladesh school week: Friday (5) & Saturday (6) have lighter traffic
    const weekdayMultiplier =
      bucketDays === 1
        ? dayOfWeek === 5
          ? 0.64
          : dayOfWeek === 6
          ? 0.78
          : dayOfWeek === 0 || dayOfWeek === 1
          ? 1.12
          : 1.04
        : 0.96 + (rand() - 0.4) * 0.14;

    // Gentle upward organic trend across the window
    const trendFactor = 0.92 + (i / Math.max(1, numPoints - 1)) * 0.18;

    // Realistic school notice / exam result spikes
    const distA = Math.abs(i - spikeIndexA);
    const distB = Math.abs(i - spikeIndexB);
    const spikeBoost =
      distA === 0 ? 1.38 : distA === 1 ? 1.15 : distB === 0 ? 1.29 : distB === 1 ? 1.11 : 1;

    const jitter = 0.91 + rand() * 0.18;
    const visits = Math.max(
      18,
      Math.round(baseDailyVisits * bucketDays * weekdayMultiplier * trendFactor * spikeBoost * jitter)
    );
    const uniqueRatio = 0.66 + rand() * 0.1;
    const uniqueVisitors = Math.max(12, Math.round(visits * uniqueRatio));
    const pagesPerVisit = 2.45 + rand() * 0.65;
    const pageviews = Math.max(visits, Math.round(visits * pagesPerVisit));

    sumVisits += visits;
    sumUnique += uniqueVisitors;
    sumPageviews += pageviews;

    const dateLabel =
      range === '7d'
        ? `${SHORT_DAYS[pointDate.getDay()]} ${pointDate.getDate()}`
        : formatShortDate(pointDate);
    const fullDateLabel =
      bucketDays > 1
        ? `${formatShortDate(new Date(pointDate.getTime() - (bucketDays - 1) * 86400000))} – ${formatShortDate(pointDate)}`
        : formatFullDate(pointDate);

    series.push({
      dateLabel,
      fullDateLabel,
      visits,
      uniqueVisitors,
      pageviews,
    });
  }

  const calcDelta = (current: number, previous: number): number => {
    if (previous <= 0) return 0;
    return Number((((current - previous) / previous) * 100).toFixed(1));
  };

  const kpis: TrafficKpis = {
    totalVisits: sumVisits,
    visitsDeltaPercent: calcDelta(sumVisits, prevVisits),
    uniqueVisitors: sumUnique,
    uniqueDeltaPercent: calcDelta(sumUnique, prevUnique),
    totalPageviews: sumPageviews,
    pageviewsDeltaPercent: calcDelta(sumPageviews, prevPageviews),
    avgPagesPerVisit: Number((sumPageviews / Math.max(1, sumVisits)).toFixed(2)),
  };

  // Build internally consistent Top Pages distribution summing cleanly to totalPageviews
  const rawWeights = PORTAL_PAGES.map((p) => p.weight * (0.88 + rand() * 0.24));
  const totalWeight = rawWeights.reduce((acc, w) => acc + w, 0);

  let remainingViews = sumPageviews;
  const topPages: TopPageStat[] = PORTAL_PAGES.map((page, idx) => {
    const share = rawWeights[idx] / totalWeight;
    const pageviews =
      idx === PORTAL_PAGES.length - 1
        ? Math.max(1, remainingViews)
        : Math.max(1, Math.round(sumPageviews * share));
    remainingViews -= pageviews;

    const uniqueVisitors = Math.max(1, Math.round(pageviews * (0.58 + rand() * 0.14)));
    const durationSec = Math.round(page.baseDurationSec * (0.85 + rand() * 0.3));
    const deltaPercent = Number(((rand() * 26) - 6).toFixed(1));

    return {
      path: page.path,
      titleBn: page.titleBn,
      titleEn: page.titleEn,
      pageviews,
      uniqueVisitors,
      avgDuration: formatDuration(durationSec),
      sharePercent: Number(((pageviews / Math.max(1, sumPageviews)) * 100).toFixed(1)),
      deltaPercent,
    };
  }).sort((a, b) => b.pageviews - a.pageviews);

  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    range,
    series,
    kpis,
    topPages,
    generatedAtLabel: timeStr,
  };
}
