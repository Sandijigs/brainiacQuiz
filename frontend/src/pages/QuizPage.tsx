import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import { useQuizStore } from '../store/useQuizStore';
import { quizApi } from '../lib/api';
import QuizProgress from '../components/QuizProgress';
import QuizOption from '../components/QuizOption';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

export default function QuizPage() {
  const navigate = useNavigate();
  const { quizId } = useParams();
  const location = useLocation();
  const { isConnected, address } = useWalletStore();
  const {
    questions,
    currentQuestionIndex,
    answers,
    setQuiz,
    setAnswer,
    nextQuestion,
    previousQuestion,
    canSubmit,
    reset,
  } = useQuizStore();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isConnected || !address) {
      navigate('/');
      return;
    }

    // Load quiz data from location state or fetch it
    const quizData = location.state?.quizData;
    if (quizData) {
      setQuiz(quizData.quizId, quizData.topic, quizData.questions);
      setLoading(false);
    } else if (quizId) {
      // Fetch quiz if not in state (e.g., page refresh)
      toast.error('Quiz session expired. Please start a new quiz.');
      navigate('/topics');
    }

    return () => {
      // Don't reset on unmount to preserve state
    };
  }, [isConnected, address, quizId]);

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  const handleSelectOption = (optionIndex: number) => {
    setAnswer(currentQuestionIndex, optionIndex);
  };

  const handleNext = () => {
    if (!isLastQuestion) {
      nextQuestion();
    }
  };

  const handlePrevious = () => {
    if (!isFirstQuestion) {
      previousQuestion();
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit() || !address || !quizId) {
      toast.error('Please answer all questions');
      return;
    }

    try {
      setSubmitting(true);
      toast.loading('Submitting quiz...');

      // Convert null answers to numbers (shouldn't happen if canSubmit is true)
      const finalAnswers = answers.map((a) => (a !== null ? a : 0));

      const result = await quizApi.submitQuiz(quizId, address, finalAnswers);

      toast.dismiss();
      toast.success('Quiz submitted successfully!');

      // Navigate to results
      navigate(`/results/${quizId}`, {
        state: { result },
      });

      // Reset quiz store
      reset();
    } catch (error: any) {
      console.error('Error submitting quiz:', error);
      toast.dismiss();
      toast.error(error.message || 'Failed to submit quiz');
      setSubmitting(false);
    }
  };

  if (loading || !currentQuestion) {
    return (
      <div className="container-safe py-12">
        <LoadingSpinner size="lg" text="Loading quiz..." />
      </div>
    );
  }

  return (
    <div className="container-safe py-6 space-y-6 min-h-full flex flex-col">
      {/* Header */}
      <div className="space-y-4">
        <button
          onClick={() => {
            if (confirm('Are you sure you want to exit? Your progress will be lost.')) {
              reset();
              navigate('/topics');
            }
          }}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-medium">Exit Quiz</span>
        </button>

        <QuizProgress
          current={currentQuestionIndex}
          total={questions.length}
          answers={answers}
        />
      </div>

      {/* Question Card */}
      <div className="flex-1 flex flex-col">
        <div className="card flex-1">
          <div className="space-y-6 h-full flex flex-col">
            {/* Question */}
            <div className="flex-1">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                  {currentQuestion.difficulty}
                </span>
              </div>
              <h2 className="text-xl font-bold text-gray-900 leading-relaxed">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <QuizOption
                  key={index}
                  option={option}
                  index={index}
                  isSelected={currentAnswer === index}
                  onSelect={() => handleSelectOption(index)}
                  disabled={submitting}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3 safe-bottom">
        <button
          onClick={handlePrevious}
          disabled={isFirstQuestion || submitting}
          className="btn btn-secondary flex-1 flex items-center justify-center space-x-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Previous</span>
        </button>

        {isLastQuestion ? (
          <button
            onClick={handleSubmit}
            disabled={!canSubmit() || submitting}
            className="btn btn-primary flex-1 flex items-center justify-center space-x-2"
          >
            <Check className="w-5 h-5" />
            <span>Submit</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={currentAnswer === null || submitting}
            className="btn btn-primary flex-1 flex items-center justify-center space-x-2"
          >
            <span>Next</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Submit Reminder */}
      {canSubmit() && isLastQuestion && (
        <div className="card bg-green-50 border-green-200 animate-bounce-in">
          <p className="text-sm text-green-700 text-center">
            ✓ All questions answered! You can submit now.
          </p>
        </div>
      )}
    </div>
  );
}
