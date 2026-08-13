import api from './api';

export const storeService = {
  getAllStores: async (params = {}) => {
    return api.get('/stores', { params });
  },

  getStoreById: async (id) => {
    return api.get(`/stores/${id}`);
  },

  createStore: async (storeData) => {
    return api.post('/stores', storeData);
  },

  deleteStore: async (id) => {
    return api.delete(`/stores/${id}`);
  },

  submitRating: async (storeId, { rating, comment }) => {
    return api.post(`/stores/${storeId}/ratings`, { rating, comment });
  },

  deleteRating: async (storeId) => {
    return api.delete(`/stores/${storeId}/ratings`);
  },

  getStoreRatings: async (storeId, params = {}) => {
    return api.get(`/stores/${storeId}/ratings`, { params });
  },

  getMyRatings: async () => {
    return api.get('/ratings/my-ratings');
  },
};
