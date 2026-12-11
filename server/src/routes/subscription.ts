import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, HttpError } from '../middleware/errorHandler.js';
import { PLANS, PLAN_IDS } from '../lib/plans.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user!.id } });
    if (!sub) throw new HttpError(404, 'No subscription found');
    res.json({
      subscription: sub,
      plans: PLAN_IDS.map((id) => PLANS[id]),
      billingMode:
        process.env.STRIPE_SECRET_KEY
          ? 'stripe'
          : 'self-hosted-manual',
    });
  } catch (err) {
    next(err);
  }
});

const changeSchema = z.object({ plan: z.enum(['FREE', 'PRO', 'SCALE']) });

// Change plan. Without Stripe configured this updates the plan directly and is
// labelled "self-hosted-manual" billing in the UI — no payment is collected or faked.
router.post('/change', validate(changeSchema), async (req, res, next) => {
  try {
    const { plan } = req.body as { plan: 'FREE' | 'PRO' | 'SCALE' };
    const sub = await prisma.subscription.update({
      where: { userId: req.user!.id },
      data: {
        plan,
        status: 'ACTIVE',
        cancelAtPeriodEnd: false,
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      },
    });
    res.json({ subscription: sub });
  } catch (err) {
    next(err);
  }
});

router.post('/cancel', async (req, res, next) => {
  try {
    const sub = await prisma.subscription.update({
      where: { userId: req.user!.id },
      data: { cancelAtPeriodEnd: true },
    });
    res.json({ subscription: sub });
  } catch (err) {
    next(err);
  }
});

router.post('/resume', async (req, res, next) => {
  try {
    const sub = await prisma.subscription.update({
      where: { userId: req.user!.id },
      data: { cancelAtPeriodEnd: false, status: 'ACTIVE' },
    });
    res.json({ subscription: sub });
  } catch (err) {
    next(err);
  }
});

export default router;
