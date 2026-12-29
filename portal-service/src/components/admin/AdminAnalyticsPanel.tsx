'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Clock, Globe2, MousePointerClick } from 'lucide-react';
import { API_BASE } from '@/lib/api';

type GranularityCode = 1 | 2 | 3;

const GRANULARITY_LABELS: Record<GranularityCode, string> = {
  1: 'Daily (日)',
  2: 'Monthly (月)',
  3: 'Yearly (年)',
};

interface AnalyticsResponse {
  granularity: GranularityCode;
  totals: { totalEvents: number; totalClicks: number; totalViews: number };
  series: { period: string; clicks: number; views: number; total: number }[];
  countryBreakdown: { country: string; events: number; clicks: number; sharePct: number }[];
  topProducts: {
    productId: number;
    title: string;
    clicks: number;
    views: number;
    total: number;
  }[];
  recentEvents: {
    id: number;
    productId: number | null;
    pagePath: string;
    eventType: string;
    countryCode: string;
    city: string;
    referrer: string;
    visitedAt: string;
  }[];
}

const COUNTRY_NAMES: Record<string, string> = {
  DE: 'Germany',
  GB: 'United Kingdom',
  FR: 'France',
  NL: 'Netherlands',
  AT: 'Austria',
  CH: 'Switzerland',
  IE: 'Ireland',
  SE: 'Sweden',
  ES: 'Spain',
  IT: 'Italy',
  US: 'United States',
  CN: 'China',
};

export function AdminAnalyticsPanel() {
  const [granularity, setGranularity] = useState<GranularityCode>(1);
  const [data, setData] = useState<AnalyticsResponse | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`${API_BASE}/api/admin/analytics?granularity=${granularity}`, {
      credentials: 'include',
    });
    if (res.ok) setData(await res.json());
  }, [granularity]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return <div className="rounded-3xl bg-white p-8 text-xs text-[#6e6e73]">Loading click analytics...</div>;
  }

  const maxBucket = Math.max(1, ...data.series.map((s) => s.total));

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full bg-white p-1 border border-black/5">
          {(
            [
              { id: 1, label: 'Daily (日)' },
              { id: 2, label: 'Monthly (月)' },
              { id: 3, label: 'Yearly (年)' },
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGranularity(g.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                granularity === g.id ? 'bg-[#0071e3] text-white' : 'text-[#6e6e73]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-white p-5 border border-black/5">
          <div className="text-xs text-[#6e6e73]">Total Events</div>
          <div className="text-2xl font-semibold text-[#1d1d1f] mt-1">{data.totals.totalEvents || 0}</div>
        </div>
        <div className="rounded-3xl bg-white p-5 border border-black/5">
          <div className="text-xs text-[#6e6e73]">Product Clicks</div>
          <div className="text-2xl font-semibold text-[#0071e3] mt-1">{data.totals.totalClicks || 0}</div>
        </div>
        <div className="rounded-3xl bg-white p-5 border border-black/5">
          <div className="text-xs text-[#6e6e73]">Page Views</div>
          <div className="text-2xl font-semibold text-[#1d1d1f] mt-1">{data.totals.totalViews || 0}</div>
        </div>
      </div>

      {/* Time-Series Bar Chart + Country Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white p-6 border border-black/5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f] mb-5">
            <BarChart3 className="w-4 h-4 text-[#0071e3]" />
            Product Traffic Trend ({GRANULARITY_LABELS[granularity]})
          </div>
          <div className="flex items-end gap-2 h-52 pt-4">
            {data.series.map((bucket) => {
              const pct = Math.max(8, Math.round((bucket.total / maxBucket) * 100));
              return (
                <div key={bucket.period} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                  <span className="text-[10px] font-mono font-semibold text-[#1d1d1f]">{bucket.total}</span>
                  <div className="w-full bg-[#f5f5f7] rounded-t-xl h-36 flex items-end overflow-hidden">
                    <div
                      className="w-full bg-[#0071e3] rounded-t-xl transition-all duration-300"
                      style={{ height: `${pct}%` }}
                      title={`${bucket.period}: ${bucket.clicks} clicks, ${bucket.views} views`}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-[#6e6e73] truncate w-full text-center">
                    {bucket.period.slice(-5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white p-6 border border-black/5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f] mb-4">
            <Globe2 className="w-4 h-4 text-[#0071e3]" />
            Visitor Countries (来源国家)
          </div>
          <div className="space-y-3">
            {data.countryBreakdown.map((c) => (
              <div key={c.country} className="text-xs">
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-[#1d1d1f]">
                    {c.country} · {COUNTRY_NAMES[c.country] || c.country}
                  </span>
                  <span className="font-mono text-[#6e6e73]">
                    {c.events} events ({c.sharePct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#f5f5f7] overflow-hidden">
                  <div className="h-full bg-[#1d1d1f] rounded-full" style={{ width: `${c.sharePct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Clicked Products */}
      <div className="rounded-3xl bg-white p-6 border border-black/5">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f] mb-4">
          <MousePointerClick className="w-4 h-4 text-[#0071e3]" />
          Top Products by Clicks &amp; Engagement
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#f5f5f7] text-[#1d1d1f]">
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3">Clicks</th>
                <th className="py-2.5 px-3">Views</th>
                <th className="py-2.5 px-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {data.topProducts.map((p) => (
                <tr key={p.productId}>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-[#1d1d1f]">{p.title}</span>
                    <span className="ml-2 font-mono text-[11px] text-[#6e6e73]">#{p.productId}</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[#0071e3] font-semibold">{p.clicks}</td>
                  <td className="py-2.5 px-3 font-mono">{p.views}</td>
                  <td className="py-2.5 px-3 font-mono font-semibold">{p.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Timestamped Event Log */}
      <div className="rounded-3xl bg-white p-6 border border-black/5">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1d1d1f] mb-4">
          <Clock className="w-4 h-4 text-[#0071e3]" />
          Recent Clicks &amp; Visits Log (精确时间 · 国家 · 来源)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#f5f5f7] text-[#1d1d1f]">
                <th className="py-2.5 px-3">Timestamp (UTC)</th>
                <th className="py-2.5 px-3">Country / City</th>
                <th className="py-2.5 px-3">Event</th>
                <th className="py-2.5 px-3">Page Path</th>
                <th className="py-2.5 px-3">Referrer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-[#6e6e73]">
              {data.recentEvents.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#1d1d1f]">
                    {(ev.visitedAt || '').replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-[#1d1d1f]">
                    {ev.countryCode} {ev.city ? `· ${ev.city}` : ''}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full bg-[#f5f5f7] font-medium text-[#1d1d1f]">
                      {ev.eventType}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono">{ev.pagePath}</td>
                  <td className="py-2.5 px-3 truncate max-w-[180px]">{ev.referrer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
