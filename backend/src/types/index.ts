export interface Question {
  id: string;
  topic: string;
  question: string;
  options: string[]; // JSON parsed
  correct_answer: number;
  difficulty: string;
  created_at?: number;
}

export interface QuizSession {
  id: string;
  player_address: string;
  topic: string;
  questions: string[]; // JSON parsed array of question IDs
  answers?: number[]; // JSON parsed array of user answers
  score?: number;
  percentage?: number;
  reward_tier?: string;
  reward_amount?: string;
  streak_multiplier?: number;
  final_payout?: string;
  status: 'started' | 'submitted' | 'paid';
  payout_signature?: string;
  payout_tx_hash?: string;
  started_at: number;
  submitted_at?: number;
  paid_at?: number;
}

export interface Player {
  address: string;
  total_quizzes: number;
  total_wins: number;
  total_earnings: string;
  current_streak: number;
  longest_streak: number;
  last_quiz_date?: string;
  created_at: number;
  updated_at: number;
}

export interface LeaderboardEntry {
  address: string;
  total_quizzes: number;
  total_wins: number;
  total_earnings: string;
  earnings_cusd: number;
  current_streak: number;
  longest_streak: number;
  win_rate: number;
}

export interface StartQuizRequest {
  playerAddress: string;
  topic: string;
}

export interface SubmitQuizRequest {
  quizId: string;
  playerAddress: string;
  answers: number[];
}

export interface QuizResult {
  quizId: string;
  score: number;
  percentage: number;
  rewardTier: string;
  baseReward: string;
  streakMultiplier: number;
  finalPayout: string;
  signature: string;
  timestamp: number;
}
