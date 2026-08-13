import api from './api';

export const dashboardService = {
  getAdminDashboard: async () => {
    return api.get('/dashboard/admin');
  },

  getStoreOwnerDashboard: async (params = {}) => {
    return api.get('/dashboard/owner', { params });
  },

  getPublicStats: async () => {
    return api.get('/public/stats');
  },
};
