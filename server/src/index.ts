import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import scoresRoutes from './routes/scores.js';
import penaltiesRoutes from './routes/penalties.js';
import leaderboardRoutes from './routes/leaderboard.js';
import scheduleRoutes from './routes/schedule.js';
import scheduleAdminRoutes from './routes/schedule-admin.js';
import rotationsRoutes from './routes/rotations.js';
import rotationsAdminRoutes from './routes/rotations-admin.js';
import summaryScoresRoutes from './routes/summary-scores.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = process.env.CORS_ORIGIN?.split(',') || [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
      ];
      if (!origin || allowed.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', camp: 'Варта Світла' });
});

app.use('/api/auth', authRoutes);
app.use('/api', scoresRoutes);
app.use('/api/penalties', penaltiesRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/schedule/admin', scheduleAdminRoutes);
app.use('/api/rotations', rotationsRoutes);
app.use('/api/rotations/admin', rotationsAdminRoutes);
app.use('/api/summary-scores', summaryScoresRoutes);

app.listen(PORT, () => {
  console.log(`🏕️  Варта Світла API → http://localhost:${PORT}`);
});
