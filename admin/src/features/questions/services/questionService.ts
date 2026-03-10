/* Question Service */

import apiClient from '@/services/apiClient';

export interface Question {
  question_id: string;
  text: string;
  answer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  admin_id: string;
}

export const questionService = {
  getAll(): Promise<Question[]> {
    return apiClient.get('/questions');
  },

  getById(id: string): Promise<Question> {
    return apiClient.get(`/questions/${id}`);
  },

  create(data: { text: string; answer: string; category: string; difficulty: string }): Promise<Question> {
    return apiClient.post('/questions', data);
  },

  update(id: string, data: Partial<Question>): Promise<Question> {
    return apiClient.put(`/questions/${id}`, data);
  },

  delete(id: string): Promise<void> {
    return apiClient.delete(`/questions/${id}`);
  }
};

export default questionService;
