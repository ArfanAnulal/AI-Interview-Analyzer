/* Candidate Service */
/* TODO: connect to FastAPI backend */

import apiClient from '@/services/apiClient';

export const candidateService = {
  getAll() {
    return apiClient.get('/candidates');
  },

  getById(id) {
    return apiClient.get(`/candidates/${id}`);
  },

  create(data) {
    return apiClient.post('/candidates', data);
  },

  update(id, data) {
    return apiClient.put(`/candidates/${id}`, data);
  },

  delete(id) {
    return apiClient.delete(`/candidates/${id}`);
  },

  uploadCSV(file) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.upload('/candidates/upload-csv', formData);
  },
};

export default candidateService;
