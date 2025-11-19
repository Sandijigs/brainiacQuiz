import { useState, useEffect } from 'react';
import { Trophy, Medal, Award } from 'lucide-react';
import { leaderboardApi } from '../lib/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatAddress, formatCUSD } from '../lib/utils';
import toast from 'react-hot-toast';

interface LeaderboardEntry {
  address: string;
  total_quizzes: number;
  total_wins: number;
  total_earnings: string;
  earnings_cusd: number;
  current_streak: number;
  longest_streak: number;
  win_rate: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const data = await leaderboardApi.getTopPlayers(50);
      setLeaderboard(data.leaderboard);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
      toast.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-orange-500" />;
    return (
      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
        {rank}
      </div>
    );
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-300';
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-300';
    if (rank === 3) return 'bg-gradient-to-r from-orange-50 to-orange-100 border-orange-300';
    return 'bg-white border-gray-200';
  };

  if (loading) {
    return (
      <div className="container-safe py-12">
        <LoadingSpinner size="lg" text="Loading leaderboard..." />
      </div>
    );
  }

  return (
    <div className="container-safe py-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 mx-auto bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
          <Trophy className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Leaderboard</h1>
        <p className="text-sm text-gray-600">Top players by total earnings</p>
      </div>

      {/* Leaderboard List */}
      {leaderboard.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600">No players yet. Be the first!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((entry, index) => {
            const rank = index + 1;
            return (
              <div
                key={entry.address}
                className={`card border ${getRankBg(rank)} transition-all hover:shadow-md`}
              >
                <div className="flex items-center space-x-4">
                  {/* Rank */}
                  <div className="flex-shrink-0">{getRankIcon(rank)}</div>

                  {/* Player Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-sm font-semibold text-gray-900 truncate">
                      {formatAddress(entry.address)}
                    </p>
                    <div className="flex items-center space-x-3 mt-1 text-xs text-gray-600">
                      <span>{entry.total_quizzes} quizzes</span>
                      <span>•</span>
                      <span>{entry.win_rate.toFixed(0)}% win rate</span>
                      {entry.current_streak > 0 && (
                        <>
                          <span>•</span>
                          <span>🔥 {entry.current_streak}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Earnings */}
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold text-primary-600">
                      {entry.earnings_cusd.toFixed(4)}
                    </p>
                    <p className="text-xs text-gray-500">cUSD</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info Card */}
      <div className="card bg-primary-50 border-primary-200">
        <div className="space-y-2">
          <h3 className="font-bold text-sm text-gray-900">🏆 Climb the Ranks</h3>
          <ul className="text-xs text-gray-700 space-y-1">
            <li>• Play more quizzes to increase your earnings</li>
            <li>• Maintain daily streaks for bonus rewards</li>
            <li>• Aim for high scores to maximize payouts</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
