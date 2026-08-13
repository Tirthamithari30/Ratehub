const authService = require('../services/authService');
const { successResponse } = require('../utils/response');

class AuthController {
  /**
   * Register a new normal user
   */
  async register(req, res, next) {
    try {
      const { name, email, password, address } = req.body;
      const result = await authService.register({ name, email, password, address });
      return successResponse(res, result, 'Registration successful. Welcome to RateHub!', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Unified login for all roles
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login({ email, password });
      return successResponse(res, result, 'Login successful. Welcome back!');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update password
   */
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await authService.changePassword(req.user.id, { currentPassword, newPassword });
      return successResponse(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current authenticated user profile
   */
  async getProfile(req, res, next) {
    try {
      const profile = await authService.getProfile(req.user.id);
      return successResponse(res, profile, 'Profile retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout (client clears JWT, endpoint confirms)
   */
  async logout(req, res, next) {
    try {
      return successResponse(res, null, 'Logged out successfully.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
