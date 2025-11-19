import { Router, Request, Response } from 'express';
import { getDatabase } from '../db/setup';
import { LeaderboardEntry } from '../types';

const router = Router();

/**
 * GET /api/leaderboard
 * Get top players by earnings
 */
router.get('/', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const db = getDatabase();

    const entries = db
      .prepare(
        `SELECT * FROM leaderboard_view
         LIMIT ? OFFSET ?`
      )
      .all(limit, offset) as LeaderboardEntry[];

    const total = db
      .prepare('SELECT COUNT(*) as count FROM players WHERE total_quizzes > 0')
      .get() as { count: number };

    res.json({
      leaderboard: entries,
      pagination: {
        limit,
        offset,
        total: total.count,
      },
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

/**
 * GET /api/leaderboard/top/:count
 * Get top N players
 */
router.get('/top/:count', (req: Request, res: Response) => {
  try {
    const count = Math.min(parseInt(req.params.count), 100); // Max 100

    const db = getDatabase();

    const entries = db
      .prepare('SELECT * FROM leaderboard_view LIMIT ?')
      .all(count) as LeaderboardEntry[];

    res.json({ leaderboard: entries });
  } catch (error) {
    console.error('Top leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch top leaderboard' });
  }
});

export default router;
