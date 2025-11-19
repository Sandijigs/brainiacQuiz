interface QuizProgressProps {
  current: number;
  total: number;
  answers: (number | null)[];
}

export default function QuizProgress({ current, total, answers }: QuizProgressProps) {
  return (
    <div className="space-y-3">
      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-primary-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>

      {/* Question Indicators */}
      <div className="flex items-center justify-between">
        {Array.from({ length: total }).map((_, index) => (
          <div
            key={index}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
              answers[index] !== null
                ? 'bg-primary-600 text-white'
                : index === current
                ? 'bg-primary-200 text-primary-700 ring-2 ring-primary-600'
                : 'bg-gray-200 text-gray-500'
            }`}
          >
            {index + 1}
          </div>
        ))}
      </div>

      {/* Text Indicator */}
      <div className="text-center">
        <span className="text-sm font-medium text-gray-600">
          Question {current + 1} of {total}
        </span>
      </div>
    </div>
  );
}
