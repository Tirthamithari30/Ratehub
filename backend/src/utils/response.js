/**
 * Standard API Response utilities
 */

const successResponse = (res, data = null, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const errorResponse = (res, message = 'An error occurred', errors = null, statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

const paginatedResponse = (res, items = [], pagination = {}, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data: {
      items,
      pagination: {
        page: parseInt(pagination.page || 1, 10),
        limit: parseInt(pagination.limit || 10, 10),
        totalItems: parseInt(pagination.totalItems || 0, 10),
        totalPages: Math.ceil((pagination.totalItems || 0) / (pagination.limit || 10)) || 1,
      },
    },
  });
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse,
};
