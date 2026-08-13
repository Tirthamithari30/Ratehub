/**
 * Validation rules matching exact company requirements
 */

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[^a-zA-Z0-9\s]/; // any non-alphanumeric special character

/**
 * Validate User Name: 20 - 60 characters
 */
const validateName = (name) => {
  if (typeof name !== 'string') return 'Name is required and must be text.';
  const trimmed = name.trim();
  if (trimmed.length < 20 || trimmed.length > 60) {
    return 'Name must be between 20 and 60 characters long.';
  }
  return null;
};

/**
 * Validate Address: Max 400 characters
 */
const validateAddress = (address) => {
  if (typeof address !== 'string' || address.trim().length === 0) {
    return 'Address is required.';
  }
  if (address.trim().length > 400) {
    return 'Address cannot exceed 400 characters.';
  }
  return null;
};

/**
 * Validate Password: 8 - 16 characters, >= 1 uppercase, >= 1 special character
 */
const validatePassword = (password) => {
  if (typeof password !== 'string') return 'Password is required.';
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return 'Password must contain at least one special character.';
  }
  return null;
};

/**
 * Validate Email Address
 */
const validateEmail = (email) => {
  if (typeof email !== 'string' || email.trim().length === 0) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Please provide a valid email address.';
  }
  return null;
};

/**
 * Validate Rating Value (1 - 5)
 */
const validateRating = (rating) => {
  const numeric = parseInt(rating, 10);
  if (isNaN(numeric) || numeric < 1 || numeric > 5) {
    return 'Rating must be an integer between 1 and 5.';
  }
  return null;
};

/**
 * Validate Store Name
 */
const validateStoreName = (name) => {
  if (typeof name !== 'string' || name.trim().length === 0) {
    return 'Store name is required.';
  }
  const trimmed = name.trim();
  if (trimmed.length < 3 || trimmed.length > 60) {
    return 'Store name must be between 3 and 60 characters.';
  }
  return null;
};

/**
 * Validate User Role
 */
const validateRole = (role) => {
  const validRoles = ['admin', 'user', 'owner'];
  if (!validRoles.includes(role)) {
    return `Role must be one of: ${validRoles.join(', ')}.`;
  }
  return null;
};

/**
 * Middleware factory for validating registration
 */
const validateRegistrationBody = (req, res, next) => {
  const { name, email, address, password, confirmPassword } = req.body;
  const errors = {};

  const nameError = validateName(name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const addressError = validateAddress(address);
  if (addressError) errors.address = addressError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please check your inputs.',
      errors,
    });
  }

  next();
};

/**
 * Middleware factory for validating login
 */
const validateLoginBody = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!password) {
    errors.password = 'Password is required.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid credentials provided.',
      errors,
    });
  }

  next();
};

/**
 * Middleware factory for admin user creation
 */
const validateCreateUserBody = (req, res, next) => {
  const { name, email, password, address, role } = req.body;
  const errors = {};

  const nameError = validateName(name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  const addressError = validateAddress(address);
  if (addressError) errors.address = addressError;

  const roleError = validateRole(role);
  if (roleError) errors.role = roleError;

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    });
  }

  next();
};

/**
 * Middleware factory for store creation
 */
const validateCreateStoreBody = (req, res, next) => {
  const { name, email, address } = req.body;
  const errors = {};

  const nameError = validateStoreName(name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const addressError = validateAddress(address);
  if (addressError) errors.address = addressError;

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    });
  }

  next();
};

/**
 * Middleware factory for submitting rating
 */
const validateRatingBody = (req, res, next) => {
  const { rating } = req.body;
  const errors = {};

  const ratingError = validateRating(rating);
  if (ratingError) errors.rating = ratingError;

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid rating value.',
      errors,
    });
  }

  next();
};

/**
 * Middleware for updating password
 */
const validatePasswordUpdateBody = (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const errors = {};

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required.';
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) errors.newPassword = passwordError;

  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    errors.confirmPassword = 'New passwords do not match.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Password validation failed.',
      errors,
    });
  }

  next();
};

module.exports = {
  validateName,
  validateAddress,
  validatePassword,
  validateEmail,
  validateRating,
  validateStoreName,
  validateRole,
  validateRegistrationBody,
  validateLoginBody,
  validateCreateUserBody,
  validateCreateStoreBody,
  validateRatingBody,
  validatePasswordUpdateBody,
};
