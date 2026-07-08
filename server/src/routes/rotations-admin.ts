import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireDirector } from '../middleware/auth.js';
import { ROTATION_SLOTS } from './rotations.js';

const router = Router();

router.put('/:day', authMiddleware, requireDirector, async (req, res) => {
  const day = Number(req.params.day);
  if (day < 1 || day > 5) {
    return res.status(400).json({ error: 'День має бути від 1 до 5' });
  }

  const { items } = req.body as {
    items: { slot: number; competitionId: string; teamIds: string[] }[];
  };

  if (!Array.isArray(items) || items.length !== ROTATION_SLOTS) {
    return res.status(400).json({ error: `Потрібно рівно ${ROTATION_SLOTS} ротацій` });
  }

  for (const item of items) {
    if (!item.competitionId) {
      return res.status(400).json({ error: `Оберіть конкурс для ротації ${item.slot}` });
    }
    if (!Array.isArray(item.teamIds)) {
      return res.status(400).json({ error: 'Некоректний список команд' });
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.dayRotation.deleteMany({ where: { day } });

    for (const item of items) {
      const rotation = await tx.dayRotation.create({
        data: {
          day,
          slot: item.slot,
          competitionId: item.competitionId,
        },
      });

      if (item.teamIds.length > 0) {
        await tx.rotationTeam.createMany({
          data: item.teamIds.map((teamId) => ({
            rotationId: rotation.id,
            teamId,
          })),
        });
      }
    }
  });

  const saved = await prisma.dayRotation.findMany({
    where: { day },
    include: {
      competition: true,
      teams: { include: { team: true }, orderBy: { team: { order: 'asc' } } },
    },
    orderBy: { slot: 'asc' },
  });

  res.json(saved);
});

export default router;
