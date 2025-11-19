import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../../db/miniquiz.db');

/**
 * Initialize the SQLite database with required tables
 */
export function setupDatabase(): Database.Database {
  // Ensure db directory exists
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  // Create tables
  db.exec(`
    -- Quiz Questions Table
    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      topic TEXT NOT NULL,
      question TEXT NOT NULL,
      options TEXT NOT NULL, -- JSON array
      correct_answer INTEGER NOT NULL,
      difficulty TEXT NOT NULL, -- easy, medium, hard
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    -- Quiz Sessions Table
    CREATE TABLE IF NOT EXISTS quiz_sessions (
      id TEXT PRIMARY KEY,
      player_address TEXT NOT NULL,
      topic TEXT NOT NULL,
      questions TEXT NOT NULL, -- JSON array of question IDs
      answers TEXT, -- JSON array of user answers
      score INTEGER,
      percentage REAL,
      reward_tier TEXT, -- gold, silver, bronze, none
      reward_amount TEXT, -- in cUSD wei
      streak_multiplier REAL DEFAULT 1.0,
      final_payout TEXT,
      status TEXT DEFAULT 'started', -- started, submitted, paid
      payout_signature TEXT,
      payout_tx_hash TEXT,
      started_at INTEGER DEFAULT (strftime('%s', 'now')),
      submitted_at INTEGER,
      paid_at INTEGER,
      UNIQUE(player_address, id)
    );

    -- Player Profiles Table
    CREATE TABLE IF NOT EXISTS players (
      address TEXT PRIMARY KEY,
      total_quizzes INTEGER DEFAULT 0,
      total_wins INTEGER DEFAULT 0,
      total_earnings TEXT DEFAULT '0', -- in cUSD wei
      current_streak INTEGER DEFAULT 0,
      longest_streak INTEGER DEFAULT 0,
      last_quiz_date TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    -- Leaderboard View
    CREATE VIEW IF NOT EXISTS leaderboard_view AS
    SELECT
      p.address,
      p.total_quizzes,
      p.total_wins,
      p.total_earnings,
      p.current_streak,
      p.longest_streak,
      CAST(p.total_earnings AS REAL) / 1e18 as earnings_cusd,
      CASE
        WHEN p.total_quizzes > 0 THEN
          CAST(p.total_wins AS REAL) / p.total_quizzes * 100
        ELSE 0
      END as win_rate
    FROM players p
    WHERE p.total_quizzes > 0
    ORDER BY CAST(p.total_earnings AS REAL) DESC;

    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic);
    CREATE INDEX IF NOT EXISTS idx_quiz_sessions_player ON quiz_sessions(player_address);
    CREATE INDEX IF NOT EXISTS idx_quiz_sessions_status ON quiz_sessions(status);
    CREATE INDEX IF NOT EXISTS idx_players_earnings ON players(total_earnings);
  `);

  console.log('✅ Database initialized successfully');
  return db;
}

/**
 * Get database instance
 */
export function getDatabase(): Database.Database {
  return new Database(DB_PATH);
}
