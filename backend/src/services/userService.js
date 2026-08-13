const { query } = require('../database/db');
const { hashPassword, sanitizeUser } = require('../utils/auth');

class UserService {
  /**
   * Get paginated users with search, role filter, and sorting
   */
  async getAllUsers({ search = '', role = '', sortBy = 'created_at', sortOrder = 'DESC', page = 1, limit = 10 }) {
    const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const validSortColumns = {
      name: 'u.name',
      email: 'u.email',
      address: 'u.address',
      role: 'u.role',
      created_at: 'u.created_at',
    };

    const sortColumn = validSortColumns[sortBy.toLowerCase()] || 'u.created_at';
    const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const conditions = [];
    const params = [];

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      const pIdx = params.length;
      conditions.push(`(LOWER(u.name) LIKE $${pIdx} OR LOWER(u.email) LIKE $${pIdx} OR LOWER(u.address) LIKE $${pIdx})`);
    }

    if (role && role.trim().length > 0 && role !== 'all') {
      params.push(role.trim().toLowerCase());
      const pIdx = params.length;
      conditions.push(`u.role = $${pIdx}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total Count
    const countSql = `SELECT COUNT(*) as total FROM users u ${whereClause}`;
    const countRes = await query(countSql, params);
    const totalItems = parseInt(countRes.rows[0]?.total || 0, 10);

    // Fetch Data
    const dataSql = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.created_at, u.updated_at,
             s.id as store_id, s.name as store_name
      FROM users u
      LEFT JOIN stores s ON u.id = s.owner_id
      ${whereClause}
      ORDER BY ${sortColumn} ${orderDirection}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const dataParams = [...params, parseInt(limit, 10), offset];
    const dataRes = await query(dataSql, dataParams);

    return {
      users: dataRes.rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        address: row.address,
        role: row.role,
        created_at: row.created_at,
        updated_at: row.updated_at,
        store: row.store_id ? { id: row.store_id, name: row.store_name } : null,
      })),
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalItems,
      },
    };
  }

  /**
   * Admin creates a new user
   */
  async createUser({ name, email, password, address, role }) {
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
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, name, email, address, role, created_at`,
      [name.trim(), email.toLowerCase().trim(), passwordHash, address.trim(), role.toLowerCase()]
    );

    let user = result.rows[0];
    if (!user && result.lastID) {
      const fetched = await query('SELECT id, name, email, address, role, created_at FROM users WHERE id = $1', [result.lastID]);
      user = fetched.rows[0];
    }

    return user;
  }

  /**
   * Get single user details by ID
   */
  async getUserById(id) {
    const userRes = await query('SELECT id, name, email, address, role, created_at, updated_at FROM users WHERE id = $1', [id]);
    if (userRes.rows.length === 0) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      error.isOperational = true;
      throw error;
    }

    const user = userRes.rows[0];

    // If Store Owner, attach store information and store's average rating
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

  /**
   * Get list of store owners for assigning to stores
   */
  async getAvailableStoreOwners() {
    const res = await query(
      `SELECT u.id, u.name, u.email, s.id as assigned_store_id, s.name as assigned_store_name
       FROM users u
       LEFT JOIN stores s ON u.id = s.owner_id
       WHERE u.role = 'owner'
       ORDER BY u.name ASC`
    );
    return res.rows;
  }
}

module.exports = new UserService();
