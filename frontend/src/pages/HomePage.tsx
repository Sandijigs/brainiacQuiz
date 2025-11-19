import { useNavigate } from 'react-router-dom';
import { Play, Trophy, Zap, Shield } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import WalletConnectButton from '../components/WalletConnectButton';

export default function HomePage() {
  const navigate = useNavigate();
  const { isConnected, isMiniPay } = useWalletStore();

  const features = [
    {
      icon: Play,
      title: 'Quick Quiz',
      description: 'Answer 5 questions in minutes',
    },
    {
      icon: Trophy,
      title: 'Earn Rewards',
      description: 'Get cUSD for correct answers',
    },
    {
      icon: Zap,
      title: 'Daily Streaks',
      description: 'Build streaks for bonus multipliers',
    },
    {
      icon: Shield,
      title: 'Secure & Fair',
      description: 'Blockchain-verified payouts',
    },
  ];

  return (
    <div className="container-safe min-h-full flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col justify-center py-12 space-y-8">
        <div className="text-center space-y-4 animate-fade-in">
          <div className="inline-block">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-4xl">M</span>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
            Welcome to <span className="text-primary-600">MiniQuiz</span>
          </h1>

          <p className="text-lg text-gray-600 max-w-md mx-auto">
            Play fun quizzes, test your Web3 knowledge, and earn cUSD rewards on Celo
          </p>

          {isMiniPay && (
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-celo-green/10 text-celo-green rounded-full text-sm font-medium">
              <span>✓</span>
              <span>MiniPay Detected</span>
            </div>
          )}
        </div>

        {/* CTA Button */}
        <div className="animate-slide-up">
          {isConnected ? (
            <button
              onClick={() => navigate('/topics')}
              className="btn btn-primary w-full max-w-sm mx-auto block text-lg py-4"
            >
              <span>Start Playing</span>
              <Play className="w-5 h-5 ml-2 inline" />
            </button>
          ) : (
            <div className="max-w-sm mx-auto">
              <WalletConnectButton />
            </div>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="card p-4 text-center space-y-2 animate-bounce-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">{feature.title}</h3>
                <p className="text-xs text-gray-600">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {/* Game Info */}
        <div className="card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
          <div className="space-y-3">
            <h3 className="font-bold text-lg text-gray-900">How It Works</h3>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start space-x-2">
                <span className="font-bold text-primary-600 flex-shrink-0">1.</span>
                <span>Pay 0.01 cUSD entry fee</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="font-bold text-primary-600 flex-shrink-0">2.</span>
                <span>Answer 5 quiz questions</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="font-bold text-primary-600 flex-shrink-0">3.</span>
                <span>Get instant cUSD rewards based on score</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="font-bold text-primary-600 flex-shrink-0">4.</span>
                <span>Build daily streaks for bonus multipliers</span>
              </li>
            </ol>
          </div>
        </div>

        {/* Reward Tiers */}
        <div className="card">
          <h3 className="font-bold text-lg text-gray-900 mb-3">Reward Tiers</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between p-2 bg-yellow-50 rounded">
              <span className="font-medium">🥇 Gold (90-100%)</span>
              <span className="font-bold text-yellow-700">0.03 cUSD</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="font-medium">🥈 Silver (80-89%)</span>
              <span className="font-bold text-gray-700">0.015 cUSD</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-orange-50 rounded">
              <span className="font-medium">🥉 Bronze (60-79%)</span>
              <span className="font-bold text-orange-700">0.005 cUSD</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            * Streak multipliers can increase rewards up to 1.5x (max 0.05 cUSD)
          </p>
        </div>
      </div>
    </div>
  );
}
