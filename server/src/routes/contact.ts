import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/errorHandler.js';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(120),
  message: z.string().trim().min(20, 'Message must be at least 20 characters').max(4000),
});

router.post('/contact', authLimiter, validate(contactSchema), async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body as z.infer<typeof contactSchema>;
    await prisma.contactMessage.create({ data: { name, email, subject, message } });
    res.status(201).json({ ok: true, message: 'Message received — the team will reply within one business day.' });
  } catch (err) {
    next(err);
  }
});

export default router;
