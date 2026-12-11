import { Link } from 'react-router-dom';
import { Globe, BookOpen, Mail } from 'lucide-react';
import { Logo } from './MarketingNav';

const COLUMNS: Array<{ title: string; links: Array<{ label: string; to: string }> }> = [
  {
    title: 'Product',
    links: [
      { label: 'Features', to: '/features' },
      { label: 'Live demo', to: '/demo' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Dashboard', to: '/app' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', to: '/docs' },
      { label: 'Quick start', to: '/docs/quickstart' },
      { label: 'API reference', to: '/docs/api' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'Subscription', to: '/app/subscription' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/[0.06] bg-surface-900/40">
      <div className="section-pad grid grid-cols-2 gap-10 py-14 md:grid-cols-5">
        <div className="col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-500">
            API observability for teams that ship. Uptime, latency and error signals — unified in real time.
          </p>
          <div className="mt-5 flex gap-3">
            {[
              { Icon: Globe, to: '/', label: 'Orbit home' },
              { Icon: BookOpen, to: '/docs', label: 'Documentation' },
              { Icon: Mail, to: '/contact', label: 'Contact us' },
            ].map(({ Icon, to, label }) => (
              <Link
                key={label}
                to={to}
                aria-label={label}
                className="glass flex h-9 w-9 items-center justify-center rounded-xl text-ink-500 transition-colors hover:text-ink-100"
              >
                <Icon size={15} />
              </Link>
            ))}
          </div>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-ink-500">{col.title}</h3>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-ink-400 transition-colors hover:text-ink-100">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="section-pad flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
          <p className="text-xs text-ink-600">© {new Date().getFullYear()} Orbit Labs. All rights reserved.</p>
          <p className="text-xs text-ink-600">
            Testimonials and metrics on this site are illustrative demo content, not customer claims.
          </p>
        </div>
      </div>
    </footer>
  );
}
