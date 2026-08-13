const ratingService = require('../services/ratingService');
const { successResponse, paginatedResponse } = require('../utils/response');

class RatingController {
  /**
   * Submit or modify rating for a store
   */
  async submitOrUpdateRating(req, res, next) {
    try {
      const { storeId } = req.params;
      const { rating, comment } = req.body;
      const result = await ratingService.submitOrUpdateRating(req.user.id, storeId, { rating, comment });
      return successResponse(res, result, result.message, result.isUpdate ? 200 : 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete rating
   */
  async deleteRating(req, res, next) {
    try {
      const { storeId } = req.params;
      const result = await ratingService.deleteRating(req.user.id, storeId);
      return successResponse(res, result.storeStats, result.message);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get ratings for a store
   */
  async getStoreRatings(req, res, next) {
    try {
      const { storeId } = req.params;
      const { page, limit, sortBy, sortOrder, search } = req.query;
      const result = await ratingService.getStoreRatings(storeId, {
        page,
        limit,
        sortBy,
        sortOrder,
        search,
      });
      return paginatedResponse(res, result.ratings, result.pagination, 'Store ratings retrieved.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user's submitted ratings
   */
  async getUserRatings(req, res, next) {
    try {
      const ratings = await ratingService.getUserRatings(req.user.id);
      return successResponse(res, ratings, 'User ratings retrieved.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RatingController();
