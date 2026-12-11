import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { env } from '../src/env.js';

const prisma = new PrismaClient();

const apiKey = () => `orb_live_${crypto.randomBytes(24).toString('hex')}`;

const ROUTES = [
  { route: '/api/v1/users/me', method: 'GET', weight: 0.28, base: 45 },
  { route: '/api/v1/workspaces', method: 'GET', weight: 0.2, base: 80 },
  { route: '/api/v1/workspaces/:id', method: 'GET', weight: 0.14, base: 60 },
  { route: '/api/v1/reports', method: 'POST', weight: 0.12, base: 220 },
  { route: '/api/v1/search', method: 'GET', weight: 0.1, base: 130 },
  { route: '/api/v1/webhooks', method: 'POST', weight: 0.09, base: 95 },
  { route: '/api/v1/exports', method: 'GET', weight: 0.07, base: 310 },
];

const pickRoute = () => {
  const r = Math.random();
  let acc = 0;
  for (const rt of ROUTES) {
    acc += rt.weight;
    if (r <= acc) return rt;
  }
  return ROUTES[0];
};

async function main() {
  const adminEmail = env.adminEmail;
  const adminPassword = env.adminPassword || crypto.randomBytes(14).toString('base64url');

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Orbit Admin',
        role: 'ADMIN',
        passwordHash: await bcrypt.hash(adminPassword, 12),
        subscription: { create: { plan: 'SCALE', status: 'ACTIVE', currentPeriodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000) } },
      },
    });
    console.log(`\n  Admin account created: ${adminEmail}`);
    console.log(`  Password: ${adminPassword}`);
    if (!env.adminPassword) {
      console.log('  (Random password — set ADMIN_PASSWORD in .env to control it)\n');
    }
  }

  const demoEmail = 'demo@orbit.dev';
  const demoPassword = env.adminPassword ? 'OrbitDemo2024!' : 'OrbitDemo2024!';
  const existingDemo = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (existingDemo) {
    console.log('Demo account already seeded.');
    return;
  }

  const demo = await prisma.user.create({
    data: {
      email: demoEmail,
      name: 'Demo Explorer',
      passwordHash: await bcrypt.hash(demoPassword, 12),
      subscription: { create: { plan: 'PRO', status: 'ACTIVE', currentPeriodEnd: new Date(Date.now() + 21 * 24 * 3600 * 1000) } },
    },
  });

  const project = await prisma.project.create({
    data: { name: 'Acme Production', userId: demo.id, apiKey: apiKey() },
  });

  // Seed 48h of API traffic events for the demo project.
  const now = Date.now();
  const events: Array<{
    route: string; method: string; status: number; latencyMs: number; createdAt: Date; projectId: string;
  }> = [];
  for (let t = now - 48 * 3600 * 1000; t <= now; t += 4 * 60 * 1000) {
    const rt = pickRoute();
    const hour = new Date(t).getUTCHours();
    const traffic = 0.4 + 0.6 * Math.max(0, Math.sin(((hour - 4) / 24) * Math.PI * 2)) * 1.4;
    if (Math.random() > traffic) continue;
    const burst = Math.random() < 0.04 ? 3 : 1;
    for (let i = 0; i < burst; i++) {
      const errored = Math.random() < 0.035;
      const latency = Math.round(rt.base * (0.6 + Math.random() * 0.9) * (errored ? 1.8 : 1));
      events.push({
        route: rt.route,
        method: rt.method,
        status: errored ? (Math.random() < 0.7 ? 500 : 503) : Math.random() < 0.12 ? 201 : 200,
        latencyMs: latency,
        createdAt: new Date(t + i * 30_000),
        projectId: project.id,
      });
    }
  }
  await prisma.event.createMany({ data: events });

  // Monitors with 24h of check history.
  const monitorSpecs = [
    { name: 'Auth service /health', url: 'https://api.acme.dev/health', method: 'GET', expectedStatus: 200, intervalSec: 60, errRate: 0.01, base: 60 },
    { name: 'Payments webhook', url: 'https://api.acme.dev/webhooks/payments', method: 'POST', expectedStatus: 200, intervalSec: 300, errRate: 0.05, base: 180 },
    { name: 'Search cluster', url: 'https://api.acme.dev/search', method: 'GET', expectedStatus: 200, intervalSec: 300, errRate: 0.02, base: 120 },
  ];

  for (const spec of monitorSpecs) {
    const monitor = await prisma.monitor.create({
      data: {
        name: spec.name,
        url: spec.url,
        method: spec.method,
        expectedStatus: spec.expectedStatus,
        intervalSec: spec.intervalSec,
        projectId: project.id,
      },
    });

    const stepMs = 5 * 60 * 1000;
    const checks: Array<{ monitorId: string; statusCode: number; latencyMs: number; ok: boolean; createdAt: Date }> = [];
    for (let t = now - 24 * 3600 * 1000; t <= now; t += stepMs) {
      const failed = Math.random() < spec.errRate;
      checks.push({
        monitorId: monitor.id,
        statusCode: failed ? 503 : 200,
        latencyMs: Math.round(spec.base * (0.7 + Math.random() * 0.7)),
        ok: !failed,
        createdAt: new Date(t),
      });
    }
    await prisma.check.createMany({ data: checks });

    const firstFailure = checks.find((c) => !c.ok);
    if (firstFailure) {
      const laterOk = checks.find((c) => c.createdAt > firstFailure.createdAt && c.ok);
      await prisma.incident.create({
        data: {
          monitorId: monitor.id,
          reason: `Expected status 200, received 503`,
          startedAt: firstFailure.createdAt,
          resolvedAt: laterOk ? laterOk.createdAt : null,
        },
      });
    }
  }

  console.log('\n  Demo account seeded:');
  console.log(`    Email:    ${demoEmail}`);
  console.log(`    Password: ${demoPassword}`);
  console.log(`    Events:   ${events.length}\n`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
