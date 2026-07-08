import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const ROTATION_SLOTS = 6;

const router = Router();

router.get('/', authMiddleware, async (req, res) => {
  const { day } = req.query;
  const where: { day?: number } = {};

  if (day && typeof day === 'string') {
    const d = Number(day);
    if (d >= 1 && d <= 5) where.day = d;
  }

  const rotations = await prisma.dayRotation.findMany({
    where,
    include: {
      competition: true,
      teams: { include: { team: true }, orderBy: { team: { order: 'asc' } } },
    },
    orderBy: [{ day: 'asc' }, { slot: 'asc' }],
  });

  res.json(rotations);
});

export { ROTATION_SLOTS };
export default router;
