import api from './api';

export const authService = {
  login: async (credentials) => {
    return api.post('/auth/login', credentials);
  },

  register: async (userData) => {
    return api.post('/auth/register', userData);
  },

  getProfile: async () => {
    return api.get('/auth/me');
  },

  changePassword: async (passwordData) => {
    return api.patch('/auth/password', passwordData);
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // ignore
    } finally {
      localStorage.removeItem('ratehub_token');
      localStorage.removeItem('ratehub_user');
    }
  },
};
