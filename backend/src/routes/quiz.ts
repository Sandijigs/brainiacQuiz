import { Router, Request, Response } from 'express';
import { getDatabase } from '../db/setup';
import { v4 as uuidv4 } from 'uuid';
import {
  calculateRewardTier,
  getBaseReward,
  calculateStreakMultiplier,
  calculateFinalPayout,
  calculatePercentage,
  calculateStreak,
} from '../utils/rewards';
import { signPayoutMessage, isValidAddress, generateQuizId } from '../utils/crypto';
import { Question, QuizSession, Player, StartQuizRequest, SubmitQuizRequest } from '../types';

const router = Router();

/**
 * POST /api/quiz/start
 * Start a new quiz session
 */
router.post('/start', async (req: Request, res: Response) => {
  try {
    const { playerAddress, topic }: StartQuizRequest = req.body;

    // Validation
    if (!playerAddress || !topic) {
      return res.status(400).json({ error: 'playerAddress and topic are required' });
    }

    if (!isValidAddress(playerAddress)) {
      return res.status(400).json({ error: 'Invalid player address' });
    }

    const validTopics = ['blockchain', 'defi', 'celo', 'web3'];
    if (!validTopics.includes(topic)) {
      return res.status(400).json({ error: 'Invalid topic' });
    }

    const db = getDatabase();

    // Get 5 random questions for the topic
    const questions = db
      .prepare(
        `SELECT * FROM questions WHERE topic = ? ORDER BY RANDOM() LIMIT 5`
      )
      .all(topic) as Question[];

    if (questions.length < 5) {
      return res.status(400).json({ error: 'Not enough questions for this topic' });
    }

    // Create quiz session
    const quizId = uuidv4();
    const questionIds = questions.map((q) => q.id);

    const session: Partial<QuizSession> = {
      id: quizId,
      player_address: playerAddress.toLowerCase(),
      topic,
      questions: JSON.stringify(questionIds),
      status: 'started',
      started_at: Math.floor(Date.now() / 1000),
    };

    db.prepare(
      `INSERT INTO quiz_sessions (id, player_address, topic, questions, status, started_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      session.id,
      session.player_address,
      session.topic,
      session.questions,
      session.status,
      session.started_at
    );

    // Return questions without correct answers
    const safeQuestions = questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: JSON.parse(q.options),
      difficulty: q.difficulty,
    }));

    res.json({
      quizId,
      topic,
      questions: safeQuestions,
      startedAt: session.started_at,
    });
  } catch (error) {
    console.error('Start quiz error:', error);
    res.status(500).json({ error: 'Failed to start quiz' });
  }
});

/**
 * POST /api/quiz/submit
 * Submit quiz answers and get results with payout signature
 */
router.post('/submit', async (req: Request, res: Response) => {
  try {
    const { quizId, playerAddress, answers }: SubmitQuizRequest = req.body;

    // Validation
    if (!quizId || !playerAddress || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'quizId, playerAddress, and answers are required' });
    }

    if (!isValidAddress(playerAddress)) {
      return res.status(400).json({ error: 'Invalid player address' });
    }

    if (answers.length !== 5) {
      return res.status(400).json({ error: 'Exactly 5 answers required' });
    }

    const db = getDatabase();

    // Get quiz session
    const session = db
      .prepare('SELECT * FROM quiz_sessions WHERE id = ? AND player_address = ?')
      .get(quizId, playerAddress.toLowerCase()) as QuizSession | undefined;

    if (!session) {
      return res.status(404).json({ error: 'Quiz session not found' });
    }

    if (session.status !== 'started') {
      return res.status(400).json({ error: 'Quiz already submitted' });
    }

    // Anti-cheat: Check time elapsed (optional - can add max time limit)
    const timeElapsed = Math.floor(Date.now() / 1000) - session.started_at;
    if (timeElapsed < 10) {
      return res.status(400).json({ error: 'Quiz completed too quickly' });
    }

    // Get questions and check answers
    const questionIds = JSON.parse(session.questions);
    const questions = db
      .prepare(
        `SELECT * FROM questions WHERE id IN (${questionIds.map(() => '?').join(',')})`
      )
      .all(...questionIds) as Question[];

    // Calculate score
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (answers[index] === q.correct_answer) {
        correctCount++;
      }
    });

    const percentage = calculatePercentage(correctCount, questions.length);
    const rewardTier = calculateRewardTier(percentage);
    const baseReward = getBaseReward(rewardTier);

    // Get or create player profile
    let player = db
      .prepare('SELECT * FROM players WHERE address = ?')
      .get(playerAddress.toLowerCase()) as Player | undefined;

    let currentStreak = 0;
    if (player) {
      currentStreak = calculateStreak(player.last_quiz_date || null);
      if (player.last_quiz_date) {
        const lastDate = new Date(player.last_quiz_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        lastDate.setHours(0, 0, 0, 0);

        if (lastDate.getTime() === today.getTime()) {
          // Already played today, no additional streak
          currentStreak = player.current_streak;
        } else if (lastDate.getTime() === today.getTime() - 86400000) {
          // Played yesterday, continue streak
          currentStreak = player.current_streak + 1;
        } else {
          // Streak broken
          currentStreak = 0;
        }
      }
    } else {
      // New player
      db.prepare(
        `INSERT INTO players (address, created_at, updated_at)
         VALUES (?, ?, ?)`
      ).run(playerAddress.toLowerCase(), Math.floor(Date.now() / 1000), Math.floor(Date.now() / 1000));
    }

    const streakMultiplier = calculateStreakMultiplier(currentStreak);
    const finalPayout = calculateFinalPayout(baseReward, streakMultiplier);

    // Generate payout signature
    const timestamp = Math.floor(Date.now() / 1000);
    const quizIdHash = generateQuizId(playerAddress.toLowerCase(), session.started_at);
    const signature = await signPayoutMessage(
      playerAddress,
      finalPayout,
      quizIdHash,
      timestamp
    );

    // Update quiz session
    db.prepare(
      `UPDATE quiz_sessions
       SET answers = ?, score = ?, percentage = ?, reward_tier = ?,
           reward_amount = ?, streak_multiplier = ?, final_payout = ?,
           status = ?, payout_signature = ?, submitted_at = ?
       WHERE id = ?`
    ).run(
      JSON.stringify(answers),
      correctCount,
      percentage,
      rewardTier,
      baseReward,
      streakMultiplier,
      finalPayout,
      'submitted',
      signature,
      timestamp,
      quizId
    );

    // Update player stats
    const isWin = rewardTier !== 'none';
    const todayDate = new Date().toISOString().split('T')[0];

    if (player) {
      const newTotalWins = player.total_wins + (isWin ? 1 : 0);
      const newTotalEarnings = (BigInt(player.total_earnings) + BigInt(finalPayout)).toString();
      const longestStreak = Math.max(player.longest_streak, currentStreak);

      db.prepare(
        `UPDATE players
         SET total_quizzes = total_quizzes + 1,
             total_wins = ?,
             total_earnings = ?,
             current_streak = ?,
             longest_streak = ?,
             last_quiz_date = ?,
             updated_at = ?
         WHERE address = ?`
      ).run(
        newTotalWins,
        newTotalEarnings,
        currentStreak,
        longestStreak,
        todayDate,
        Math.floor(Date.now() / 1000),
        playerAddress.toLowerCase()
      );
    }

    res.json({
      quizId,
      score: correctCount,
      totalQuestions: questions.length,
      percentage,
      rewardTier,
      baseReward,
      streakMultiplier,
      currentStreak,
      finalPayout,
      signature,
      timestamp,
      quizIdHash,
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
});

/**
 * GET /api/quiz/topics
 * Get available quiz topics
 */
router.get('/topics', (_req: Request, res: Response) => {
  const topics = [
    {
      id: 'blockchain',
      name: 'Blockchain Basics',
      description: 'Learn about blockchain technology fundamentals',
      icon: '🔗',
    },
    {
      id: 'defi',
      name: 'DeFi',
      description: 'Decentralized Finance concepts and protocols',
      icon: '💰',
    },
    {
      id: 'celo',
      name: 'Celo Platform',
      description: 'Celo blockchain and ecosystem',
      icon: '🌱',
    },
    {
      id: 'web3',
      name: 'Web3',
      description: 'Decentralized web and applications',
      icon: '🌐',
    },
  ];

  res.json({ topics });
});

/**
 * GET /api/quiz/:id
 * Get quiz session details
 */
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const session = db
      .prepare('SELECT * FROM quiz_sessions WHERE id = ?')
      .get(id) as QuizSession | undefined;

    if (!session) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Don't expose internal details
    const safeSession = {
      id: session.id,
      topic: session.topic,
      status: session.status,
      score: session.score,
      percentage: session.percentage,
      rewardTier: session.reward_tier,
      finalPayout: session.final_payout,
      startedAt: session.started_at,
      submittedAt: session.submitted_at,
    };

    res.json(safeSession);
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({ error: 'Failed to get quiz' });
  }
});

export default router;
