import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Plus, Search, ArrowUpDown, Trash2, Pause, Play, TriangleAlert, CircleCheck, Copy, RotateCcw, MonitorDot,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { Card, Badge, Skeleton, EmptyState, Reveal } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { formatMs, formatUptime, timeAgo } from '@/lib/format';
import { planById } from '@/lib/plans';
import { useAuth } from '@/context/AuthContext';

type Check = { id: string; statusCode: number; latencyMs: number; ok: boolean; createdAt: string };
type Incident = { id: string; reason: string; startedAt: string; resolvedAt: string | null };
type Monitor = {
  id: string; name: string; url: string; method: string; expectedStatus: number; intervalSec: number; paused: boolean;
  createdAt: string;
  project: { id: string; name: string };
  checks: Check[];
  incidents: Incident[];
};
type Project = { id: string; name: string; apiKey: string; createdAt: string; _count: { monitors: number; events: number } };

const EMPTY_FORM = { name: '', url: '', method: 'GET', expectedStatus: '200', intervalSec: '300' };

export default function Monitors() {
  const { toast } = useToast();
  const { subscription } = useAuth();
  const [monitors, setMonitors] = useState<Monitor[] | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'newest' | 'name' | 'uptime'>('newest');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Monitor | null>(null);

  const load = async () => {
    try {
      const [m, p] = await Promise.all([
        api<{ monitors: Monitor[] }>('/monitors'),
        api<{ projects: Project[] }>('/projects'),
      ]);
      setMonitors(m.monitors);
      setProjects(p.projects);
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Failed to load monitors');
      setMonitors([]);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const plan = planById(subscription?.plan ?? 'FREE');

  const visible = useMemo(() => {
    let list = monitors ?? [];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((m) => m.name.toLowerCase().includes(q) || m.url.toLowerCase().includes(q));
    }
    const uptime = (m: Monitor) => {
      if (!m.checks.length) return -1;
      return m.checks.filter((c) => c.ok).length / m.checks.length;
    };
    return [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'uptime') return uptime(b) - uptime(a);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [monitors, query, sort]);

  const createMonitor = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters';
    if (!/^https?:\/\/.+/.test(form.url.trim())) next.url = 'Enter a full URL starting with http:// or https://';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await api('/monitors', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          url: form.url.trim(),
          method: form.method,
          expectedStatus: Number(form.expectedStatus),
          intervalSec: Number(form.intervalSec),
        },
      });
      setModalOpen(false);
      setForm(EMPTY_FORM);
      toast('success', `Monitor “${form.name.trim()}” created — first check is running now.`);
      await load();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.details?.length) {
          const fe: Record<string, string> = {};
          for (const d of err.details) fe[d.path] = d.message;
          setErrors(fe);
        } else {
          toast('error', err.message);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const togglePause = async (m: Monitor) => {
    try {
      await api(`/monitors/${m.id}`, { method: 'PATCH', body: { paused: !m.paused } });
      toast('success', m.paused ? `Monitoring resumed for “${m.name}”` : `“${m.name}” paused`);
      await load();
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await api(`/monitors/${deleteTarget.id}`, { method: 'DELETE' });
      toast('success', `Monitor “${deleteTarget.name}” deleted`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-50">Monitors</h1>
          <p className="mt-1 text-sm text-ink-500">
            {monitors ? `${monitors.length} of ${plan.monitors} monitors used on the ${plan.name} plan` : 'Loading…'}
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={15} /> New monitor
        </Button>
      </div>

      {projects.length > 0 && (
        <Reveal>
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink-100">Projects & API keys</h2>
              <Badge tone="neutral">Bearer auth for /api/events/v1/ingest</Badge>
            </div>
            <div className="space-y-2">
              {projects.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink-100">{p.name}</p>
                    <p className="truncate font-mono text-[11px] text-ink-500">{p.apiKey.slice(0, 14)}…{p.apiKey.slice(-4)}</p>
                  </div>
                  <Badge tone="neutral">{p._count.monitors} monitors</Badge>
                  <Badge tone="neutral">{p._count.events} events</Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      void navigator.clipboard.writeText(p.apiKey);
                      toast('info', 'API key copied to clipboard');
                    }}
                  >
                    <Copy size={13} /> Copy key
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      try {
                        await api(`/projects/${p.id}/rotate-key`, { method: 'POST' });
                        toast('success', 'API key rotated — update your services with the new key.');
                        await load();
                      } catch (err) {
                        toast('error', err instanceof Error ? err.message : 'Rotation failed');
                      }
                    }}
                  >
                    <RotateCcw size={13} /> Rotate
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-600" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search monitors…"
            aria-label="Search monitors"
            className="w-full rounded-xl border border-white/10 bg-surface-900/80 py-2.5 pl-10 pr-3 text-sm text-ink-50 placeholder:text-ink-600 focus:border-accent-400/60"
          />
        </div>
        <div className="w-44">
          <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort monitors">
            <option value="newest">Newest first</option>
            <option value="name">Name A–Z</option>
            <option value="uptime">Highest uptime</option>
          </Select>
        </div>
      </div>

      {!monitors ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<MonitorDot size={22} />}
          title={query ? 'No monitors match your search' : 'No monitors yet'}
          description={
            query
              ? 'Try a different name or URL fragment.'
              : 'Monitors probe your endpoints on a schedule and open incidents when they misbehave.'
          }
          action={!query ? <Button size="sm" onClick={() => setModalOpen(true)}><Plus size={14} /> Create monitor</Button> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {visible.map((m) => (
            <MonitorCard key={m.id} monitor={m} onPause={() => togglePause(m)} onDelete={() => setDeleteTarget(m)} />
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New monitor">
        <form onSubmit={createMonitor} noValidate className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={errors.name} placeholder="Payments webhook" required />
          <Input label="URL" value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} error={errors.url} placeholder="https://api.example.com/health" required />
          <div className="grid grid-cols-3 gap-3">
            <Select label="Method" value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}>
              {['GET', 'HEAD', 'POST', 'OPTIONS'].map((m) => <option key={m}>{m}</option>)}
            </Select>
            <Input
              label="Expected"
              type="number"
              min={100}
              max={599}
              value={form.expectedStatus}
              onChange={(e) => setForm((f) => ({ ...f, expectedStatus: e.target.value }))}
            />
            <Select label="Interval" value={form.intervalSec} onChange={(e) => setForm((f) => ({ ...f, intervalSec: e.target.value }))}>
              <option value="60">60s</option>
              <option value="300">5 min</option>
              <option value="600">10 min</option>
              <option value="1800">30 min</option>
              <option value="3600">1 hour</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create monitor
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete monitor?">
        <p className="text-sm leading-relaxed text-ink-400">
          This permanently removes <strong className="text-ink-100">{deleteTarget?.name}</strong> and all of its
          check history and incidents. This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Keep it
          </Button>
          <Button variant="danger" onClick={remove}>
            <Trash2 size={14} /> Delete monitor
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function MonitorCard({ monitor: m, onPause, onDelete }: { monitor: Monitor; onPause: () => void; onDelete: () => void }) {
  const recent = m.checks.slice(0, 30).reverse();
  const okCount = m.checks.filter((c) => c.ok).length;
  const uptime = m.checks.length ? (okCount / m.checks.length) * 100 : null;
  const avg = m.checks.length ? Math.round(m.checks.reduce((s, c) => s + c.latencyMs, 0) / m.checks.length) : null;
  const openIncident = m.incidents.find((i) => !i.resolvedAt);

  return (
    <Reveal>
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-[15px] font-medium text-ink-50">{m.name}</h3>
              {m.paused ? (
                <Badge>paused</Badge>
              ) : openIncident ? (
                <Badge tone="error"><TriangleAlert size={11} /> incident open</Badge>
              ) : uptime != null && uptime >= 99 ? (
                <Badge tone="success"><CircleCheck size={11} /> healthy</Badge>
              ) : uptime != null ? (
                <Badge tone="warn">degraded</Badge>
              ) : (
                <Badge tone="accent">first check running…</Badge>
              )}
            </div>
            <p className="mt-1 truncate font-mono text-xs text-ink-500">
              {m.method} {m.url}
            </p>
          </div>
          <div className="flex gap-1.5">
            <Button variant="ghost" size="sm" onClick={onPause} aria-label={m.paused ? 'Resume monitor' : 'Pause monitor'}>
              {m.paused ? <Play size={13} /> : <Pause size={13} />}
              <span className="ml-1">{m.paused ? 'Resume' : 'Pause'}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete} className="text-rose-300/80 hover:text-rose-300" aria-label={`Delete ${m.name}`}>
              <Trash2 size={13} />
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-ink-600">Uptime (recent)</p>
            <p className="mt-0.5 text-sm font-medium text-ink-100">{formatUptime(uptime)}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-ink-600">Avg latency</p>
            <p className="mt-0.5 text-sm font-medium text-ink-100">{formatMs(avg)}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-ink-600">Last check</p>
            <p className="mt-0.5 text-sm font-medium text-ink-100">{timeAgo(m.checks[0]?.createdAt)}</p>
          </div>
        </div>

        {recent.length > 0 && (
          <div className="mt-4 flex h-6 items-end gap-[3px]" aria-label="Recent check results">
            {recent.map((c) => (
              <span
                key={c.id}
                title={`${new Date(c.createdAt).toLocaleTimeString()} — ${c.statusCode} (${c.latencyMs}ms)`}
                className={`flex-1 rounded-sm ${c.ok ? 'bg-emerald-400/60' : 'bg-rose-500/80'}`}
                style={{ height: `${Math.max(20, Math.min(100, (c.latencyMs / Math.max(...recent.map((x) => x.latencyMs), 1)) * 100))}%` }}
              />
            ))}
          </div>
        )}

        {openIncident && (
          <div className="mt-4 rounded-xl bg-rose-500/[0.07] px-4 py-3 text-xs text-rose-200">
            <span className="font-medium">Open since {timeAgo(openIncident.startedAt)}:</span> {openIncident.reason}
          </div>
        )}
      </Card>
    </Reveal>
  );
}
