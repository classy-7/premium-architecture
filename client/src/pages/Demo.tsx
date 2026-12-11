import { MarketingNav } from '@/components/layout/MarketingNav';
import { Footer } from '@/components/layout/Footer';
import { LiveDemoPanel } from './landing/LiveDemoPanel';
import { DashboardPreview } from './landing/DashboardPreview';
import { LinkButton } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/primitives';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Demo() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-surface-950">
      <MarketingNav />
      <main className="pt-16">
        <section className="section-pad py-20 text-center">
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">Live demo</p>
            <h1 className="mx-auto max-w-2xl font-display text-4xl font-semibold text-ink-50 sm:text-5xl">
              Drive the pipeline <span className="gradient-text">yourself</span>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-[15px] text-ink-400">
              Everything below runs in your browser with simulated traffic. To see Orbit with your own APIs,
              create a free account — the dashboard is one click away.
            </p>
            <div className="mt-7 flex justify-center gap-3">
              {user ? (
                <LinkButton to="/app" size="lg">
                  Open your dashboard <ArrowRight size={16} />
                </LinkButton>
              ) : (
                <>
                  <LinkButton to="/register" size="lg">
                    Create free account <ArrowRight size={16} />
                  </LinkButton>
                  <LinkButton to="/login" variant="secondary" size="lg">
                    Use the demo account
                  </LinkButton>
                </>
              )}
            </div>
          </Reveal>
        </section>

        <Reveal className="section-pad pb-12">
          <LiveDemoPanel />
        </Reveal>

        <Reveal className="section-pad pb-20">
          <DashboardPreview />
        </Reveal>
      </main>
      <Footer />
    </div>
  );
}
