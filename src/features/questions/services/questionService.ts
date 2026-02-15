/* Question Service */
/* TODO: connect to FastAPI backend */

import apiClient from '@/services/apiClient';

export const questionService = {
  getAll() {
    return apiClient.get('/questions');
  },

  getById(id) {
    return apiClient.get(`/questions/${id}`);
  },

  create(data) {
    return apiClient.post('/questions', data);
  },

  update(id, data) {
    return apiClient.put(`/questions/${id}`, data);
  },

  delete(id) {
    return apiClient.delete(`/questions/${id}`);
  },
};

export default questionService;
