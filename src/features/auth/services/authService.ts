/* Auth Service - handles login, logout, token management */
/* TODO: connect to FastAPI backend */

import apiClient from '@/services/apiClient';

const AUTH_TOKEN_KEY = 'auth_token';
const HASH_SALT = import.meta.env.VITE_HASH_SALT || 'default_salt';

export const authService = {
  async login(email, password) {
    /* TODO: connect FastAPI backend */
    const response = await apiClient.post('/auth/login', { email, password });
    if (response.token) {
      localStorage.setItem(AUTH_TOKEN_KEY, response.token);
    }
    return response;
  },

  logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    window.location.href = '/login';
  },

  getToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  },

  isAuthenticated() {
    return !!this.getToken();
  },

  async getProfile() {
    /* TODO: connect FastAPI backend */
    return apiClient.get('/auth/me');
  },
};

export default authService;
