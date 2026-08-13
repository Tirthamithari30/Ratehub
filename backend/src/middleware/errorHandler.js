const { errorResponse } = require('../utils/response');
const config = require('../config');

/**
 * 404 Handler for undefined routes
 */
const notFoundHandler = (req, res, next) => {
  return res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Centralized Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('[Error Details]:', err);

  // PostgreSQL / SQLite Unique Constraint Violation
  if (err.code === '23505' || (err.message && err.message.includes('UNIQUE constraint failed'))) {
    let field = 'record';
    if (err.message.includes('users.email') || (err.detail && err.detail.includes('email'))) {
      field = 'Email';
      return errorResponse(res, 'An account with this email address already exists.', { email: 'Email address is already in use.' }, 409);
    }
    if (err.message.includes('stores.email') || (err.detail && err.detail.includes('email'))) {
      field = 'Store Email';
      return errorResponse(res, 'A store with this email address already exists.', { email: 'Store email address is already in use.' }, 409);
    }
    if (err.message.includes('unique_user_store_rating') || err.message.includes('ratings.user_id, ratings.store_id')) {
      return errorResponse(res, 'You have already submitted a rating for this store. Please modify your existing rating instead.', null, 409);
    }
    return errorResponse(res, `A duplicate ${field} was detected.`, null, 409);
  }

  // PostgreSQL / SQLite Foreign Key Constraint Violation
  if (err.code === '23503' || (err.message && err.message.includes('FOREIGN KEY constraint failed'))) {
    return errorResponse(res, 'Referenced user or store record does not exist.', null, 400);
  }

  // JWT Specific Errors
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Invalid authentication token. Please log in again.', null, 401);
  }
  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 'Session expired. Please log in again.', null, 401);
  }

  // Custom Application Errors
  const statusCode = err.statusCode || 500;
  const message = err.isOperational || config.nodeEnv === 'development' 
    ? err.message 
    : 'An unexpected internal server error occurred. Please try again later.';

  return errorResponse(res, message, err.errors || null, statusCode);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
