import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Quiz APIs
export const quizApi = {
  getTopics: async () => {
    const response = await api.get('/quiz/topics');
    return response.data;
  },

  startQuiz: async (playerAddress: string, topic: string) => {
    const response = await api.post('/quiz/start', {
      playerAddress,
      topic,
    });
    return response.data;
  },

  submitQuiz: async (quizId: string, playerAddress: string, answers: number[]) => {
    const response = await api.post('/quiz/submit', {
      quizId,
      playerAddress,
      answers,
    });
    return response.data;
  },

  getQuiz: async (quizId: string) => {
    const response = await api.get(`/quiz/${quizId}`);
    return response.data;
  },
};

// Profile APIs
export const profileApi = {
  getProfile: async (address: string) => {
    const response = await api.get(`/profile/${address}`);
    return response.data;
  },

  getHistory: async (address: string, limit = 20, offset = 0) => {
    const response = await api.get(`/profile/${address}/history`, {
      params: { limit, offset },
    });
    return response.data;
  },
};

// Leaderboard APIs
export const leaderboardApi = {
  getLeaderboard: async (limit = 50, offset = 0) => {
    const response = await api.get('/leaderboard', {
      params: { limit, offset },
    });
    return response.data;
  },

  getTopPlayers: async (count = 10) => {
    const response = await api.get(`/leaderboard/top/${count}`);
    return response.data;
  },
};

// Admin APIs
export const adminApi = {
  addQuestion: async (
    apiKey: string,
    question: {
      topic: string;
      question: string;
      options: string[];
      correct_answer: number;
      difficulty: string;
    }
  ) => {
    const response = await api.post('/admin/questions', question, {
      headers: { 'x-api-key': apiKey },
    });
    return response.data;
  },

  getQuestions: async (apiKey: string, topic?: string) => {
    const response = await api.get('/admin/questions', {
      headers: { 'x-api-key': apiKey },
      params: topic ? { topic } : {},
    });
    return response.data;
  },

  getStats: async (apiKey: string) => {
    const response = await api.get('/admin/stats', {
      headers: { 'x-api-key': apiKey },
    });
    return response.data;
  },
};

export default api;
