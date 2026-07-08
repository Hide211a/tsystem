import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireDirector } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, requireDirector, async (req, res) => {
  const { day } = req.query;
  const where: { day?: number } = {};

  if (day && typeof day === 'string') {
    const d = Number(day);
    if (d >= 1 && d <= 5) where.day = d;
  }

  const scores = await prisma.summaryScore.findMany({
    where,
    include: { team: true },
    orderBy: [{ day: 'asc' }, { team: { order: 'asc' } }],
  });

  res.json(scores);
});

router.post('/bulk', authMiddleware, requireDirector, async (req, res) => {
  const { day, evaluatorName, scores } = req.body as {
    day: number;
    evaluatorName: string;
    scores: { teamId: string; points: number }[];
  };

  if (!day || !evaluatorName?.trim() || !Array.isArray(scores)) {
    return res.status(400).json({ error: 'Заповніть день, ПІБ та оцінки' });
  }

  const campDay = Number(day);
  if (campDay < 1 || campDay > 5) {
    return res.status(400).json({ error: 'День табору має бути від 1 до 5' });
  }

  for (const s of scores) {
    const pts = Number(s.points);
    if (isNaN(pts) || pts < 0) {
      return res.status(400).json({ error: 'Сумарні бали не можуть бути відʼємними' });
    }
  }

  const results = await prisma.$transaction(
    scores
      .filter((s) => s.points > 0)
      .map((s) =>
        prisma.summaryScore.upsert({
          where: { teamId_day: { teamId: s.teamId, day: campDay } },
          update: {
            points: s.points,
            evaluatorName: evaluatorName.trim(),
            createdById: req.user!.id,
          },
          create: {
            teamId: s.teamId,
            day: campDay,
            points: s.points,
            evaluatorName: evaluatorName.trim(),
            createdById: req.user!.id,
          },
        })
      )
  );

  res.json({ saved: results.length });
});

export default router;
