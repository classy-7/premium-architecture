import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/overview', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const since24h = new Date(Date.now() - 24 * 3600 * 1000);
    const since7d = new Date(Date.now() - 7 * 24 * 3600 * 1000);

    const [projectCount, monitors, openIncidents, events24h] = await Promise.all([
      prisma.project.count({ where: { userId } }),
      prisma.monitor.findMany({
        where: { project: { userId } },
        include: { checks: { where: { createdAt: { gte: since24h } }, orderBy: { createdAt: 'asc' } } },
      }),
      prisma.incident.findMany({
        where: { monitor: { project: { userId } }, resolvedAt: null },
        include: { monitor: { select: { name: true, url: true } } },
        orderBy: { startedAt: 'desc' },
      }),
      prisma.event.count({ where: { project: { userId }, createdAt: { gte: since24h } } }),
    ]);

    const allChecks = monitors.flatMap((m) => m.checks);
    const okChecks = allChecks.filter((c) => c.ok);
    const uptime = allChecks.length ? (okChecks.length / allChecks.length) * 100 : 100;
    const latencies = allChecks.map((c) => c.latencyMs).sort((a, b) => a - b);
    const p95 = latencies[Math.floor(latencies.length * 0.95)] ?? 0;

    const monitorSummaries = monitors.map((m) => {
      const ok = m.checks.filter((c) => c.ok).length;
      return {
        id: m.id,
        name: m.name,
        url: m.url,
        method: m.method,
        paused: m.paused,
        uptime24h: m.checks.length ? (ok / m.checks.length) * 100 : null,
        latencyMs: m.checks.length ? Math.round(m.checks.reduce((s, c) => s + c.latencyMs, 0) / m.checks.length) : null,
        lastCheckAt: m.checks.at(-1)?.createdAt ?? null,
        lastStatus: m.checks.at(-1)?.statusCode ?? null,
        spark: m.checks.slice(-30).map((c) => ({ t: c.createdAt.toISOString(), ok: c.ok, ms: c.latencyMs })),
      };
    });

    const uptimeSeries = monitors.length ? buildUptimeSeries(monitors, since7d) : [];

    const plan = await prisma.subscription.findUnique({ where: { userId }, select: { plan: true, status: true, currentPeriodEnd: true } });

    res.json({
      projectCount,
      monitorCount: monitors.length,
      openIncidents,
      events24h,
      uptime24h: Number(uptime.toFixed(2)),
      p95Ms: p95,
      monitors: monitorSummaries,
      uptimeSeries,
      plan,
    });
  } catch (err) {
    next(err);
  }
});

function buildUptimeSeries(
  monitors: Array<{ checks: Array<{ ok: boolean; createdAt: Date }> }>,
  since: Date
) {
  const dayMs = 24 * 3600 * 1000;
  const series: Array<{ day: string; uptime: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const start = new Date(Date.now() - i * dayMs);
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(start.getTime() + dayMs);
    if (start < since) continue;
    const checks = monitors
      .flatMap((m) => m.checks)
      .filter((c) => c.createdAt >= start && c.createdAt < end);
    const ok = checks.filter((c) => c.ok).length;
    series.push({
      day: start.toISOString().slice(0, 10),
      uptime: checks.length ? Number(((ok / checks.length) * 100).toFixed(2)) : 100,
    });
  }
  return series;
}

export default router;
