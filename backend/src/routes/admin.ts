import { Router, Request, Response, NextFunction } from 'express';
import { getDatabase } from '../db/setup';
import { v4 as uuidv4 } from 'uuid';
import { Question } from '../types';

const router = Router();

/**
 * Middleware to check API key
 */
function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}

// Apply API key middleware to all admin routes
router.use(requireApiKey);

/**
 * POST /api/admin/questions
 * Add a new question
 */
router.post('/questions', (req: Request, res: Response) => {
  try {
    const { topic, question, options, correct_answer, difficulty } = req.body;

    // Validation
    if (!topic || !question || !options || correct_answer === undefined || !difficulty) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({ error: 'Options must be an array of 4 items' });
    }

    if (correct_answer < 0 || correct_answer > 3) {
      return res.status(400).json({ error: 'correct_answer must be between 0 and 3' });
    }

    const validDifficulties = ['easy', 'medium', 'hard'];
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({ error: 'Invalid difficulty' });
    }

    const db = getDatabase();
    const id = uuidv4();

    db.prepare(
      `INSERT INTO questions (id, topic, question, options, correct_answer, difficulty)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, topic, question, JSON.stringify(options), correct_answer, difficulty);

    res.status(201).json({
      message: 'Question added successfully',
      id,
    });
  } catch (error) {
    console.error('Add question error:', error);
    res.status(500).json({ error: 'Failed to add question' });
  }
});

/**
 * GET /api/admin/questions
 * Get all questions (with correct answers)
 */
router.get('/questions', (req: Request, res: Response) => {
  try {
    const topic = req.query.topic as string | undefined;
    const db = getDatabase();

    let questions: Question[];
    if (topic) {
      questions = db
        .prepare('SELECT * FROM questions WHERE topic = ? ORDER BY created_at DESC')
        .all(topic) as Question[];
    } else {
      questions = db
        .prepare('SELECT * FROM questions ORDER BY created_at DESC')
        .all() as Question[];
    }

    // Parse options
    const parsedQuestions = questions.map((q) => ({
      ...q,
      options: JSON.parse(q.options),
    }));

    res.json({ questions: parsedQuestions });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

/**
 * PUT /api/admin/questions/:id
 * Update a question
 */
router.put('/questions/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { topic, question, options, correct_answer, difficulty } = req.body;

    const db = getDatabase();

    const existing = db.prepare('SELECT * FROM questions WHERE id = ?').get(id);

    if (!existing) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Validation (same as POST)
    if (options && (!Array.isArray(options) || options.length !== 4)) {
      return res.status(400).json({ error: 'Options must be an array of 4 items' });
    }

    if (correct_answer !== undefined && (correct_answer < 0 || correct_answer > 3)) {
      return res.status(400).json({ error: 'correct_answer must be between 0 and 3' });
    }

    db.prepare(
      `UPDATE questions
       SET topic = COALESCE(?, topic),
           question = COALESCE(?, question),
           options = COALESCE(?, options),
           correct_answer = COALESCE(?, correct_answer),
           difficulty = COALESCE(?, difficulty)
       WHERE id = ?`
    ).run(
      topic,
      question,
      options ? JSON.stringify(options) : null,
      correct_answer,
      difficulty,
      id
    );

    res.json({ message: 'Question updated successfully' });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ error: 'Failed to update question' });
  }
});

/**
 * DELETE /api/admin/questions/:id
 * Delete a question
 */
router.delete('/questions/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const result = db.prepare('DELETE FROM questions WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

/**
 * GET /api/admin/stats
 * Get platform statistics
 */
router.get('/stats', (req: Request, res: Response) => {
  try {
    const db = getDatabase();

    const stats = {
      totalPlayers: db.prepare('SELECT COUNT(*) as count FROM players').get() as { count: number },
      totalQuizzes: db.prepare('SELECT COUNT(*) as count FROM quiz_sessions').get() as { count: number },
      totalQuestions: db.prepare('SELECT COUNT(*) as count FROM questions').get() as { count: number },
      totalEarnings: db.prepare('SELECT SUM(CAST(total_earnings AS REAL)) as sum FROM players').get() as { sum: number },
      questionsByTopic: db.prepare('SELECT topic, COUNT(*) as count FROM questions GROUP BY topic').all(),
      quizzesByStatus: db.prepare('SELECT status, COUNT(*) as count FROM quiz_sessions GROUP BY status').all(),
    };

    res.json({ stats });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
