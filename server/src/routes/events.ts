import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/errorHandler.js';
import { timingSafeEqual } from '../lib/keys.js';

const router = Router();

const eventBatchSchema = z.object({
  events: z
    .array(
      z.object({
        route: z.string().trim().min(1).max(300),
        method: z.string().trim().toUpperCase().min(1).max(10),
        status: z.coerce.number().int().min(100).max(599),
        latencyMs: z.coerce.number().int().min(0).max(600_000),
        at: z.coerce.date().optional(),
      })
    )
    .min(1)
    .max(100),
});

// Public ingestion endpoint, authenticated with the project API key.
router.post('/v1/ingest', async (req, res, next) => {
  try {
    const auth = req.headers.authorization ?? '';
    if (!auth.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing API key. Send: Authorization: Bearer orb_live_...' });
      return;
    }
    const key = auth.slice(7).trim();
    const project = await prisma.project.findUnique({ where: { apiKey: key } });
    if (!project || !timingSafeEqual(key, project.apiKey)) {
      res.status(401).json({ error: 'Invalid API key' });
      return;
    }
    const { events } = eventBatchSchema.parse(req.body);
    await prisma.event.createMany({
      data: events.map((e) => ({
        route: e.route,
        method: e.method,
        status: e.status,
        latencyMs: e.latencyMs,
        createdAt: e.at ?? new Date(),
        projectId: project.id,
      })),
    });
    res.status(202).json({ accepted: events.length });
  } catch (err) {
    next(err);
  }
});

// Dashboard event analytics for the authenticated user's projects.
router.get('/summary', requireAuth, async (req, res, next) => {
  try {
    const hours = Number(req.query.hours) === 168 ? 168 : 24;
    const since = new Date(Date.now() - hours * 3600 * 1000);
    const projects = await prisma.project.findMany({ where: { userId: req.user!.id }, select: { id: true } });
    const projectIds = projects.map((p) => p.id);

    const events = await prisma.event.findMany({
      where: { projectId: { in: projectIds }, createdAt: { gte: since } },
      orderBy: { createdAt: 'asc' },
    });

    const bucketMs = hours <= 24 ? 3600_000 : 6 * 3600_000;
    const buckets = new Map<number, { t: number; count: number; errors: number; latency: number }>();
    for (let t = since.getTime(); t <= Date.now(); t += bucketMs) {
      buckets.set(Math.floor(t / bucketMs), { t, count: 0, errors: 0, latency: 0 });
    }
    for (const e of events) {
      const b = buckets.get(Math.floor(e.createdAt.getTime() / bucketMs));
      if (!b) continue;
      b.count += 1;
      if (e.status >= 400) b.errors += 1;
      b.latency += e.latencyMs;
    }
    const series = [...buckets.values()].map((b) => ({
      time: new Date(b.t).toISOString(),
      count: b.count,
      errors: b.errors,
      avgLatency: b.count ? Math.round(b.latency / b.count) : 0,
    }));

    const byRoute = new Map<string, { route: string; count: number; errors: number; latency: number }>();
    const byStatus = new Map<string, number>();
    for (const e of events) {
      const r = byRoute.get(e.route) ?? { route: e.route, count: 0, errors: 0, latency: 0 };
      r.count += 1;
      if (e.status >= 400) r.errors += 1;
      r.latency += e.latencyMs;
      byRoute.set(e.route, r);
      const key = `${Math.floor(e.status / 100)}xx`;
      byStatus.set(key, (byStatus.get(key) ?? 0) + 1);
    }
    const routes = [...byRoute.values()]
      .map((r) => ({ ...r, avgLatency: r.count ? Math.round(r.latency / r.count) : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const latencies = events.map((e) => e.latencyMs).sort((a, b) => a - b);
    const pick = (q: number) => latencies[Math.floor(latencies.length * q)] ?? 0;

    res.json({
      window: hours,
      total: events.length,
      errors: events.filter((e) => e.status >= 400).length,
      p50: pick(0.5),
      p95: pick(0.95),
      p99: pick(0.99),
      series,
      routes,
      statusBreakdown: [...byStatus.entries()].map(([label, count]) => ({ label, count })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
