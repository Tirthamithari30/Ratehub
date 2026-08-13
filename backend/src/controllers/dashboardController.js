const dashboardService = require('../services/dashboardService');
const { successResponse, paginatedResponse } = require('../utils/response');

class DashboardController {
  /**
   * Admin dashboard metrics & analytics
   */
  async getAdminDashboard(req, res, next) {
    try {
      const stats = await dashboardService.getAdminDashboardStats();
      return successResponse(res, stats, 'Admin dashboard statistics retrieved.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Store Owner dashboard metrics & analytics
   */
  async getStoreOwnerDashboard(req, res, next) {
    try {
      const { page, limit, search, sortBy, sortOrder } = req.query;
      const data = await dashboardService.getStoreOwnerDashboard(req.user.id, {
        page,
        limit,
        search,
        sortBy,
        sortOrder,
      });

      if (!data.hasStore) {
        return successResponse(res, data, data.message);
      }

      return successResponse(res, data, 'Store Owner dashboard metrics retrieved.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Public statistics for landing page
   */
  async getPublicLandingStats(req, res, next) {
    try {
      const stats = await dashboardService.getPublicLandingStats();
      return successResponse(res, stats, 'Public statistics retrieved.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
