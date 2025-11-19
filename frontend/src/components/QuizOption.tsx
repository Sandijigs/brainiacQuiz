import { cn } from '../lib/utils';

interface QuizOptionProps {
  option: string;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

const optionLabels = ['A', 'B', 'C', 'D'];

export default function QuizOption({
  option,
  index,
  isSelected,
  onSelect,
  disabled = false,
}: QuizOptionProps) {
  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        'quiz-option',
        isSelected && 'selected',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <div className="flex items-center space-x-3">
        <div
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 transition-colors',
            isSelected
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-600'
          )}
        >
          {optionLabels[index]}
        </div>
        <span className="text-left flex-1">{option}</span>
      </div>
    </button>
  );
}
