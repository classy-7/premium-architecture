import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldCheck, Users, Database, DollarSign, MessageSquare, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { Card, Badge, Skeleton, Reveal } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useAuth, type SessionUser } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatNumber, formatDate } from '@/lib/format';

type Stats = {
  users: number;
  proUsers: number;
  scaleUsers: number;
  projects: number;
  events30d: number;
  messages: number;
  mrr: number;
};

type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  subscription: { plan: string; status: string } | null;
  _count: { projects: number };
};

type Message = { id: string; name: string; email: string; subject: string; message: string; createdAt: string };

export default function Admin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);

  const isSelf = (u: AdminUser) => !!user && u.id === user.id;

  const loadUsers = async (p = page, q = query, plan = planFilter) => {
    try {
      const params = new URLSearchParams({ page: String(p) });
      if (q.trim()) params.set('q', q.trim());
      if (plan) params.set('plan', plan);
      const data = await api<{ users: AdminUser[]; total: number }>(`/admin/users?${params}`);
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Failed to load users');
      setUsers([]);
    }
  };

  useEffect(() => {
    void api<Stats>('/admin/stats').then(setStats).catch(() => setStats(null));
    void api<{ messages: Message[] }>('/admin/messages').then((d) => setMessages(d.messages)).catch(() => setMessages([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void loadUsers(1, query, planFilter);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, planFilter]);

  const changeRole = async (u: AdminUser, role: 'USER' | 'ADMIN') => {
    try {
      await api(`/admin/users/${u.id}/role`, { method: 'PATCH', body: { role } });
      toast('success', `${u.email} is now ${role === 'ADMIN' ? 'an admin' : 'a regular user'}.`);
      await loadUsers();
    } catch (err) {
      toast('error', err instanceof ApiError ? err.message : 'Role change failed');
    }
  };

  const changePlan = async (u: AdminUser, plan: string) => {
    try {
      await api(`/admin/users/${u.id}/plan`, { method: 'PATCH', body: { plan } });
      toast('success', `${u.email} moved to the ${plan} plan.`);
      await loadUsers();
    } catch (err) {
      toast('error', err instanceof ApiError ? err.message : 'Plan change failed');
    }
  };

  const removeUser = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api(`/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
      toast('success', `${deleteTarget.email} deleted.`);
      setDeleteTarget(null);
      await loadUsers();
    } catch (err) {
      toast('error', err instanceof ApiError ? err.message : 'Delete failed');
    } finally {
      setBusy(false);
    }
  };

  if (user && user.role !== 'ADMIN') return <Navigate to="/app" replace />;

  const pages = Math.max(1, Math.ceil(total / 10));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
          <ShieldCheck size={17} />
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-50">Admin console</h1>
          <p className="text-sm text-ink-500">Platform-wide users, plans and messages.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: 'Users', value: stats?.users, icon: Users },
          { label: 'Pro subs', value: stats?.proUsers, icon: Users },
          { label: 'Scale subs', value: stats?.scaleUsers, icon: Users },
          { label: 'MRR', value: stats ? `$${formatNumber(stats.mrr)}` : null, icon: DollarSign },
          { label: 'Projects', value: stats?.projects, icon: Database },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wider text-ink-500">{label}</p>
              <Icon size={14} className="text-ink-600" />
            </div>
            {value == null ? <Skeleton className="mt-2 h-6 w-16" /> : <p className="mt-1.5 font-display text-xl font-semibold text-ink-50">{value}</p>}
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink-100">Users</h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or email…"
              aria-label="Search users"
              className="w-52 rounded-xl border border-white/10 bg-surface-900/80 px-3.5 py-2 text-sm text-ink-50 placeholder:text-ink-600 focus:border-accent-400/60"
            />
            <div className="w-36">
              <Select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} aria-label="Filter by plan">
                <option value="">All plans</option>
                <option value="FREE">Free</option>
                <option value="PRO">Pro</option>
                <option value="SCALE">Scale</option>
              </Select>
            </div>
          </div>
        </div>

        {!users ? (
          <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : users.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-500">No users match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-left text-xs uppercase tracking-wider text-ink-500">
                  <th className="pb-3 pr-4 font-medium">User</th>
                  <th className="pb-3 pr-4 font-medium">Plan</th>
                  <th className="pb-3 pr-4 font-medium">Projects</th>
                  <th className="pb-3 pr-4 font-medium">Joined</th>
                  <th className="pb-3 pr-4 font-medium">Role</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-ink-100">{u.name}</p>
                      <p className="text-xs text-ink-500">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="inline-block w-28">
                        <Select
                          value={u.subscription?.plan ?? 'FREE'}
                          onChange={(e) => changePlan(u, e.target.value)}
                          aria-label={`Plan for ${u.email}`}
                          className="!py-1.5 !text-xs"
                        >
                          <option value="FREE">Free</option>
                          <option value="PRO">Pro</option>
                          <option value="SCALE">Scale</option>
                        </Select>
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-ink-300">{u._count.projects}</td>
                    <td className="py-3 pr-4 text-xs text-ink-500">{formatDate(u.createdAt)}</td>
                    <td className="py-3 pr-4">
                      <Badge tone={u.role === 'ADMIN' ? 'accent' : 'neutral'}>{u.role}</Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isSelf(u)}
                          onClick={() => changeRole(u, u.role === 'ADMIN' ? 'USER' : 'ADMIN')}
                          title={isSelf(u) ? "You can't change your own role" : 'Toggle admin role'}
                        >
                          {u.role === 'ADMIN' ? 'Demote' : 'Promote'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isSelf(u)}
                          className="text-rose-300/80 hover:text-rose-300"
                          onClick={() => setDeleteTarget(u)}
                          aria-label={`Delete ${u.email}`}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="mt-4 flex items-center justify-end gap-2 text-sm">
            <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => { const p = page - 1; setPage(p); void loadUsers(p); }}>
              <ChevronLeft size={14} /> Prev
            </Button>
            <span className="text-xs text-ink-500">
              Page {page} of {pages}
            </span>
            <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => { const p = page + 1; setPage(p); void loadUsers(p); }}>
              Next <ChevronRight size={14} />
            </Button>
          </div>
        )}
      </Card>

      <Reveal>
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <MessageSquare size={15} className="text-accent-400" />
            <h2 className="text-sm font-semibold text-ink-100">Contact messages</h2>
            {messages && <Badge tone="neutral">{messages.length}</Badge>}
          </div>
          {!messages ? (
            <div className="space-y-2">{[0, 1].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : messages.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">No messages yet.</p>
          ) : (
            <div className="space-y-2">
              {messages.map((msg) => (
                <details key={msg.id} className="group rounded-xl border border-white/[0.05] bg-white/[0.02]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink-100">
                        {msg.subject} — {msg.name}
                      </span>
                      <span className="block truncate text-xs text-ink-500">
                        {msg.email} · {formatDate(msg.createdAt)}
                      </span>
                    </span>
                    <ChevronRight size={14} className="shrink-0 text-ink-500 transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="border-t border-white/[0.05] px-4 py-3 text-sm leading-relaxed text-ink-300">{msg.message}</p>
                </details>
              ))}
            </div>
          )}
        </Card>
      </Reveal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete user?">
        <p className="text-sm leading-relaxed text-ink-400">
          This permanently deletes <strong className="text-ink-100">{deleteTarget?.email}</strong> with all projects,
          monitors, events and their subscription. This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Keep account
          </Button>
          <Button variant="danger" onClick={removeUser} loading={busy}>
            <Trash2 size={14} /> Delete user
          </Button>
        </div>
      </Modal>
    </div>
  );
}
