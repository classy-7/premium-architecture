import { useEffect, useMemo, useState } from 'react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Activity } from 'lucide-react';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';

/** Live, in-browser demo of the event pipeline: generates sample traffic,
 *  aggregates it the way the API does, and renders live charts. */
export function LiveDemoPanel() {
  const [running, setRunning] = useState(true);
  const routes = useMemo(
    () => [
      { route: '/api/v1/users', base: 45, err: 0.02 },
      { route: '/api/v1/orders', base: 90, err: 0.04 },
      { route: '/api/v1/search', base: 140, err: 0.07 },
      { route: '/api/v1/reports', base: 260, err: 0.03 },
    ],
    []
  );

  const [data, setData] = useState<Array<{ t: string; ok: number; err: number; ms: number }>>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1200);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (tick === 0) return;
    const bucket = routes.map((r) => {
      const count = 4 + Math.floor(Math.random() * 14);
      const errs = Array.from({ length: count }, () => Math.random() < r.err);
      const ms = Math.round(r.base * (0.7 + Math.random() * 0.8));
      return {
        ok: errs.filter((e) => !e).length,
        err: errs.filter((e) => e).length,
        ms,
      };
    });
    const ok = bucket.reduce((s, b) => s + b.ok, 0);
    const err = bucket.reduce((s, b) => s + b.err, 0);
    const ms = Math.round(bucket.reduce((s, b) => s + b.ms, 0) / bucket.length);
    setData((prev) => [...prev, { t: `T+${tick * 2}s`, ok, err, ms }].slice(-20));
  }, [tick, routes]);

  const totals = data.reduce(
    (acc, d) => ({ ok: acc.ok + d.ok, err: acc.err + d.err, msSum: acc.msSum + d.ms }),
    { ok: 0, err: 0, msSum: 0 }
  );
  const total = totals.ok + totals.err;
  const errorRate = total ? ((totals.err / total) * 100).toFixed(1) : '0.0';

  return (
    <div className="glass rounded-2xl p-4 sm:p-6" aria-label="Interactive demo of the Orbit event pipeline with sample traffic">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`absolute inline-flex h-full w-full rounded-full ${running ? 'animate-ping bg-emerald-400' : 'bg-ink-600'} opacity-60`} />
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${running ? 'bg-emerald-400' : 'bg-ink-500'}`} />
          </span>
          <p className="text-sm font-medium text-ink-100">Sample event stream</p>
          <Badge tone="neutral">Simulated traffic</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setRunning((r) => !r)}>
            {running ? 'Pause' : 'Resume'}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setRunning(false); setData([]); }}>
            Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-white/[0.06] bg-surface-850/60 p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-ink-500">Events</p>
          <p className="mt-1 font-display text-xl font-semibold text-ink-50">{total.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-surface-850/60 p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-ink-500">Error rate</p>
          <p className={`mt-1 font-display text-xl font-semibold ${Number(errorRate) > 4 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {errorRate}%
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-surface-850/60 p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-ink-500">Avg latency</p>
          <p className="mt-1 font-display text-xl font-semibold text-ink-50">{total ? Math.round(totals.msSum / data.length) : 0}ms</p>
        </div>
      </div>

      <div className="mt-3 h-52 rounded-xl border border-white/[0.06] bg-surface-850/60 p-3">
        {data.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <Activity size={20} className="text-ink-600" />
            <p className="text-sm text-ink-500">Press play — the stream starts immediately.</p>
            {running && <p className="text-xs text-ink-600">Generating sample traffic…</p>}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -24 }}>
              <defs>
                <linearGradient id="dOk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="dErr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="t" tick={{ fill: '#5a618a', fontSize: 9 }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: '#5a618a', fontSize: 9 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#0e1120', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, fontSize: 11 }} />
              <Area type="monotone" dataKey="ok" stroke="#22d3ee" strokeWidth={1.6} fill="url(#dOk)" name="OK" />
              <Area type="monotone" dataKey="err" stroke="#f43f5e" strokeWidth={1.6} fill="url(#dErr)" name="Errors" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
