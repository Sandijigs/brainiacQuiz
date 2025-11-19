import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import { quizApi } from '../lib/api';
import { createContractService } from '../lib/contract';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

interface Topic {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export default function TopicsPage() {
  const navigate = useNavigate();
  const { isConnected, address, provider, signer } = useWalletStore();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [cUSDBalance, setCUSDBalance] = useState<string>('0');

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
      return;
    }

    loadTopics();
    loadBalance();
  }, [isConnected]);

  const loadTopics = async () => {
    try {
      const data = await quizApi.getTopics();
      setTopics(data.topics);
    } catch (error) {
      console.error('Error loading topics:', error);
      toast.error('Failed to load topics');
    } finally {
      setLoading(false);
    }
  };

  const loadBalance = async () => {
    if (!provider || !signer || !address) return;

    try {
      const contractService = createContractService(provider, signer);
      const balance = await contractService.getCUSDBalance(address);
      setCUSDBalance(balance);
    } catch (error) {
      console.error('Error loading balance:', error);
    }
  };

  const handleStartQuiz = async (topicId: string) => {
    if (!address || !provider || !signer) {
      toast.error('Please connect your wallet');
      return;
    }

    try {
      setStarting(topicId);

      // Check cUSD balance
      if (parseFloat(cUSDBalance) < 0.01) {
        toast.error('Insufficient cUSD balance. You need at least 0.01 cUSD.');
        return;
      }

      const contractService = createContractService(provider, signer);

      // Get entry fee
      const entryFee = await contractService.getEntryFee();
      console.log('Entry fee:', entryFee);

      // Check allowance
      const allowance = await contractService.checkAllowance(address);
      console.log('Current allowance:', allowance);

      // Approve if needed
      if (parseFloat(allowance) < parseFloat(entryFee)) {
        toast.loading('Please approve cUSD spending...');
        await contractService.approveCUSD('1.0'); // Approve 1 cUSD for multiple games
        toast.dismiss();
        toast.success('Approval successful!');
      }

      // Pay entry fee
      toast.loading('Paying entry fee...');
      await contractService.payEntry();
      toast.dismiss();
      toast.success('Entry fee paid!');

      // Start quiz
      toast.loading('Starting quiz...');
      const quizData = await quizApi.startQuiz(address, topicId);
      toast.dismiss();

      // Navigate to quiz
      navigate(`/quiz/${quizData.quizId}`, {
        state: { quizData },
      });
    } catch (error: any) {
      console.error('Error starting quiz:', error);
      toast.error(error.message || 'Failed to start quiz');
    } finally {
      setStarting(null);
    }
  };

  if (loading) {
    return (
      <div className="container-safe py-12">
        <LoadingSpinner size="lg" text="Loading topics..." />
      </div>
    );
  }

  return (
    <div className="container-safe py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Choose a Topic</h1>
          <p className="text-sm text-gray-600">Select a quiz topic to start playing</p>
        </div>
      </div>

      {/* Balance Card */}
      <div className="card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Your cUSD Balance</p>
            <p className="text-2xl font-bold text-gray-900">
              {parseFloat(cUSDBalance).toFixed(4)} cUSD
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Entry Fee</p>
            <p className="text-xl font-bold text-primary-600">0.01 cUSD</p>
          </div>
        </div>
        {parseFloat(cUSDBalance) < 0.01 && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">
              ⚠️ Insufficient balance. Please add cUSD to your wallet.
            </p>
          </div>
        )}
      </div>

      {/* Topics Grid */}
      <div className="space-y-4">
        {topics.map((topic) => (
          <button
            key={topic.id}
            onClick={() => handleStartQuiz(topic.id)}
            disabled={starting !== null || parseFloat(cUSDBalance) < 0.01}
            className="card w-full text-left hover:shadow-md transition-all active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                {topic.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg text-gray-900">{topic.name}</h3>
                <p className="text-sm text-gray-600">{topic.description}</p>
              </div>
              {starting === topic.id ? (
                <Loader2 className="w-6 h-6 animate-spin text-primary-600 flex-shrink-0" />
              ) : (
                <div className="text-primary-600 flex-shrink-0">→</div>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Info */}
      <div className="card bg-gray-50 border-gray-300">
        <h3 className="font-bold text-sm text-gray-900 mb-2">💡 Quick Tips</h3>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• Each quiz has 5 questions</li>
          <li>• Score 60%+ to earn rewards</li>
          <li>• Build daily streaks for multipliers</li>
          <li>• No time limit - take your time!</li>
        </ul>
      </div>
    </div>
  );
}
