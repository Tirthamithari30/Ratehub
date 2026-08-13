const userService = require('../services/userService');
const { successResponse, paginatedResponse } = require('../utils/response');

class UserController {
  /**
   * Get all users (Admin)
   */
  async getAllUsers(req, res, next) {
    try {
      const { search, role, sortBy, sortOrder, page, limit } = req.query;
      const result = await userService.getAllUsers({
        search,
        role,
        sortBy,
        sortOrder,
        page,
        limit,
      });
      return paginatedResponse(res, result.users, result.pagination, 'Users retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create user (Admin)
   */
  async createUser(req, res, next) {
    try {
      const { name, email, password, address, role } = req.body;
      const user = await userService.createUser({ name, email, password, address, role });
      return successResponse(res, user, 'User created successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user details by ID
   */
  async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);
      return successResponse(res, user, 'User retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get available store owners (Admin for dropdown assignment)
   */
  async getStoreOwners(req, res, next) {
    try {
      const owners = await userService.getAvailableStoreOwners();
      return successResponse(res, owners, 'Store owners retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
