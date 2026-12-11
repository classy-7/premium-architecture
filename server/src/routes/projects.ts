import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, HttpError } from '../middleware/errorHandler.js';
import { PLANS, PLAN_IDS } from '../lib/plans.js';
import { generateApiKey } from '../lib/keys.js';

const router = Router();

router.use(requireAuth);

const planLimits = (plan: string) =>
  PLANS[(PLAN_IDS.includes(plan as never) ? plan : 'FREE') as keyof typeof PLANS];

const projectSchema = z.object({ name: z.string().trim().min(2).max(60) });

router.get('/', async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { monitors: true, events: true } } },
    });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(projectSchema), async (req, res, next) => {
  try {
    const { name } = req.body as { name: string };
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user!.id } });
    const plan = planLimits(sub?.plan ?? 'FREE');
    const count = await prisma.project.count({ where: { userId: req.user!.id } });
    const maxProjects = plan.id === 'FREE' ? 1 : plan.id === 'PRO' ? 5 : 25;
    if (count >= maxProjects) {
      throw new HttpError(
        402,
        `The ${plan.name} plan allows ${maxProjects} project${maxProjects > 1 ? 's' : ''}. Upgrade to add more.`
      );
    }
    const project = await prisma.project.create({
      data: { name, userId: req.user!.id, apiKey: generateApiKey() },
    });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/rotate-key', async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (!project) throw new HttpError(404, 'Project not found');
    const updated = await prisma.project.update({
      where: { id: project.id },
      data: { apiKey: generateApiKey() },
    });
    res.json({ project: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
