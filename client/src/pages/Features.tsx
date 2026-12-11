import { MarketingNav } from '@/components/layout/MarketingNav';
import { Footer } from '@/components/layout/Footer';
import { FeaturesSection, HowItWorksSection, ExplodedSection, CtaSection } from './landing/sections';
import { LiveDemoPanel } from './landing/LiveDemoPanel';
import { Reveal, SectionHeading, Card } from '@/components/ui/primitives';
import { Lock, KeyRound, Timer, Database, Webhook, SlidersHorizontal } from 'lucide-react';

const PLATFORM = [
  { icon: KeyRound, title: 'Per-project API keys', text: 'Every project gets its own key, compared in constant time and rotatable in one click from the dashboard.' },
  { icon: Timer, title: '60-second granularity', text: 'Monitor intervals from one minute to one hour, tuned per endpoint criticality.' },
  { icon: Database, title: 'Rolling retention', text: 'Data retention scales with your plan — 7 days on Free, a full year on Scale.' },
  { icon: Webhook, title: 'Batch ingestion', text: 'Buffer client-side and flush up to 100 events per request to /api/events/v1/ingest.' },
  { icon: SlidersHorizontal, title: 'Status assertions', text: 'Declare the expected status per monitor; anything else opens an incident automatically.' },
  { icon: Lock, title: 'Hardened sessions', text: 'httpOnly cookie sessions, bcrypt password hashing, per-route rate limiting and strict security headers.' },
];

export default function Features() {
  return (
    <div className="min-h-screen bg-surface-950">
      <MarketingNav />
      <main className="pt-16">
        <section className="section-pad py-20 text-center">
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">Features</p>
            <h1 className="mx-auto max-w-3xl font-display text-4xl font-semibold text-ink-50 sm:text-5xl">
              The complete instrument panel for your <span className="gradient-text">API</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-ink-400">
              Monitors, event pipelines, percentiles, incidents and alerts — designed as one coherent system,
              not a bundle of disconnected widgets.
            </p>
          </Reveal>
        </section>

        <FeaturesSection />
        <ExplodedSection />

        <section className="py-28">
          <SectionHeading eyebrow="Platform" title="Built like production software" subtitle="The unglamorous details that make Orbit dependable." />
          <div className="section-pad grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={(i % 3) * 0.08}>
                <Card interactive className="h-full p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-aurora-500/10 text-aurora-400">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display text-base font-medium text-ink-50">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-400">{text}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <HowItWorksSection />

        <section className="py-16">
          <SectionHeading eyebrow="Try it now" title="The pipeline, live" subtitle="Simulated traffic, real aggregation — pause, reset and watch the charts respond." />
          <Reveal className="section-pad">
            <LiveDemoPanel />
          </Reveal>
        </section>

        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
