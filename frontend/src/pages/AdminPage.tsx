import { useState } from 'react';
import { Shield, AlertCircle } from 'lucide-react';
import { adminApi } from '../lib/api';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [apiKey, setApiKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [stats, setStats] = useState<any>(null);

  // Add question form state
  const [topic, setTopic] = useState('blockchain');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswer, setCorrectAnswer] = useState(0);
  const [difficulty, setDifficulty] = useState('easy');
  const [submitting, setSubmitting] = useState(false);

  const handleAuth = async () => {
    try {
      const data = await adminApi.getStats(apiKey);
      setStats(data.stats);
      setAuthenticated(true);
      toast.success('Authenticated successfully');
    } catch (error) {
      toast.error('Invalid API key');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!question.trim() || options.some((opt) => !opt.trim())) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      setSubmitting(true);
      await adminApi.addQuestion(apiKey, {
        topic,
        question,
        options,
        correct_answer: correctAnswer,
        difficulty,
      });

      toast.success('Question added successfully');

      // Reset form
      setQuestion('');
      setOptions(['', '', '', '']);
      setCorrectAnswer(0);

      // Refresh stats
      const data = await adminApi.getStats(apiKey);
      setStats(data.stats);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add question');
    } finally {
      setSubmitting(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="container-safe py-12">
        <div className="max-w-md mx-auto space-y-6">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-sm text-gray-600">Enter your API key to continue</p>
          </div>

          <div className="card">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="input"
                  placeholder="Enter API key"
                  onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
                />
              </div>

              <button onClick={handleAuth} className="btn btn-primary w-full">
                Authenticate
              </button>
            </div>
          </div>

          <div className="card bg-yellow-50 border-yellow-200">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-700">
                This page is for administrators only. API key is required to access admin
                functions.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-safe py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-sm text-gray-600">Manage quiz questions and view stats</p>
        </div>
        <button
          onClick={() => {
            setAuthenticated(false);
            setApiKey('');
          }}
          className="btn btn-secondary text-sm"
        >
          Logout
        </button>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.totalPlayers.count}</p>
            <p className="text-xs text-gray-600">Total Players</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.totalQuizzes.count}</p>
            <p className="text-xs text-gray-600">Total Quizzes</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.totalQuestions.count}</p>
            <p className="text-xs text-gray-600">Total Questions</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-gray-900">
              {(stats.totalEarnings.sum / 1e18).toFixed(2)}
            </p>
            <p className="text-xs text-gray-600">Total Earnings</p>
          </div>
        </div>
      )}

      {/* Add Question Form */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Add New Question</h2>

        <form onSubmit={handleAddQuestion} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="input"
            >
              <option value="blockchain">Blockchain</option>
              <option value="defi">DeFi</option>
              <option value="celo">Celo</option>
              <option value="web3">Web3</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Question
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="input"
              rows={3}
              placeholder="Enter question"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Options</label>
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="correct"
                  checked={correctAnswer === index}
                  onChange={() => setCorrectAnswer(index)}
                  className="flex-shrink-0"
                />
                <input
                  type="text"
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...options];
                    newOptions[index] = e.target.value;
                    setOptions(newOptions);
                  }}
                  className="input"
                  placeholder={`Option ${index + 1}`}
                />
              </div>
            ))}
            <p className="text-xs text-gray-500">Select the correct answer</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="input"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full"
          >
            {submitting ? 'Adding...' : 'Add Question'}
          </button>
        </form>
      </div>
    </div>
  );
}
