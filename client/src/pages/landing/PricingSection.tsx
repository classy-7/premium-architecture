import { ArrowRight, Check } from 'lucide-react';
import { Card, Reveal, SectionHeading } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { PLANS } from '@/lib/plans';
import { useAuth } from '@/context/AuthContext';

export function PricingSection({ heading = true }: { heading?: boolean }) {
  const { user } = useAuth();

  return (
    <section className="py-28" id="pricing">
      {heading && (
        <SectionHeading
          eyebrow="Pricing"
          title="Plans that scale with your traffic"
          subtitle="Start free. Upgrade when your API outgrows the atmosphere. Every plan includes the full feature set."
        />
      )}
      <div className="section-pad grid gap-4 lg:grid-cols-3">
        {PLANS.map((plan, i) => {
          const highlighted = plan.id === 'PRO';
          return (
            <Reveal key={plan.id} delay={i * 0.08}>
              <Card
                className={`relative flex h-full flex-col p-7 ${
                  highlighted ? 'border-accent-400/40 shadow-glow' : ''
                }`}
              >
                {highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-accent-600 to-accent-500 px-3 py-1 text-[11px] font-semibold text-white">
                    Most popular
                  </span>
                )}
                <h3 className="font-display text-lg font-semibold text-ink-50">{plan.name}</h3>
                <p className="mt-1 text-sm text-ink-500">{plan.tagline}</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-semibold text-ink-50">${plan.priceMonthly}</span>
                  <span className="text-sm text-ink-500">/month</span>
                </div>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-ink-300">
                      <Check size={15} className="mt-0.5 shrink-0 text-aurora-400" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-7">
                  {user ? (
                    <LinkButton to="/app/subscription" variant={highlighted ? 'primary' : 'secondary'} className="w-full">
                      Manage plan <ArrowRight size={14} />
                    </LinkButton>
                  ) : (
                    <LinkButton
                      to={plan.id === 'FREE' ? '/register' : `/register?plan=${plan.id}`}
                      variant={highlighted ? 'primary' : 'secondary'}
                      className="w-full"
                    >
                      {plan.id === 'FREE' ? 'Start free' : `Choose ${plan.name}`}
                    </LinkButton>
                  )}
                </div>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
