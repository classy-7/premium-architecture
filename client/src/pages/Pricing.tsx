import { MarketingNav } from '@/components/layout/MarketingNav';
import { Footer } from '@/components/layout/Footer';
import { PricingSection } from './landing/PricingSection';
import { FaqSection, CtaSection } from './landing/sections';
import { Reveal, Card, Badge } from '@/components/ui/primitives';

const COMPARISON: Array<{ feature: string; free: string; pro: string; scale: string }> = [
  { feature: 'API monitors', free: '3', pro: '50', scale: '500' },
  { feature: 'Events / month', free: '50k', pro: '2M', scale: '25M' },
  { feature: 'Data retention', free: '7 days', pro: '90 days', scale: '365 days' },
  { feature: 'Check interval', free: '5 min', pro: '60 sec', scale: '60 sec' },
  { feature: 'Incident alerting', free: '—', pro: '✓', scale: '✓' },
  { feature: 'Team seats', free: '1', pro: '10', scale: '100' },
  { feature: 'SSO / SAML', free: '—', pro: '—', scale: '✓' },
  { feature: 'Uptime SLA', free: '—', pro: '—', scale: '99.99%' },
  { feature: 'Support', free: 'Community', pro: 'Priority', scale: 'Dedicated engineer' },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-surface-950">
      <MarketingNav />
      <main className="pt-16">
        <section className="section-pad py-20 text-center">
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">Pricing</p>
            <h1 className="mx-auto max-w-2xl font-display text-4xl font-semibold text-ink-50 sm:text-5xl">
              Pay for scale, <span className="gradient-text">not for basics</span>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-[15px] text-ink-400">
              Transparent monthly plans. Change or cancel any time from your dashboard — no retention calls.
            </p>
          </Reveal>
        </section>

        <PricingSection heading={false} />

        <section className="py-16">
          <Reveal className="section-pad">
            <Card className="overflow-x-auto p-6">
              <div className="mb-4 flex items-center gap-3">
                <h2 className="font-display text-lg font-semibold text-ink-50">Plan comparison</h2>
                <Badge tone="neutral">Monthly billing</Badge>
              </div>
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-left">
                    <th className="pb-3 pr-4 font-medium text-ink-500">Feature</th>
                    <th className="pb-3 pr-4 font-medium text-ink-300">Free</th>
                    <th className="pb-3 pr-4 font-medium text-accent-300">Pro</th>
                    <th className="pb-3 font-medium text-ink-300">Scale</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row) => (
                    <tr key={row.feature} className="border-b border-white/[0.04] last:border-0">
                      <td className="py-3 pr-4 text-ink-400">{row.feature}</td>
                      <td className="py-3 pr-4 text-ink-200">{row.free}</td>
                      <td className="py-3 pr-4 text-ink-100">{row.pro}</td>
                      <td className="py-3 text-ink-200">{row.scale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </Reveal>
        </section>

        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
