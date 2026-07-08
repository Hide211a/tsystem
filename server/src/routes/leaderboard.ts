import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (_req, res) => {
  const teams = await prisma.team.findMany({ orderBy: { order: 'asc' } });
  const competitions = await prisma.competition.findMany({ orderBy: { order: 'asc' } });
  const scores = await prisma.score.findMany();
  const summaryScores = await prisma.summaryScore.findMany();
  const penalties = await prisma.penalty.findMany();

  const leaderboard = teams.map((team) => {
    const teamScores: Record<string, number | null> = {};
    let competitionTotal = 0;

    for (const comp of competitions) {
      const compScores = scores.filter(
        (s) => s.teamId === team.id && s.competitionId === comp.id
      );
      const total = compScores.reduce((sum, s) => sum + s.points, 0);
      teamScores[comp.id] = compScores.length > 0 ? total : null;
      competitionTotal += total;
    }

    const summaryTotal = summaryScores
      .filter((s) => s.teamId === team.id)
      .reduce((sum, s) => sum + s.points, 0);

    const penaltyTotal = penalties
      .filter((p) => p.teamId === team.id)
      .reduce((sum, p) => sum + p.points, 0);

    return {
      team,
      scores: teamScores,
      competitionTotal,
      summaryTotal,
      penaltyTotal,
      total: competitionTotal + summaryTotal + penaltyTotal,
    };
  });

  leaderboard.sort((a, b) => b.total - a.total);

  res.json({ teams, competitions, leaderboard });
});

export default router;
