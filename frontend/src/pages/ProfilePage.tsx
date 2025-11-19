import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, TrendingUp, Award, DollarSign, LogOut } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import { profileApi } from '../lib/api';
import LoadingSpinner from '../components/LoadingSpinner';
import RewardBadge from '../components/RewardBadge';
import { formatAddress, formatCUSD, timeAgo } from '../lib/utils';
import toast from 'react-hot-toast';

interface PlayerStats {
  totalQuizzes: number;
  totalWins: number;
  totalEarnings: string;
  currentStreak: number;
  longestStreak: number;
  winRate: string;
}

interface QuizHistory {
  id: string;
  topic: string;
  score: number;
  percentage: number;
  reward_tier: string;
  final_payout: string;
  submitted_at: number;
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { isConnected, address, disconnect } = useWalletStore();
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [history, setHistory] = useState<QuizHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isConnected || !address) {
      navigate('/');
      return;
    }

    loadProfile();
  }, [isConnected, address]);

  const loadProfile = async () => {
    if (!address) return;

    try {
      const data = await profileApi.getProfile(address);
      setStats(data.stats);
      setHistory(data.recentQuizzes || []);
    } catch (error: any) {
      console.error('Error loading profile:', error);
      if (error.response?.status === 404) {
        // New player
        setStats({
          totalQuizzes: 0,
          totalWins: 0,
          totalEarnings: '0',
          currentStreak: 0,
          longestStreak: 0,
          winRate: '0',
        });
      } else {
        toast.error('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast.success('Wallet disconnected');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="container-safe py-12">
        <LoadingSpinner size="lg" text="Loading profile..." />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="container-safe py-12">
        <div className="text-center">
          <p className="text-gray-600">Failed to load profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-safe py-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
          <User className="w-10 h-10 text-white" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Your Profile</h1>
          <p className="text-sm text-gray-600 font-mono">{formatAddress(address!)}</p>
        </div>

        <button
          onClick={handleDisconnect}
          className="btn btn-secondary text-sm flex items-center space-x-2 mx-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Disconnect</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-primary-100 rounded-full flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalQuizzes}</p>
          <p className="text-xs text-gray-600">Total Quizzes</p>
        </div>

        <div className="card text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-yellow-100 rounded-full flex items-center justify-center">
            <Award className="w-5 h-5 text-yellow-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalWins}</p>
          <p className="text-xs text-gray-600">Total Wins</p>
        </div>

        <div className="card text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCUSD(stats.totalEarnings)}
          </p>
          <p className="text-xs text-gray-600">Total Earned</p>
        </div>

        <div className="card text-center">
          <div className="w-10 h-10 mx-auto mb-2 bg-orange-100 rounded-full flex items-center justify-center">
            <span className="text-xl">🔥</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.currentStreak}</p>
          <p className="text-xs text-gray-600">Day Streak</p>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="card space-y-3">
        <h3 className="font-bold text-sm text-gray-900">Statistics</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Win Rate</span>
            <span className="font-semibold text-gray-900">{stats.winRate}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Longest Streak</span>
            <span className="font-semibold text-gray-900">
              {stats.longestStreak} days
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Avg. Earnings</span>
            <span className="font-semibold text-gray-900">
              {stats.totalQuizzes > 0
                ? formatCUSD(
                    (parseFloat(stats.totalEarnings) / stats.totalQuizzes / 1e18).toString()
                  )
                : '0.0000'}{' '}
              cUSD
            </span>
          </div>
        </div>
      </div>

      {/* Recent Quiz History */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">Recent Quizzes</h3>

        {history.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-600">No quiz history yet</p>
            <button
              onClick={() => navigate('/topics')}
              className="btn btn-primary mt-4"
            >
              Play Your First Quiz
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((quiz) => (
              <div key={quiz.id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="font-semibold text-gray-900 capitalize">
                        {quiz.topic}
                      </span>
                      <RewardBadge tier={quiz.reward_tier} size="sm" />
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-gray-600">
                      <span>Score: {quiz.percentage}%</span>
                      <span>•</span>
                      <span>{timeAgo(quiz.submitted_at)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary-600">
                      +{formatCUSD(quiz.final_payout)}
                    </p>
                    <p className="text-xs text-gray-500">cUSD</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA */}
      {stats.totalQuizzes > 0 && (
        <button
          onClick={() => navigate('/topics')}
          className="btn btn-primary w-full"
        >
          Play Another Quiz
        </button>
      )}
    </div>
  );
}
