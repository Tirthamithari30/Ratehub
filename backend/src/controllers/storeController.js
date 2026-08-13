const storeService = require('../services/storeService');
const { successResponse, paginatedResponse } = require('../utils/response');

class StoreController {
  /**
   * Get all stores (Public/Users/Admin)
   */
  async getAllStores(req, res, next) {
    try {
      const { search, minRating, sortBy, sortOrder, page, limit } = req.query;
      const currentUserId = req.user ? req.user.id : null;
      
      const result = await storeService.getAllStores({
        search,
        minRating,
        sortBy,
        sortOrder,
        page,
        limit,
        currentUserId,
      });

      return paginatedResponse(res, result.stores, result.pagination, 'Stores retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get single store by ID
   */
  async getStoreById(req, res, next) {
    try {
      const { id } = req.params;
      const currentUserId = req.user ? req.user.id : null;
      const store = await storeService.getStoreById(id, currentUserId);
      return successResponse(res, store, 'Store details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create store (Admin)
   */
  async createStore(req, res, next) {
    try {
      const { name, email, address, ownerId } = req.body;
      const store = await storeService.createStore({ name, email, address, ownerId });
      return successResponse(res, store, 'Store created successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete store (Admin)
   */
  async deleteStore(req, res, next) {
    try {
      const { id } = req.params;
      const result = await storeService.deleteStore(id);
      return successResponse(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StoreController();
