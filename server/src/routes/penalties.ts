import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireDirector } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, requireDirector, async (_req, res) => {
  const penalties = await prisma.penalty.findMany({
    include: {
      team: true,
      createdBy: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(penalties);
});

router.post('/', authMiddleware, requireDirector, async (req, res) => {
  const { teamId, points, reason } = req.body;

  if (!teamId || points === undefined) {
    return res.status(400).json({ error: 'Вкажіть команду і бали' });
  }

  const pts = Number(points);
  if (isNaN(pts) || pts >= 0) {
    return res.status(400).json({ error: 'Штраф має бути відємним числом' });
  }

  const penalty = await prisma.penalty.create({
    data: {
      teamId,
      points: pts,
      reason: reason || null,
      createdById: req.user!.id,
    },
    include: { team: true },
  });

  res.json(penalty);
});

router.delete('/:id', authMiddleware, requireDirector, async (req, res) => {
  const id = req.params.id as string;
  await prisma.penalty.delete({ where: { id } });
  res.json({ ok: true });
});

export default router;
