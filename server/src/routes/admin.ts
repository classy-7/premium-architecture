import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate, HttpError } from '../middleware/errorHandler.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/stats', async (_req, res, next) => {
  try {
    const since30d = new Date(Date.now() - 30 * 24 * 3600 * 1000);
    const [users, proUsers, scaleUsers, projects, events30d, messages, recentUsers] = await Promise.all([
      prisma.user.count(),
      prisma.subscription.count({ where: { plan: 'PRO' } }),
      prisma.subscription.count({ where: { plan: 'SCALE' } }),
      prisma.project.count(),
      prisma.event.count({ where: { createdAt: { gte: since30d } } }),
      prisma.contactMessage.count(),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true, email: true, name: true, role: true, createdAt: true,
          subscription: { select: { plan: true, status: true } },
          _count: { select: { projects: true } },
        },
      }),
    ]);

    const mrr = proUsers * 49 + scaleUsers * 199;
    res.json({
      users,
      proUsers,
      scaleUsers,
      projects,
      events30d,
      messages,
      mrr,
      recentUsers,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const plan = typeof req.query.plan === 'string' ? req.query.plan : '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = 10;

    const where = q
      ? { OR: [{ email: { contains: q } }, { name: { contains: q } }] }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
        select: {
          id: true, email: true, name: true, role: true, createdAt: true,
          subscription: { select: { plan: true, status: true } },
          _count: { select: { projects: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const filtered = plan ? users.filter((u) => u.subscription?.plan === plan) : users;
    res.json({ users: filtered, total: plan ? filtered.length : total, page, perPage });
  } catch (err) {
    next(err);
  }
});

const roleSchema = z.object({ role: z.enum(['USER', 'ADMIN']) });

router.patch('/users/:id/role', validate(roleSchema), async (req, res, next) => {
  try {
    if (req.params.id === req.user!.id) throw new HttpError(400, 'You cannot change your own role');
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role: req.body.role },
      select: { id: true, email: true, role: true },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

const planSchema = z.object({ plan: z.enum(['FREE', 'PRO', 'SCALE']) });

router.patch('/users/:id/plan', validate(planSchema), async (req, res, next) => {
  try {
    const { plan } = req.body as { plan: 'FREE' | 'PRO' | 'SCALE' };
    const sub = await prisma.subscription.upsert({
      where: { userId: req.params.id },
      update: { plan, status: 'ACTIVE', cancelAtPeriodEnd: false },
      create: {
        userId: req.params.id,
        plan,
        status: 'ACTIVE',
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      },
    });
    res.json({ subscription: sub });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user!.id) throw new HttpError(400, 'You cannot delete your own account here');
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/messages', async (_req, res, next) => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

export default router;
