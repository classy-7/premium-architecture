import { MarketingNav } from '@/components/layout/MarketingNav';
import { Footer } from '@/components/layout/Footer';
import { PricingSection } from './landing/PricingSection';
import {
  HeroSection,
  ExplodedSection,
  LiveDemoSection,
  FeaturesSection,
  HowItWorksSection,
  DashboardPreviewSection,
  TestimonialsSection,
  FaqSection,
  CtaSection,
} from './landing/sections';

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-surface-950">
      <MarketingNav />
      <main>
        <HeroSection />
        <ExplodedSection />
        <LiveDemoSection />
        <FeaturesSection />
        <HowItWorksSection />
        <DashboardPreviewSection />
        <TestimonialsSection />
        <PricingSection />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
