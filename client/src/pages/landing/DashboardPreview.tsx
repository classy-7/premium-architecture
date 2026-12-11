import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { ArrowUpRight, TriangleAlert, CircleCheck } from 'lucide-react';
import { Badge } from '@/components/ui/primitives';

const SERIES = Array.from({ length: 24 }, (_, h) => ({
  t: `${String(h).padStart(2, '0')}:00`,
  p50: 42 + Math.round(Math.sin(h / 3) * 10 + Math.random() * 8),
  p95: 130 + Math.round(Math.sin(h / 4) * 40 + Math.random() * 30),
  errors: Math.random() < 0.25 ? Math.round(Math.random() * 9) + 1 : 0,
}));

const MONITORS = [
  { name: 'api.acme.dev/health', uptime: '99.98', ms: 48, ok: true },
  { name: 'api.acme.dev/webhooks', uptime: '99.71', ms: 182, ok: true },
  { name: 'api.acme.dev/search', uptime: '97.42', ms: 121, ok: false },
];

export function DashboardPreview() {
  return (
    <div className="rounded-xl bg-surface-950/70 p-4 sm:p-5" aria-label="Illustration of the Orbit dashboard with sample data">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="accent">Sample data</Badge>
        <span className="text-xs text-ink-500">Illustrative dashboard — not live customer data</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Uptime 24h', value: '99.84%', trend: '+0.12%', ok: true },
          { label: 'p95 latency', value: '142ms', trend: '-8ms', ok: true },
          { label: 'Events 24h', value: '1.9M', trend: '+6.1%', ok: true },
          { label: 'Open incidents', value: '1', trend: 'search cluster', ok: false },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-white/[0.06] bg-surface-850/60 p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-ink-500">{s.label}</p>
            <p className="mt-1.5 font-display text-xl font-semibold text-ink-50">{s.value}</p>
            <p className={`mt-1 flex items-center gap-1 text-[11px] ${s.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
              {s.ok ? <ArrowUpRight size={11} /> : <TriangleAlert size={11} />}
              {s.trend}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="rounded-xl border border-white/[0.06] bg-surface-850/60 p-3.5 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-ink-300">Response time (24h)</p>
            <span className="flex items-center gap-3 text-[10px] text-ink-500">
              <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded-full bg-accent-400" /> p50</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded-full bg-aurora-500" /> p95</span>
            </span>
          </div>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SERIES} margin={{ top: 4, right: 4, bottom: 0, left: -22 }}>
                <defs>
                  <linearGradient id="dp50" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b7cf6" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#8b7cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="dp95" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" tick={{ fill: '#5a618a', fontSize: 9 }} tickLine={false} axisLine={false} interval={5} />
                <YAxis tick={{ fill: '#5a618a', fontSize: 9 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0e1120', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, fontSize: 11 }}
                  labelStyle={{ color: '#9aa1c4' }}
                />
                <Area type="monotone" dataKey="p95" stroke="#22d3ee" strokeWidth={1.5} fill="url(#dp95)" />
                <Area type="monotone" dataKey="p50" stroke="#8b7cf6" strokeWidth={1.5} fill="url(#dp50)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-surface-850/60 p-3.5">
          <p className="mb-2 text-xs font-medium text-ink-300">Monitors</p>
          <div className="space-y-2.5">
            {MONITORS.map((m) => (
              <div key={m.name} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2">
                <span className="flex min-w-0 items-center gap-2">
                  {m.ok ? <CircleCheck size={13} className="shrink-0 text-emerald-400" /> : <TriangleAlert size={13} className="shrink-0 text-rose-400" />}
                  <span className="truncate text-[11px] text-ink-300">{m.name}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-[11px] font-medium text-ink-200">{m.uptime}%</span>
                  <span className="block text-[10px] text-ink-500">{m.ms}ms</span>
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SERIES.slice(12)} margin={{ top: 2, right: 0, bottom: 0, left: -30 }}>
                <XAxis dataKey="t" tick={false} axisLine={false} />
                <YAxis tick={false} axisLine={false} />
                <Bar dataKey="errors" fill="#f43f5e" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
