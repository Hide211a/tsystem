import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/teams', authMiddleware, async (_req, res) => {
  const teams = await prisma.team.findMany({ orderBy: { order: 'asc' } });
  res.json(teams);
});

router.get('/competitions', authMiddleware, async (_req, res) => {
  const competitions = await prisma.competition.findMany({ orderBy: { order: 'asc' } });
  res.json(competitions);
});

router.get('/scores', authMiddleware, async (req, res) => {
  const { competitionId, day } = req.query;

  const where: { competitionId?: string; day?: number } = {};

  if (competitionId && typeof competitionId === 'string') {
    where.competitionId = competitionId;
  }

  if (day && typeof day === 'string') {
    const d = Number(day);
    if (d >= 1 && d <= 5) where.day = d;
  }

  if (req.user?.role === 'MENTOR' && req.user.competitionId) {
    where.competitionId = req.user.competitionId;
  }

  const scores = await prisma.score.findMany({
    where,
    include: {
      team: true,
      competition: true,
      createdBy: { select: { name: true } },
    },
    orderBy: [{ day: 'asc' }, { competition: { order: 'asc' } }, { team: { order: 'asc' } }],
  });

  res.json(scores);
});

router.post('/scores/bulk', authMiddleware, async (req, res) => {
  const { competitionId, day, evaluatorName, scores } = req.body as {
    competitionId: string;
    day: number;
    evaluatorName: string;
    scores: { teamId: string; points: number }[];
  };

  if (!competitionId || !day || !evaluatorName?.trim() || !Array.isArray(scores)) {
    return res.status(400).json({ error: 'Заповніть конкурс, день, ПІБ та оцінки' });
  }

  const campDay = Number(day);
  if (campDay < 1 || campDay > 5) {
    return res.status(400).json({ error: 'День табору має бути від 1 до 5' });
  }

  if (req.user?.role === 'MENTOR' && req.user.competitionId !== competitionId) {
    return res.status(403).json({ error: 'Ви можете оцінювати лише свій конкурс' });
  }

  for (const s of scores) {
    const pts = Number(s.points);
    if (isNaN(pts) || pts < 1 || pts > 5) {
      return res.status(400).json({ error: 'Бали конкурсу мають бути від 1 до 5' });
    }
  }

  const results = await prisma.$transaction(
    scores.map((s) =>
      prisma.score.upsert({
        where: {
          teamId_competitionId_day: {
            teamId: s.teamId,
            competitionId,
            day: campDay,
          },
        },
        update: {
          points: s.points,
          evaluatorName: evaluatorName.trim(),
          createdById: req.user!.id,
        },
        create: {
          teamId: s.teamId,
          competitionId,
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
