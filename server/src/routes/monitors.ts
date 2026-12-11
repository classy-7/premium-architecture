import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, HttpError } from '../middleware/errorHandler.js';
import { PLANS, PLAN_IDS } from '../lib/plans.js';

const router = Router();

router.use(requireAuth);

const planLimits = (plan: string) =>
  PLANS[(PLAN_IDS.includes(plan as never) ? plan : 'FREE') as keyof typeof PLANS];

const monitorSchema = z.object({
  name: z.string().trim().min(2).max(80),
  url: z.string().trim().url('Enter a valid URL (including https://)').max(500),
  method: z.enum(['GET', 'HEAD', 'POST', 'OPTIONS']).default('GET'),
  expectedStatus: z.coerce.number().int().min(100).max(599).default(200),
  intervalSec: z.coerce
    .number()
    .int()
    .refine((v) => [60, 300, 600, 1800, 3600].includes(v), {
      message: 'Interval must be 60, 300, 600, 1800 or 3600 seconds',
    })
    .default(300),
});

const ownMonitor = async (monitorId: string, userId: string) => {
  const monitor = await prisma.monitor.findFirst({
    where: { id: monitorId, project: { userId } },
  });
  if (!monitor) throw new HttpError(404, 'Monitor not found');
  return monitor;
};

router.get('/', async (req, res, next) => {
  try {
    const monitors = await prisma.monitor.findMany({
      where: { project: { userId: req.user!.id } },
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { id: true, name: true } },
        checks: { orderBy: { createdAt: 'desc' }, take: 40 },
        incidents: { orderBy: { startedAt: 'desc' }, take: 5 },
      },
    });
    res.json({ monitors });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(monitorSchema), async (req, res, next) => {
  try {
    const data = req.body as z.infer<typeof monitorSchema>;
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user!.id } });
    const plan = planLimits(sub?.plan ?? 'FREE');
    const count = await prisma.monitor.count({ where: { project: { userId: req.user!.id } } });
    if (count >= plan.monitors) {
      throw new HttpError(402, `The ${plan.name} plan allows ${plan.monitors} monitors. Upgrade for more.`);
    }
    const project = await prisma.project.findFirst({ where: { userId: req.user!.id } });
    if (!project) throw new HttpError(400, 'Create a project first');
    const monitor = await prisma.monitor.create({
      data: { ...data, projectId: project.id },
      include: { project: { select: { id: true, name: true } } },
    });
    res.status(201).json({ monitor });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const monitor = await ownMonitor(req.params.id, req.user!.id);
    const patchSchema = monitorSchema.partial().extend({ paused: z.boolean().optional() });
    const data = patchSchema.parse(req.body);
    const updated = await prisma.monitor.update({
      where: { id: monitor.id },
      data,
      include: { project: { select: { id: true, name: true } } },
    });
    res.json({ monitor: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const monitor = await ownMonitor(req.params.id, req.user!.id);
    await prisma.monitor.delete({ where: { id: monitor.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/history', async (req, res, next) => {
  try {
    const monitor = await ownMonitor(req.params.id, req.user!.id);
    const since = new Date(Date.now() - 24 * 3600 * 1000);
    const checks = await prisma.check.findMany({
      where: { monitorId: monitor.id, createdAt: { gte: since } },
      orderBy: { createdAt: 'asc' },
    });
    const incidents = await prisma.incident.findMany({
      where: { monitorId: monitor.id },
      orderBy: { startedAt: 'desc' },
      take: 20,
    });
    const okCount = checks.filter((c) => c.ok).length;
    const uptime = checks.length ? (okCount / checks.length) * 100 : 100;
    const latencies = checks.map((c) => c.latencyMs).sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)] ?? 0;
    const p95 = latencies[Math.floor(latencies.length * 0.95)] ?? 0;
    res.json({ checks, incidents, uptime, p50, p95 });
  } catch (err) {
    next(err);
  }
});

export default router;
