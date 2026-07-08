import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireDirector } from '../middleware/auth.js';

const router = Router();

router.put('/:day', authMiddleware, requireDirector, async (req, res) => {
  const day = Number(req.params.day);
  if (day < 1 || day > 5) {
    return res.status(400).json({ error: 'День має бути від 1 до 5' });
  }

  const { items } = req.body as {
    items: { time: string; title: string; description?: string; order: number }[];
  };

  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'Некоректні дані' });
  }

  await prisma.$transaction([
    prisma.scheduleItem.deleteMany({ where: { day } }),
    prisma.scheduleItem.createMany({
      data: items.map((item, idx) => ({
        day,
        time: item.time,
        title: item.title,
        description: item.description || null,
        order: item.order ?? idx,
      })),
    }),
  ]);

  const saved = await prisma.scheduleItem.findMany({
    where: { day },
    orderBy: { order: 'asc' },
  });

  res.json(saved);
});

export default router;
