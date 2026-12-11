import { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { MarketingNav } from '@/components/layout/MarketingNav';
import { Footer } from '@/components/layout/Footer';
import { Reveal, Card } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight, BookOpen, Rocket, ServerCog, Webhook } from 'lucide-react';

const SECTIONS = [
  { id: 'quickstart', label: 'Quick start', icon: Rocket },
  { id: 'monitors', label: 'Monitors', icon: ServerCog },
  { id: 'ingest', label: 'Event ingestion', icon: Webhook },
  { id: 'api', label: 'API reference', icon: BookOpen },
];

function CodeBlock({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative my-4 overflow-hidden rounded-xl border border-white/[0.08] bg-surface-950">
      <button
        onClick={() => {
          void navigator.clipboard.writeText(children).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="absolute right-2 top-2 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] text-ink-400 transition-colors hover:text-ink-100"
        aria-label="Copy code"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="overflow-x-auto p-4 text-[12.5px] leading-relaxed text-ink-200">
        <code>{children}</code>
      </pre>
    </div>
  );
}

function QuickStart() {
  return (
    <div className="prose-invert max-w-none text-[15px] leading-relaxed text-ink-300">
      <p>
        Orbit is self-hostable and API-first. Start the stack locally, create an account, and you have a
        working observability pipeline in under a minute.
      </p>
      <h3 className="mt-6 font-display text-lg font-medium text-ink-50">1 · Run the stack</h3>
      <CodeBlock>{`git clone <your-orbit-repo> && cd orbit

# API server (Node 20+, SQLite for local dev)
cd server && npm install
cp .env.example .env        # set JWT_SECRET and API_PORT
npm run db:push && npm run db:seed
npm run dev                 # http://localhost:4000

# Web app
cd ../client && npm install
npm run dev                 # http://localhost:5173`}</CodeBlock>
      <h3 className="mt-6 font-display text-lg font-medium text-ink-50">2 · Create a project</h3>
      <p>
        Sign up at <code className="rounded bg-white/5 px-1.5 py-0.5 text-accent-300">/register</code>. Your first
        project and its API key (<code className="rounded bg-white/5 px-1.5 py-0.5 text-aurora-300">orb_live_…</code>)
        are created automatically — find them under <strong className="text-ink-100">Monitors → API key</strong>.
      </p>
      <h3 className="mt-6 font-display text-lg font-medium text-ink-50">3 · Add a monitor and stream events</h3>
      <p>Monitors probe your endpoints on a schedule; events stream in from your application. Both appear on the dashboard immediately.</p>
    </div>
  );
}

function Monitors() {
  return (
    <div className="max-w-none text-[15px] leading-relaxed text-ink-300">
      <p>
        A monitor is a scheduled probe against one endpoint. Orbit performs a real HTTP request from the API
        server, records status and latency, and opens or resolves incidents automatically.
      </p>
      <h3 className="mt-6 font-display text-lg font-medium text-ink-50">Create a monitor</h3>
      <p className="mt-2">In the dashboard: <strong className="text-ink-100">Monitors → New monitor</strong>. Via the API:</p>
      <CodeBlock>{`curl -X POST http://localhost:4000/api/monitors \\
  -H "Content-Type: application/json" \\
  -H "Cookie: orbit_session=<your-session>" \\
  -d '{
    "name": "Payments webhook",
    "url": "https://api.example.com/webhooks/payments",
    "method": "POST",
    "expectedStatus": 200,
    "intervalSec": 300
  }'`}</CodeBlock>
      <h3 className="mt-6 font-display text-lg font-medium text-ink-50">Intervals & assertions</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5">
        <li><code className="rounded bg-white/5 px-1.5 py-0.5">intervalSec</code> — one of 60, 300, 600, 1800, 3600.</li>
        <li><code className="rounded bg-white/5 px-1.5 py-0.5">expectedStatus</code> — any status in 100–599; a mismatch opens an incident.</li>
        <li>Use <code className="rounded bg-white/5 px-1.5 py-0.5">paused: true</code> to halt probing without deleting history.</li>
      </ul>
    </div>
  );
}

function Ingest() {
  return (
    <div className="max-w-none text-[15px] leading-relaxed text-ink-300">
      <p>
        Stream request events from your service with one authenticated call. Batch up to 100 events per request.
      </p>
      <CodeBlock>{`curl -X POST http://localhost:4000/api/events/v1/ingest \\
  -H "Authorization: Bearer orb_live_YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "events": [
      { "route": "/api/v1/orders", "method": "GET", "status": 200, "latencyMs": 84 },
      { "route": "/api/v1/orders", "method": "POST", "status": 201, "latencyMs": 142 },
      { "route": "/api/v1/search", "method": "GET", "status": 500, "latencyMs": 403 }
    ]
  }'`}</CodeBlock>
      <h3 className="mt-6 font-display text-lg font-medium text-ink-50">Node example</h3>
      <CodeBlock>{`const ORBIT_URL = 'http://localhost:4000/api/events/v1/ingest';
const buffer = [];

export function track(route, method, status, latencyMs) {
  buffer.push({ route, method, status, latencyMs });
  if (buffer.length >= 25) flush();
}

export function flush() {
  if (!buffer.length) return;
  const events = buffer.splice(0);
  fetch(ORBIT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.ORBIT_API_KEY,
    },
    body: JSON.stringify({ events }),
  }).catch(() => {}); // never let telemetry break your app
}`}</CodeBlock>
    </div>
  );
}

function ApiReference() {
  const rows: Array<[string, string, string]> = [
    ['POST', '/api/auth/register', 'Create an account (name, email, password).'],
    ['POST', '/api/auth/login', 'Sign in, sets httpOnly session cookie.'],
    ['GET', '/api/auth/me', 'Current user + subscription.'],
    ['POST', '/api/auth/change-password', 'Rotate password (current + new).'],
    ['GET', '/api/projects', 'List your projects and API keys.'],
    ['POST', '/api/projects/:id/rotate-key', 'Rotate a project API key.'],
    ['GET', '/api/monitors', 'List monitors with recent checks.'],
    ['POST', '/api/monitors', 'Create a monitor (plan limits apply).'],
    ['PATCH', '/api/monitors/:id', 'Update / pause a monitor.'],
    ['DELETE', '/api/monitors/:id', 'Delete a monitor and its history.'],
    ['GET', '/api/monitors/:id/history', '24h checks, incidents, uptime, p50/p95.'],
    ['POST', '/api/events/v1/ingest', 'Ingest a batch of events (API key auth).'],
    ['GET', '/api/events/summary', 'Aggregated traffic for your window (?hours=24|168).'],
    ['GET', '/api/dashboard/overview', 'Dashboard payload: uptime, incidents, monitors.'],
    ['GET', '/api/subscription', 'Current plan + available plans.'],
    ['POST', '/api/subscription/change', 'Change plan (body: { plan }).'],
    ['POST', '/api/contact', 'Contact form — persisted for the team.'],
  ];
  return (
    <div className="max-w-none text-[15px] text-ink-300">
      <p>
        All endpoints are JSON over HTTP under <code className="rounded bg-white/5 px-1.5 py-0.5 text-accent-300">/api</code>.
        Session-authenticated routes accept the <code className="rounded bg-white/5 px-1.5 py-0.5 text-aurora-300">orbit_session</code> httpOnly
        cookie; the ingestion endpoint accepts a Bearer API key. Errors return{' '}
        <code className="rounded bg-white/5 px-1.5 py-0.5">{'{ "error": string, "details"?: [...] }'}</code>.
      </p>
      <div className="mt-5 overflow-x-auto rounded-xl border border-white/[0.08]">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.02] text-left">
              <th className="px-4 py-3 font-medium text-ink-500">Method</th>
              <th className="px-4 py-3 font-medium text-ink-500">Path</th>
              <th className="px-4 py-3 font-medium text-ink-500">Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([method, path, desc]) => (
              <tr key={method + path} className="border-b border-white/[0.04] last:border-0">
                <td className="px-4 py-2.5 font-mono text-xs text-aurora-300">{method}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-200">{path}</td>
                <td className="px-4 py-2.5 text-ink-400">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const CONTENT: Record<string, () => JSX.Element> = {
  quickstart: QuickStart,
  monitors: Monitors,
  ingest: Ingest,
  api: ApiReference,
};

export default function Docs() {
  const { section } = useParams();
  const { user } = useAuth();

  if (section && !CONTENT[section]) return <Navigate to="/docs" replace />;
  const active = section ?? 'quickstart';
  const Body = CONTENT[active];

  return (
    <div className="min-h-screen bg-surface-950">
      <MarketingNav />
      <main className="pt-16">
        <div className="section-pad grid gap-10 py-14 lg:grid-cols-[240px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <h1 className="mb-4 font-display text-xl font-semibold text-ink-50">Help center</h1>
            <nav className="space-y-1" aria-label="Documentation sections">
              {SECTIONS.map(({ id, label, icon: Icon }) => (
                <Link
                  key={id}
                  to={id === 'quickstart' ? '/docs' : `/docs/${id}`}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                    active === id ? 'bg-accent-500/12 text-ink-50' : 'text-ink-400 hover:bg-white/[0.04] hover:text-ink-100'
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              ))}
            </nav>
            <Card className="mt-6 p-4">
              <p className="text-sm text-ink-300">Need a human?</p>
              <p className="mt-1 text-xs text-ink-500">We reply within one business day.</p>
              <LinkButton to="/contact" variant="secondary" size="sm" className="mt-3 w-full">
                Contact support <ArrowRight size={13} />
              </LinkButton>
              {!user && (
                <LinkButton to="/register" size="sm" className="mt-2 w-full">
                  Create free account
                </LinkButton>
              )}
            </Card>
          </aside>

          <Reveal>
            <article className="glass rounded-2xl p-6 sm:p-9">
              <Body />
            </article>
          </Reveal>
        </div>
      </main>
      <Footer />
    </div>
  );
}
