/* Results Service */
/* TODO: connect to FastAPI backend */

import apiClient from '@/services/apiClient';

export const resultsService = {
  getAll() {
    return apiClient.get('/results');
  },

  getById(id) {
    return apiClient.get(`/results/${id}`);
  },

  downloadReport(id) {
    /* TODO: connect FastAPI backend - returns PDF blob */
    return apiClient.get(`/results/${id}/report`);
  },
};

export default resultsService;
