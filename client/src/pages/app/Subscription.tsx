import { useEffect, useState } from 'react';
import { Check, CreditCard, ArrowUpRight, CalendarClock } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { Card, Badge, Skeleton, Reveal } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { PLANS, planById } from '@/lib/plans';
import { formatDate } from '@/lib/format';

type Sub = {
  plan: 'FREE' | 'PRO' | 'SCALE';
  status: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
};

export default function Subscription() {
  const { refresh } = useAuth();
  const { toast } = useToast();
  const [sub, setSub] = useState<Sub | null>(null);
  const [billingMode, setBillingMode] = useState<string>('self-hosted-manual');
  const [loading, setLoading] = useState(true);
  const [confirmPlan, setConfirmPlan] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const data = await api<{ subscription: Sub; billingMode: string }>('/subscription');
      setSub(data.subscription);
      setBillingMode(data.billingMode);
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Failed to load subscription');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changePlan = async () => {
    if (!confirmPlan) return;
    setBusy(true);
    try {
      await api('/subscription/change', { method: 'POST', body: { plan: confirmPlan } });
      toast('success', `Plan changed to ${planById(confirmPlan).name}.`);
      setConfirmPlan(null);
      await load();
      await refresh();
    } catch (err) {
      toast('error', err instanceof ApiError ? err.message : 'Plan change failed');
    } finally {
      setBusy(false);
    }
  };

  const cancelSub = async () => {
    setBusy(true);
    try {
      await api('/subscription/cancel', { method: 'POST' });
      toast('info', 'Subscription set to cancel at period end. You can resume any time.');
      await load();
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Cancel failed');
    } finally {
      setBusy(false);
    }
  };

  const resumeSub = async () => {
    setBusy(true);
    try {
      await api('/subscription/resume', { method: 'POST' });
      toast('success', 'Subscription resumed.');
      await load();
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Resume failed');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-4 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72 w-full" />)}</div>
      </div>
    );
  }

  const currentPlan = planById(sub?.plan ?? 'FREE');

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-50">Subscription</h1>
        <p className="mt-1 text-sm text-ink-500">Manage your plan and billing.</p>
      </div>

      <Reveal>
        <Card className="p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
              <CreditCard size={19} />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ink-50">
                {currentPlan.name} — ${currentPlan.priceMonthly}/mo
              </p>
              <p className="text-sm text-ink-500">{currentPlan.tagline}</p>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Badge tone={sub?.status === 'ACTIVE' ? 'success' : 'warn'}>{sub?.status}</Badge>
              {sub?.cancelAtPeriodEnd && <Badge tone="warn">cancels at period end</Badge>}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.06] pt-4 text-sm text-ink-400">
            <span className="flex items-center gap-1.5">
              <CalendarClock size={14} className="text-ink-500" />
              Current period ends {sub ? formatDate(sub.currentPeriodEnd) : '—'}
            </span>
            <span className="flex items-center gap-1.5">
              <ArrowUpRight size={14} className="text-ink-500" />
              Billing mode: <Badge tone="neutral">{billingMode === 'stripe' ? 'Stripe' : 'self-hosted (manual)'}</Badge>
            </span>
          </div>
          <p className="mt-3 text-xs text-ink-600">
            Orbit runs in self-hosted manual billing mode until a Stripe key is configured: plan changes apply
            immediately in-app and no payment is collected. Wire <code className="rounded bg-white/5 px-1 py-0.5">STRIPE_SECRET_KEY</code> to
            enable real checkout.
          </p>
          {sub?.cancelAtPeriodEnd && (
            <Button variant="secondary" size="sm" className="mt-4" onClick={resumeSub} loading={busy}>
              Resume subscription
            </Button>
          )}
        </Card>
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((plan, i) => {
          const isCurrent = sub?.plan === plan.id;
          return (
            <Reveal key={plan.id} delay={i * 0.06}>
              <Card className={`flex h-full flex-col p-6 ${isCurrent ? 'border-accent-400/40 shadow-glow' : ''}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-ink-50">{plan.name}</h3>
                  {isCurrent && <Badge tone="accent">current</Badge>}
                </div>
                <p className="mt-1 text-xs text-ink-500">{plan.tagline}</p>
                <p className="mt-4 font-display text-3xl font-semibold text-ink-50">
                  ${plan.priceMonthly}
                  <span className="text-sm font-normal text-ink-500">/mo</span>
                </p>
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-ink-300">
                      <Check size={13} className="mt-0.5 shrink-0 text-aurora-400" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={isCurrent ? 'ghost' : plan.id === 'PRO' ? 'primary' : 'secondary'}
                  size="sm"
                  className="mt-5"
                  disabled={isCurrent}
                  onClick={() => setConfirmPlan(plan.id)}
                >
                  {isCurrent ? 'Your current plan' : plan.priceMonthly > (currentPlan.priceMonthly ?? 0) ? 'Upgrade' : 'Switch'}
                </Button>
              </Card>
            </Reveal>
          );
        })}
      </div>

      {sub && !sub.cancelAtPeriodEnd && (
        <Reveal>
          <Card className="border-rose-500/20 p-5">
            <p className="text-sm font-medium text-ink-100">Cancel subscription</p>
            <p className="mt-1 text-xs text-ink-500">
              You keep full access until the end of the current period ({formatDate(sub.currentPeriodEnd)}). Monitors
              beyond the Free plan limits pause afterwards.
            </p>
            <Button variant="danger" size="sm" className="mt-3" onClick={cancelSub} loading={busy}>
              Cancel at period end
            </Button>
          </Card>
        </Reveal>
      )}

      <Modal open={!!confirmPlan} onClose={() => setConfirmPlan(null)} title={`Switch to ${confirmPlan ? planById(confirmPlan).name : ''}?`}>
        <p className="text-sm leading-relaxed text-ink-400">
          {confirmPlan && planById(confirmPlan).priceMonthly > 0
            ? `This applies the ${planById(confirmPlan).name} plan ($${planById(confirmPlan).priceMonthly}/mo) immediately. In self-hosted manual billing mode no payment is collected — settle invoices with your provider.`
            : 'This applies the Free plan immediately. Monitors beyond the Free limit pause and event retention drops to 7 days.'}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmPlan(null)}>
            Stay on {currentPlan.name}
          </Button>
          <Button onClick={changePlan} loading={busy}>
            Confirm switch
          </Button>
        </div>
      </Modal>
    </div>
  );
}
