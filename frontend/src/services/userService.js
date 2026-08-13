import api from './api';

export const userService = {
  getAllUsers: async (params = {}) => {
    return api.get('/users', { params });
  },

  createUser: async (userData) => {
    return api.post('/users', userData);
  },

  getUserById: async (id) => {
    return api.get(`/users/${id}`);
  },

  getStoreOwners: async () => {
    return api.get('/users/store-owners');
  },
};
