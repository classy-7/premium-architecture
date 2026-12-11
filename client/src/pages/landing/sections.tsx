import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Activity, Zap, Bell, BarChart3, ShieldCheck, Globe, Code2, ChevronDown, Radio, Radar,
} from 'lucide-react';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import HeroScene from '@/components/three/HeroScene';
import ExplodedScene from '@/components/three/ExplodedScene';
import { Button, LinkButton } from '@/components/ui/Button';
import { Badge, Card, Reveal, SectionHeading } from '@/components/ui/primitives';
import { LiveDemoPanel } from './LiveDemoPanel';
import { DashboardPreview } from './DashboardPreview';

export { HeroSection, ExplodedSection, FeaturesSection, HowItWorksSection, DashboardPreviewSection, TestimonialsSection, FaqSection, CtaSection };

function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden pt-16">
      <div className="absolute inset-0">
        <SceneCanvas className="h-full w-full" cameraZ={8}>
          <HeroScene />
        </SceneCanvas>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_60%,rgba(5,6,12,0.2),rgba(5,6,12,0.9))]" />

      <motion.div style={{ y, opacity }} className="section-pad relative z-10 w-full py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mx-auto mb-6 flex w-fit"
        >
          <Badge tone="accent">
            <Radio size={12} className="animate-pulse-slow text-aurora-400" />
            Orbit 2.0 — real-time API observability
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mx-auto max-w-4xl font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink-50 sm:text-6xl lg:text-7xl"
        >
          Every request.
          <br />
          <span className="gradient-text">In perfect orbit.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-400 sm:text-lg"
        >
          Orbit watches your APIs the way mission control watches a launch — uptime, latency, errors and
          anomalies streamed to one mission dashboard, with alerts before your users notice.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <LinkButton to="/register" size="lg">
            Start monitoring free <ArrowRight size={16} />
          </LinkButton>
          <LinkButton to="/demo" variant="secondary" size="lg">
            <Zap size={16} /> Try the live demo
          </LinkButton>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.75 }}
          className="mt-5 text-xs text-ink-600"
        >
          Free plan · no credit card · 60-second setup
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
      >
        <ChevronDown size={20} className="animate-bounce text-ink-600" />
      </motion.div>
    </section>
  );
}

const LAYER_CAPTIONS = [
  { title: 'Event core', text: 'Every request lands in a single durable stream.' },
  { title: 'Ingest ring', text: 'A 4-node ingest mesh absorbs 25M events per day.' },
  { title: 'Smart routing', text: 'Streams are routed, deduplicated and enriched live.' },
  { title: 'Live analytics', text: 'Latency, errors and trends rendered as they happen.' },
  { title: 'Alerting shield', text: 'Anomalies trip alerts in seconds, not status-page apologies.' },
];

function ExplodedSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const [progress, setProgress] = useState(0);
  const [activeLayer, setActiveLayer] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const p = Math.min(1, Math.max(0, (v - 0.15) / 0.6));
    setProgress(p);
    setActiveLayer(Math.min(LAYER_CAPTIONS.length - 1, Math.floor(p * LAYER_CAPTIONS.length)));
  });

  return (
    <section ref={ref} className="relative overflow-hidden py-28" id="product">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_50%,rgba(117,97,232,0.07),transparent_70%)]" />
      <SectionHeading
        eyebrow="The anatomy of Orbit"
        title="One probe. Every layer of your API."
        subtitle="Scroll to pull the Orbit probe apart and see exactly what happens between a request hitting your edge and an insight landing on your dashboard."
      />

      <div className="section-pad grid items-center gap-10 lg:grid-cols-2">
        <div className="relative order-2 h-[420px] sm:h-[520px] lg:order-1 lg:h-[600px]">
          <SceneCanvas className="absolute inset-0" cameraZ={8.5}>
            <ExplodedScene progress={progress} />
          </SceneCanvas>
        </div>

        <div className="order-1 space-y-3 lg:order-2">
          {LAYER_CAPTIONS.map((cap, i) => (
            <Reveal key={cap.title} delay={i * 0.05}>
              <Card
                interactive
                className={`flex cursor-default gap-4 p-5 transition-all ${
                  activeLayer === i ? 'border-accent-400/40 shadow-glow' : 'opacity-70'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                    activeLayer === i ? 'bg-accent-500/20 text-accent-300' : 'bg-white/5 text-ink-500'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="block font-display text-[15px] font-medium text-ink-50">{cap.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-400">{cap.text}</span>
                </span>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: Activity,
    title: 'Uptime & latency monitors',
    text: 'Probes from configurable intervals down to 60 seconds, with expected-status assertions and p50/p95 history per endpoint.',
  },
  {
    icon: Zap,
    title: 'Real-time event stream',
    text: 'Ship events with one fetch call. Orbit ingests, aggregates and charts them in under a second.',
  },
  {
    icon: Bell,
    title: 'Anomaly alerting',
    text: 'Failed checks open incidents automatically and resolve them when your API recovers — full incident history included.',
  },
  {
    icon: BarChart3,
    title: 'Latency percentiles',
    text: 'p50, p95 and p99 computed over your rolling window, per route and per monitor. No sampling guesswork.',
  },
  {
    icon: ShieldCheck,
    title: 'API-key ingestion',
    text: 'Per-project keys with timing-safe comparison and dedicated rate limits. Rotate keys with one click.',
  },
  {
    icon: Globe,
    title: 'Plan-aware limits',
    text: 'Monitors, events and retention scale with your plan — enforced in the API, visible in your dashboard.',
  },
];

function FeaturesSection() {
  return (
    <section className="py-28" id="features">
      <SectionHeading
        eyebrow="Capabilities"
        title="Observability without the observatory"
        subtitle="Everything a production team needs to know its API is healthy — and nothing it doesn't."
      />
      <div className="section-pad grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={(i % 3) * 0.08}>
            <Card interactive className="group h-full p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500/20 to-aurora-500/10 text-accent-300 transition-transform duration-300 group-hover:scale-110">
                <Icon size={20} />
              </div>
              <h3 className="font-display text-base font-medium text-ink-50">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-400">{text}</p>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 text-center">
        <Link to="/features" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-400 hover:text-accent-300">
          Explore all features <ArrowRight size={14} />
        </Link>
      </Reveal>
    </section>
  );
}

const STEPS = [
  {
    icon: Code2,
    step: '01',
    title: 'Create a project',
    text: 'Sign up and Orbit issues you a project API key — no YAML, no agents to install.',
  },
  {
    icon: Radar,
    step: '02',
    title: 'Point Orbit at your APIs',
    text: 'Add monitors for the endpoints you care about and start streaming events with a single fetch call.',
  },
  {
    icon: Activity,
    step: '03',
    title: 'Watch it orbit',
    text: 'Uptime, latency percentiles, error rates and incidents stream into your dashboard in real time.',
  },
];

function HowItWorksSection() {
  return (
    <section className="py-28" id="how-it-works">
      <SectionHeading
        eyebrow="How it works"
        title="Live in three moves"
        subtitle="From zero to full API visibility in less time than a standup."
      />
      <div className="section-pad grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, step, title, text }, i) => (
          <Reveal key={step} delay={i * 0.1}>
            <Card className="relative h-full overflow-hidden p-6">
              <span className="pointer-events-none absolute -right-3 -top-6 font-display text-[92px] font-bold leading-none text-white/[0.04]">
                {step}
              </span>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
                <Icon size={20} />
              </div>
              <h3 className="font-display text-base font-medium text-ink-50">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-400">{text}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function DashboardPreviewSection() {
  return (
    <section className="py-28" id="preview">
      <SectionHeading
        eyebrow="Mission dashboard"
        title="Your API, from mission control"
        subtitle="A real view of the Orbit dashboard. Sign up free to drive it with your own data."
      />
      <Reveal className="section-pad">
        <div className="glass overflow-hidden rounded-2xl p-2 sm:p-3">
          <DashboardPreview />
        </div>
      </Reveal>
    </section>
  );
}

const TESTIMONIALS = [
  {
    quote:
      'We caught a degrading payments endpoint two hours before the daily peak. The p95 trend told the story before any customer did.',
    name: 'Mara Chen',
    role: 'Staff Engineer, Northwind (demo)',
  },
  {
    quote:
      'Setup genuinely took minutes. One key, one fetch call, and our event stream was on a dashboard with percentiles we trust.',
    name: 'Jonas Reiter',
    role: 'Platform Lead, Helio (demo)',
  },
  {
    quote:
      'The incident history alone paid for the plan. We stopped arguing about what broke when and started fixing it.',
    name: 'Priya Nair',
    role: 'SRE, Fieldstone (demo)',
  },
];

function TestimonialsSection() {
  return (
    <section className="py-28" id="testimonials">
      <SectionHeading
        eyebrow="What teams say"
        title="Quiet confidence, loud dashboards"
        subtitle="Sample quotes shown as design placeholders until real customer stories land."
      />
      <div className="section-pad grid gap-4 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.1}>
            <Card className="flex h-full flex-col p-6">
              <Badge tone="neutral" >Demo content</Badge>
              <p className="mt-4 flex-1 text-[15px] leading-relaxed text-ink-200">“{t.quote}”</p>
              <div className="mt-5 flex items-center gap-3 border-t border-white/[0.06] pt-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-aurora-500 text-xs font-semibold text-white">
                  {t.name.split(' ').map((n) => n[0]).join('')}
                </span>
                <span>
                  <span className="block text-sm font-medium text-ink-100">{t.name}</span>
                  <span className="block text-xs text-ink-500">{t.role}</span>
                </span>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: 'Is Orbit really free to start?',
    a: 'Yes. The Free plan includes 3 monitors and 50k events per month with no credit card. Upgrade only when your API outgrows it.',
  },
  {
    q: 'How do I send events to Orbit?',
    a: 'One authenticated POST to /api/events/v1/ingest with your project key. Batches up to 100 events are accepted, so you can buffer client-side and flush.',
  },
  {
    q: 'Where does my data live?',
    a: 'Orbit is self-hostable: the entire stack (Node API + PostgreSQL/SQLite + React app) runs on your infrastructure. Keys are stored hashed-free but compared in constant time, and sessions are httpOnly.',
  },
  {
    q: 'What happens when a monitor fails?',
    a: 'Orbit opens an incident with the failure reason, keeps probing, and resolves the incident automatically when the endpoint returns to its expected status. Every incident stays in your history.',
  },
  {
    q: 'Can I manage my team and billing myself?',
    a: 'Yes — subscription management is built in. Billing runs in self-hosted manual mode by default; wiring Stripe takes one environment variable.',
  },
];

function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-28" id="faq">
      <SectionHeading eyebrow="FAQ" title="Answers before you ask" />
      <div className="section-pad max-w-3xl space-y-3">
        {FAQS.map((f, i) => (
          <Reveal key={f.q} delay={i * 0.04}>
            <Card className="overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <span className="font-medium text-ink-50">{f.q}</span>
                <ChevronDown
                  size={17}
                  className={`shrink-0 text-ink-500 transition-transform duration-300 ${open === i ? 'rotate-180 text-accent-400' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="px-5 pb-5 text-sm leading-relaxed text-ink-400">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="py-28">
      <div className="section-pad">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-3xl px-6 py-16 text-center sm:px-16">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_120%,rgba(139,124,246,0.25),transparent_70%)]" />
            <h2 className="relative mx-auto max-w-2xl font-display text-3xl font-semibold text-ink-50 sm:text-5xl">
              Put your API <span className="gradient-text">in orbit</span> today
            </h2>
            <p className="relative mx-auto mt-4 max-w-md text-[15px] text-ink-400">
              Free plan, no credit card, sixty seconds to first signal.
            </p>
            <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={() => (window.location.href = '/register')}>
                Create free account <ArrowRight size={16} />
              </Button>
              <LinkButton to="/pricing" variant="secondary" size="lg">
                Compare plans
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export { LiveDemoSection };
function LiveDemoSection() {
  return (
    <section className="py-28" id="live-demo">
      <SectionHeading
        eyebrow="Interactive demo"
        title="Feel the stream"
        subtitle="A live slice of the Orbit event pipeline, running right here in your browser with sample API traffic."
      />
      <Reveal className="section-pad">
        <LiveDemoPanel />
      </Reveal>
    </section>
  );
}
