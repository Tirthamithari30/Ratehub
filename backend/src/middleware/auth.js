const { verifyToken, sanitizeUser } = require('../utils/auth');
const { query } = require('../database/db');

/**
 * Authentication middleware to verify JWT and attach current user to req.user
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token missing or invalid. Please sign in.',
      });
    }

    const token = authHeader.split(' ')[1];
    let decoded;

    try {
      decoded = verifyToken(token);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid token. Please sign in again.',
      });
    }

    // Lookup user in database
    const userRes = await query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    if (userRes.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or has been removed.',
      });
    }

    const user = userRes.rows[0];
    req.user = sanitizeUser(user);
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional authentication middleware (does not reject if no token, but populates req.user if present)
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = verifyToken(token);
        const userRes = await query('SELECT * FROM users WHERE id = $1', [decoded.id]);
        if (userRes.rows.length > 0) {
          req.user = sanitizeUser(userRes.rows[0]);
        }
      } catch (e) {
        // Token invalid, proceed as guest
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  authenticate,
  optionalAuth,
};
