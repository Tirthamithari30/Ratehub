const { query } = require('../database/db');
const { hashPassword, comparePassword, generateToken, sanitizeUser } = require('../utils/auth');

class AuthService {
  /**
   * Register a new normal user
   */
  async register({ name, email, password, address }) {
    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      const error = new Error('An account with this email address already exists.');
      error.statusCode = 409;
      error.isOperational = true;
      throw error;
    }

    const passwordHash = await hashPassword(password);
    const result = await query(
      `INSERT INTO users (name, email, password_hash, address, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'user', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), email.toLowerCase().trim(), passwordHash, address.trim()]
    );

    // If SQLite, result might not return RETURNING in older syntax, handle both:
    let user = result.rows[0];
    if (!user && result.lastID) {
      const fetched = await query('SELECT id, name, email, address, role, created_at FROM users WHERE id = $1', [result.lastID]);
      user = fetched.rows[0];
    }

    const token = generateToken(user);
    return { user, token };
  }

  /**
   * Unified login for Admin, Normal User, and Store Owner
   */
  async login({ email, password }) {
    const userRes = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (userRes.rows.length === 0) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      error.isOperational = true;
      throw error;
    }

    const user = userRes.rows[0];
    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      error.isOperational = true;
      throw error;
    }

    const safeUser = sanitizeUser(user);

    // If Store Owner, attach store information
    if (user.role === 'owner') {
      const storeRes = await query('SELECT id, name, email, address FROM stores WHERE owner_id = $1', [user.id]);
      if (storeRes.rows.length > 0) {
        safeUser.store = storeRes.rows[0];
      }
    }

    const token = generateToken(safeUser);
    return { user: safeUser, token };
  }

  /**
   * Change user password
   */
  async changePassword(userId, { currentPassword, newPassword }) {
    const userRes = await query('SELECT * FROM users WHERE id = $1', [userId]);
    if (userRes.rows.length === 0) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      error.isOperational = true;
      throw error;
    }

    const user = userRes.rows[0];
    const isMatch = await comparePassword(currentPassword, user.password_hash);
    if (!isMatch) {
      const error = new Error('Current password is incorrect.');
      error.statusCode = 400;
      error.isOperational = true;
      throw error;
    }

    const newHash = await hashPassword(newPassword);
    await query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newHash, userId]
    );

    return { message: 'Password updated successfully.' };
  }

  /**
   * Get current authenticated user profile
   */
  async getProfile(userId) {
    const userRes = await query('SELECT id, name, email, address, role, created_at, updated_at FROM users WHERE id = $1', [userId]);
    if (userRes.rows.length === 0) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      error.isOperational = true;
      throw error;
    }

    const user = userRes.rows[0];
    if (user.role === 'owner') {
      const storeRes = await query(
        `SELECT s.id, s.name, s.email, s.address,
                COALESCE(ROUND(AVG(r.rating), 1), 0.0) as average_rating,
                COUNT(r.id) as total_ratings
         FROM stores s
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.owner_id = $1
         GROUP BY s.id, s.name, s.email, s.address`,
        [user.id]
      );
      if (storeRes.rows.length > 0) {
        user.store = storeRes.rows[0];
      }
    }

    return user;
  }
}

module.exports = new AuthService();
