import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (req, res) => {
  const { day } = req.query;
  const where: { day?: number } = {};

  if (day && typeof day === 'string') {
    const d = Number(day);
    if (d >= 1 && d <= 5) where.day = d;
  }

  const items = await prisma.scheduleItem.findMany({
    where,
    orderBy: [{ day: 'asc' }, { order: 'asc' }],
  });

  res.json(items);
});

export default router;
