import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '@/features/auth/services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const initAuth = useCallback(async () => {
    const token = authService.getToken();
    if (token) {
      try {
        const userProfile = await authService.getProfile();
        setUser(userProfile);
      } catch (err) {
        console.error("Failed to load profile", err);
        // Token might be invalid
        authService.logout();
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login(email, password);
      // response.user should be populated by authService
      setUser(response.user);
      return response;
    } catch (err) {
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export default AuthContext;
