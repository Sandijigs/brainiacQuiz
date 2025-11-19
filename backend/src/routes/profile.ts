import { Router, Request, Response } from 'express';
import { getDatabase } from '../db/setup';
import { isValidAddress } from '../utils/crypto';
import { Player, QuizSession } from '../types';

const router = Router();

/**
 * GET /api/profile/:address
 * Get player profile and stats
 */
router.get('/:address', (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    if (!isValidAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    const db = getDatabase();

    const player = db
      .prepare('SELECT * FROM players WHERE address = ?')
      .get(address.toLowerCase()) as Player | undefined;

    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    // Get recent quiz history
    const recentQuizzes = db
      .prepare(
        `SELECT id, topic, score, percentage, reward_tier, final_payout, status, submitted_at
         FROM quiz_sessions
         WHERE player_address = ? AND status = 'submitted'
         ORDER BY submitted_at DESC
         LIMIT 10`
      )
      .all(address.toLowerCase()) as QuizSession[];

    res.json({
      address: player.address,
      stats: {
        totalQuizzes: player.total_quizzes,
        totalWins: player.total_wins,
        totalEarnings: player.total_earnings,
        currentStreak: player.current_streak,
        longestStreak: player.longest_streak,
        winRate:
          player.total_quizzes > 0
            ? ((player.total_wins / player.total_quizzes) * 100).toFixed(2)
            : 0,
      },
      recentQuizzes,
      lastQuizDate: player.last_quiz_date,
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * GET /api/profile/:address/history
 * Get full quiz history for a player
 */
router.get('/:address/history', (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    if (!isValidAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    const db = getDatabase();

    const quizzes = db
      .prepare(
        `SELECT id, topic, score, percentage, reward_tier, final_payout, status, started_at, submitted_at
         FROM quiz_sessions
         WHERE player_address = ?
         ORDER BY started_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(address.toLowerCase(), limit, offset) as QuizSession[];

    const total = db
      .prepare('SELECT COUNT(*) as count FROM quiz_sessions WHERE player_address = ?')
      .get(address.toLowerCase()) as { count: number };

    res.json({
      quizzes,
      pagination: {
        limit,
        offset,
        total: total.count,
      },
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;
