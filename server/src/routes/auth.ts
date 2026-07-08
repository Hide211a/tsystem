import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Введіть логін і пароль' });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Невірний логін або пароль' });
  }

  const token = signToken({
    id: user.id,
    username: user.username,
    role: user.role,
    competitionId: user.competitionId,
  });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      competitionId: user.competitionId,
    },
  });
});

router.get('/me', async (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Не авторизовано' });
  }

  try {
    const jwt = await import('jsonwebtoken');
    const token = header.slice(7);
    const payload = jwt.default.verify(token, process.env.JWT_SECRET || 'dev-secret') as { id: string };

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, username: true, name: true, role: true, competitionId: true },
    });

    if (!user) return res.status(401).json({ error: 'Користувач не знайдений' });
    res.json({ user });
  } catch {
    return res.status(401).json({ error: 'Недійсний токен' });
  }
});

export default router;
