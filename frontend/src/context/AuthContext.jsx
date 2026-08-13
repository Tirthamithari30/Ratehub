import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('ratehub_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('ratehub_token') || null);
  const [loading, setLoading] = useState(true);

  // Sync state helper
  const setAuthData = useCallback((userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    if (userData) {
      localStorage.setItem('ratehub_user', JSON.stringify(userData));
    } else {
      localStorage.removeItem('ratehub_user');
    }
    if (jwtToken) {
      localStorage.setItem('ratehub_token', jwtToken);
    } else {
      localStorage.removeItem('ratehub_token');
    }
  }, []);

  // Fetch current user from server on init to verify token freshness
  const fetchCurrentUser = useCallback(async () => {
    const savedToken = localStorage.getItem('ratehub_token');
    if (!savedToken) {
      setLoading(false);
      return;
    }

    try {
      const response = await authService.getProfile();
      if (response.success && response.data) {
        setUser(response.data);
        localStorage.setItem('ratehub_user', JSON.stringify(response.data));
      }
    } catch (err) {
      console.warn('Session verification failed, logging out.');
      setAuthData(null, null);
    } finally {
      setLoading(false);
    }
  }, [setAuthData]);

  useEffect(() => {
    fetchCurrentUser();

    // Listen to 401 auth expired event from Axios interceptor
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('ratehub:auth_expired', handleAuthExpired);
    return () => {
      window.removeEventListener('ratehub:auth_expired', handleAuthExpired);
    };
  }, [fetchCurrentUser]);

  // Login action
  const login = async (credentials) => {
    const response = await authService.login(credentials);
    if (response.success && response.data) {
      const { user: loggedInUser, token: jwtToken } = response.data;
      setAuthData(loggedInUser, jwtToken);
      return loggedInUser;
    }
    throw new Error(response.message || 'Login failed');
  };

  // Register action
  const register = async (userData) => {
    const response = await authService.register(userData);
    if (response.success && response.data) {
      const { user: registeredUser, token: jwtToken } = response.data;
      setAuthData(registeredUser, jwtToken);
      return registeredUser;
    }
    throw new Error(response.message || 'Registration failed');
  };

  // Logout action
  const logout = async () => {
    await authService.logout();
    setAuthData(null, null);
  };

  const isAdmin = user?.role === 'admin';
  const isOwner = user?.role === 'owner';
  const isNormalUser = user?.role === 'user';
  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        isOwner,
        isNormalUser,
        login,
        register,
        logout,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
