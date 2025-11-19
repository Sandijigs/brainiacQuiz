import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Trophy, Home, RefreshCw, TrendingUp } from 'lucide-react';
import RewardBadge from '../components/RewardBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCUSD } from '../lib/utils';

interface QuizResult {
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  rewardTier: string;
  baseReward: string;
  streakMultiplier: number;
  currentStreak: number;
  finalPayout: string;
  signature: string;
  timestamp: number;
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const location = useLocation();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const resultData = location.state?.result;
    if (resultData) {
      setResult(resultData);
      setLoading(false);
    } else {
      // Redirect if no result data
      navigate('/');
    }
  }, [location, quizId]);

  if (loading || !result) {
    return (
      <div className="container-safe py-12">
        <LoadingSpinner size="lg" text="Loading results..." />
      </div>
    );
  }

  const isPassed = result.percentage >= 60;
  const hasReward = result.rewardTier !== 'none';

  return (
    <div className="container-safe py-6 space-y-6 min-h-full flex flex-col">
      {/* Hero Section */}
      <div className="text-center space-y-4 animate-bounce-in">
        <div className="w-24 h-24 mx-auto bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center shadow-lg">
          <Trophy className="w-12 h-12 text-white" />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isPassed ? 'Congratulations!' : 'Good Try!'}
          </h1>
          <p className="text-gray-600">
            {isPassed
              ? 'You passed the quiz!'
              : 'Keep practicing to improve your score'}
          </p>
        </div>
      </div>

      {/* Score Card */}
      <div className="card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200 text-center space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-2">Your Score</p>
          <div className="text-6xl font-bold text-primary-600">
            {result.percentage}%
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {result.score} out of {result.totalQuestions} correct
          </p>
        </div>

        <div className="flex items-center justify-center">
          <RewardBadge tier={result.rewardTier} size="lg" />
        </div>
      </div>

      {/* Reward Breakdown */}
      {hasReward && (
        <div className="card space-y-4">
          <h3 className="font-bold text-lg text-gray-900">Reward Breakdown</h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Base Reward</span>
              <span className="font-semibold text-gray-900">
                {formatCUSD(result.baseReward)} cUSD
              </span>
            </div>

            {result.currentStreak > 0 && (
              <>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <span className="text-sm text-gray-600 flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4" />
                    <span>Streak Multiplier</span>
                  </span>
                  <span className="font-semibold text-orange-600">
                    {result.streakMultiplier.toFixed(2)}x
                  </span>
                </div>

                <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                  <span>🔥</span>
                  <span>
                    {result.currentStreak} day streak!
                  </span>
                </div>
              </>
            )}

            <div className="border-t border-gray-200 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-gray-900">
                  Final Payout
                </span>
                <span className="text-2xl font-bold text-primary-600">
                  {formatCUSD(result.finalPayout)} cUSD
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-xs text-green-700 text-center">
              ✓ Reward will be sent to your wallet shortly by the relayer
            </p>
          </div>
        </div>
      )}

      {/* No Reward Message */}
      {!hasReward && (
        <div className="card bg-orange-50 border-orange-200">
          <div className="text-center space-y-2">
            <p className="text-sm text-orange-700">
              Score at least 60% to earn rewards
            </p>
            <p className="text-xs text-orange-600">
              Try again and aim for a higher score!
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card text-center">
          <p className="text-xs text-gray-600 mb-1">Correct Answers</p>
          <p className="text-2xl font-bold text-gray-900">{result.score}</p>
        </div>
        <div className="card text-center">
          <p className="text-xs text-gray-600 mb-1">Accuracy</p>
          <p className="text-2xl font-bold text-gray-900">{result.percentage}%</p>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3 safe-bottom mt-auto">
        <button
          onClick={() => navigate('/topics')}
          className="btn btn-primary w-full flex items-center justify-center space-x-2"
        >
          <RefreshCw className="w-5 h-5" />
          <span>Play Again</span>
        </button>

        <button
          onClick={() => navigate('/')}
          className="btn btn-secondary w-full flex items-center justify-center space-x-2"
        >
          <Home className="w-5 h-5" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Share Tip */}
      <div className="card bg-gray-50 border-gray-300">
        <p className="text-xs text-gray-600 text-center">
          💡 Play daily to build your streak and earn bonus multipliers!
        </p>
      </div>
    </div>
  );
}
