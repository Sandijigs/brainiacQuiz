import { create } from 'zustand';

interface Question {
  id: string;
  question: string;
  options: string[];
  difficulty: string;
}

interface QuizState {
  quizId: string | null;
  topic: string | null;
  questions: Question[];
  currentQuestionIndex: number;
  answers: (number | null)[];
  startTime: number | null;
  isSubmitting: boolean;
  setQuiz: (quizId: string, topic: string, questions: Question[]) => void;
  setAnswer: (questionIndex: number, answer: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  reset: () => void;
  canSubmit: () => boolean;
}

export const useQuizStore = create<QuizState>((set, get) => ({
  quizId: null,
  topic: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  startTime: null,
  isSubmitting: false,

  setQuiz: (quizId, topic, questions) => {
    set({
      quizId,
      topic,
      questions,
      currentQuestionIndex: 0,
      answers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      isSubmitting: false,
    });
  },

  setAnswer: (questionIndex, answer) => {
    const { answers } = get();
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answer;
    set({ answers: newAnswers });
  },

  nextQuestion: () => {
    const { currentQuestionIndex, questions } = get();
    if (currentQuestionIndex < questions.length - 1) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 });
    }
  },

  previousQuestion: () => {
    const { currentQuestionIndex } = get();
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1 });
    }
  },

  reset: () => {
    set({
      quizId: null,
      topic: null,
      questions: [],
      currentQuestionIndex: 0,
      answers: [],
      startTime: null,
      isSubmitting: false,
    });
  },

  canSubmit: () => {
    const { answers } = get();
    return answers.every((answer) => answer !== null);
  },
}));
