import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, LineChart, Line,
} from 'recharts';
import { Activity, ArrowUpRight, TriangleAlert, CircleCheck, Timer, Zap, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Card, Badge, Skeleton, EmptyState, Reveal } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { formatNumber, formatUptime, formatMs, timeAgo } from '@/lib/format';
import { planById } from '@/lib/plans';

type Overview = {
  projectCount: number;
  monitorCount: number;
  events24h: number;
  uptime24h: number;
  p95Ms: number;
  openIncidents: Array<{ id: string; reason: string; startedAt: string; monitor: { name: string; url: string } }>;
  monitors: Array<{
    id: string; name: string; url: string; method: string; paused: boolean;
    uptime24h: number | null; latencyMs: number | null; lastCheckAt: string | null; lastStatus: number | null;
    spark: Array<{ t: string; ok: boolean; ms: number }>;
  }>;
  uptimeSeries: Array<{ day: string; uptime: number }>;
  plan: { plan: string; status: string } | null;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = () =>
      api<Overview>('/dashboard/overview')
        .then(setData)
        .catch((e) => setError(e.message));
    void load();
    const id = window.setInterval(load, 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (error) {
    return <EmptyState icon={<TriangleAlert size={22} />} title="Couldn't load dashboard" description={error} />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-50">
            Mission overview
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {data ? (
              <>
                {data.monitorCount} monitors · {formatNumber(data.events24h)} events in the last 24h
                {data.plan && (
                  <>
                    {' '}· <Badge tone="accent">{planById(data.plan.plan).name} plan</Badge>
                  </>
                )}
              </>
            ) : (
              'Loading your telemetry…'
            )}
          </p>
        </div>
        <LinkButton to="/app/monitors" size="sm">
          <Plus size={14} /> New monitor
        </LinkButton>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Uptime 24h"
          value={data ? formatUptime(data.uptime24h) : null}
          icon={<Activity size={15} />}
          tone={data && data.uptime24h < 99 ? 'warn' : 'ok'}
        />
        <StatCard label="p95 latency" value={data ? formatMs(data.p95Ms) : null} icon={<Timer size={15} />} />
        <StatCard label="Events 24h" value={data ? formatNumber(data.events24h) : null} icon={<Zap size={15} />} />
        <StatCard
          label="Open incidents"
          value={data ? String(data.openIncidents.length) : null}
          icon={<TriangleAlert size={15} />}
          tone={data && data.openIncidents.length > 0 ? 'error' : 'ok'}
        />
      </div>

      {data && data.openIncidents.length > 0 && (
        <Reveal>
          <Card className="border-rose-500/25 p-5">
            <div className="mb-3 flex items-center gap-2.5">
              <TriangleAlert size={16} className="text-rose-400" />
              <h2 className="text-sm font-semibold text-ink-50">Active incidents</h2>
            </div>
            <div className="space-y-2">
              {data.openIncidents.map((inc) => (
                <div key={inc.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-500/[0.07] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-100">{inc.monitor.name}</p>
                    <p className="truncate text-xs text-ink-500">{inc.reason}</p>
                  </div>
                  <span className="text-xs text-rose-300">since {timeAgo(inc.startedAt)}</span>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
      )}

      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-100">Uptime — last 7 days</h2>
            <Badge tone={data && data.uptime24h >= 99 ? 'success' : 'warn'}>
              {data ? formatUptime(data.uptime24h) : '…'} now
            </Badge>
          </div>
          <div className="h-52">
            {data && data.uptimeSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.uptimeSeries} margin={{ top: 6, right: 6, bottom: 0, left: -18 }}>
                  <defs>
                    <linearGradient id="up" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: '#5a618a', fontSize: 10 }} tickFormatter={(d: string) => d.slice(5)} tickLine={false} axisLine={false} />
                  <YAxis domain={[90, 100]} tick={{ fill: '#5a618a', fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                  <Tooltip contentStyle={{ background: '#0e1120', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="uptime" stroke="#22d3ee" strokeWidth={2} fill="url(#up)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink-100">Your account</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-500">Signed in as</span>
              <span className="truncate text-ink-200">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Projects</span>
              <span className="text-ink-200">{data?.projectCount ?? '…'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Monitors</span>
              <span className="text-ink-200">{data?.monitorCount ?? '…'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">Plan</span>
              <span className="text-ink-200">{data?.plan ? planById(data.plan.plan).name : '…'}</span>
            </div>
          </div>
          <div className="mt-5 space-y-2 border-t border-white/[0.06] pt-4">
            <Link to="/app/subscription" className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm text-ink-300 hover:bg-white/5">
              Manage subscription <ArrowUpRight size={14} />
            </Link>
            <Link to="/app/settings" className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm text-ink-300 hover:bg-white/5">
              Account settings <ArrowUpRight size={14} />
            </Link>
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-100">Monitors</h2>
          <Link to="/app/monitors" className="text-xs font-medium text-accent-400 hover:text-accent-300">
            Manage all →
          </Link>
        </div>
        {!data ? (
          <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : data.monitors.length === 0 ? (
          <EmptyState
            icon={<Activity size={22} />}
            title="No monitors yet"
            description="Add your first endpoint and Orbit starts probing it immediately."
            action={<LinkButton to="/app/monitors" size="sm">Create your first monitor</LinkButton>}
          />
        ) : (
          <div className="space-y-2">
            {data.monitors.slice(0, 6).map((m) => (
              <MonitorRow key={m.id} monitor={m} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon, tone = 'ok' }: { label: string; value: string | null; icon: React.ReactNode; tone?: 'ok' | 'warn' | 'error' }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-wider text-ink-500">{label}</p>
        <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${
          tone === 'error' ? 'bg-rose-500/10 text-rose-400' : tone === 'warn' ? 'bg-amber-500/10 text-amber-400' : 'bg-accent-500/10 text-accent-300'
        }`}>
          {icon}
        </span>
      </div>
      {value === null ? <Skeleton className="mt-2 h-7 w-20" /> : <p className="mt-1.5 font-display text-2xl font-semibold text-ink-50">{value}</p>}
    </Card>
  );
}

function MonitorRow({ monitor: m }: { monitor: NonNullable<Overview>['monitors'][number] }) {
  const spark = m.spark.map((s, i) => ({ i, ms: s.ms, ok: s.ok ? 1 : 0 }));
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-4 py-3">
      <span className="shrink-0">
        {m.paused ? (
          <Badge>paused</Badge>
        ) : m.uptime24h == null ? (
          <Badge>waiting</Badge>
        ) : m.uptime24h >= 99 ? (
          <Badge tone="success"><CircleCheck size={11} /> up</Badge>
        ) : (
          <Badge tone="error"><TriangleAlert size={11} /> degraded</Badge>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink-100">{m.name}</p>
        <p className="truncate text-xs text-ink-500">
          {m.method} {m.url}
        </p>
      </div>
      <div className="hidden h-8 w-28 sm:block">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={spark}>
            <Line type="stepAfter" dataKey="ok" stroke={m.uptime24h != null && m.uptime24h < 99 ? '#f43f5e' : '#22d3ee'} strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="w-20 text-right">
        <p className="text-sm font-medium text-ink-100">{formatUptime(m.uptime24h)}</p>
        <p className="text-[11px] text-ink-500">{formatMs(m.latencyMs)} avg</p>
      </div>
      <div className="w-16 text-right text-[11px] text-ink-500">{timeAgo(m.lastCheckAt)}</div>
    </div>
  );
}
