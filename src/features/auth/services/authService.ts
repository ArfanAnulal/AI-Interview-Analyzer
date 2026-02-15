/* Auth Service - handles login, logout, token management */

import apiClient from '@/services/apiClient';

const AUTH_TOKEN_KEY = 'auth_token';

export const authService = {
  async login(email, password) {
    try {
      // Backend returns { access_token, token_type }
      const response = await apiClient.post('/auth/login', { email, password });

      if (response.data.access_token) {
        localStorage.setItem(AUTH_TOKEN_KEY, response.data.access_token);
        // Fetch user profile immediately after login to return full user object
        const user = await this.getProfile();
        return { user, token: response.data.access_token };
      }
      return response.data;
    } catch (err) {
      console.error("Login error:", err);
      throw err;
    }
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
    try {
      // Calls the new /auth/me endpoint
      const response = await apiClient.get('/auth/me');
      return response.data;
    } catch (err) {
      console.error("Get Profile error:", err);
      throw err;
    }
  },
};

export default authService;
