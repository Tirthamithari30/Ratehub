const { query } = require('../database/db');

class StoreService {
  /**
   * Get all stores with search, filter, sort, rating aggregations, and user's submitted rating
   */
  async getAllStores({
    search = '',
    minRating = 0,
    sortBy = 'created_at',
    sortOrder = 'DESC',
    page = 1,
    limit = 10,
    currentUserId = null,
  }) {
    const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const validSortColumns = {
      name: 's.name',
      email: 's.email',
      address: 's.address',
      rating: 'average_rating',
      created_at: 's.created_at',
    };

    const sortColumn = validSortColumns[sortBy.toLowerCase()] || 's.created_at';
    const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const conditions = [];
    const params = [];

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      const pIdx = params.length;
      conditions.push(`(LOWER(s.name) LIKE $${pIdx} OR LOWER(s.email) LIKE $${pIdx} OR LOWER(s.address) LIKE $${pIdx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Subquery / aggregation for ratings and current user's rating
    const currentUserParamIndex = params.length + 1;
    params.push(currentUserId || -1);

    const baseQuery = `
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = $${currentUserParamIndex}
      ${whereClause}
      GROUP BY s.id, s.name, s.email, s.address, s.owner_id, s.created_at, s.updated_at, u.name, u.email, ur.rating, ur.comment
    `;

    // Having clause if minRating is specified
    let havingClause = '';
    const numericMinRating = parseFloat(minRating);
    if (!isNaN(numericMinRating) && numericMinRating > 0) {
      havingClause = `HAVING COALESCE(ROUND(AVG(r.rating), 1), 0.0) >= ${numericMinRating}`;
    }

    // Count query
    const countSql = `
      SELECT COUNT(*) as total FROM (
        SELECT s.id
        ${baseQuery}
        ${havingClause}
      ) as sub
    `;
    const countRes = await query(countSql, params);
    const totalItems = parseInt(countRes.rows[0]?.total || 0, 10);

    // Data query
    const dataSql = `
      SELECT s.id, s.name, s.email, s.address, s.owner_id, s.created_at, s.updated_at,
             u.name as owner_name, u.email as owner_email,
             COALESCE(ROUND(AVG(r.rating), 1), 0.0) as average_rating,
             COUNT(r.id) as total_ratings,
             ur.rating as user_rating,
             ur.comment as user_comment
      ${baseQuery}
      ${havingClause}
      ORDER BY ${sortColumn} ${orderDirection}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const dataParams = [...params, parseInt(limit, 10), offset];
    const dataRes = await query(dataSql, dataParams);

    return {
      stores: dataRes.rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        address: row.address,
        ownerId: row.owner_id,
        ownerName: row.owner_name,
        ownerEmail: row.owner_email,
        averageRating: parseFloat(row.average_rating) || 0,
        totalRatings: parseInt(row.total_ratings, 10) || 0,
        userRating: row.user_rating !== null ? parseInt(row.user_rating, 10) : null,
        userComment: row.user_comment || null,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalItems,
      },
    };
  }

  /**
   * Get single store details with complete rating distribution
   */
  async getStoreById(id, currentUserId = null) {
    const storeSql = `
      SELECT s.id, s.name, s.email, s.address, s.owner_id, s.created_at, s.updated_at,
             u.name as owner_name, u.email as owner_email,
             COALESCE(ROUND(AVG(r.rating), 1), 0.0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.id = $1
      GROUP BY s.id, s.name, s.email, s.address, s.owner_id, s.created_at, s.updated_at, u.name, u.email
    `;

    const storeRes = await query(storeSql, [id]);
    if (storeRes.rows.length === 0) {
      const error = new Error('Store not found.');
      error.statusCode = 404;
      error.isOperational = true;
      throw error;
    }

    const store = storeRes.rows[0];

    // Check user's rating if authenticated
    let userRating = null;
    let userComment = null;
    if (currentUserId) {
      const userRatingRes = await query(
        'SELECT rating, comment, updated_at FROM ratings WHERE store_id = $1 AND user_id = $2',
        [id, currentUserId]
      );
      if (userRatingRes.rows.length > 0) {
        userRating = userRatingRes.rows[0].rating;
        userComment = userRatingRes.rows[0].comment;
      }
    }

    // Rating distribution (counts for 1, 2, 3, 4, 5 stars)
    const distSql = `
      SELECT rating, COUNT(*) as count
      FROM ratings
      WHERE store_id = $1
      GROUP BY rating
      ORDER BY rating DESC
    `;
    const distRes = await query(distSql, [id]);
    
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    const totalRatings = parseInt(store.total_ratings, 10) || 0;

    distRes.rows.forEach((row) => {
      distribution[row.rating] = parseInt(row.count, 10);
    });

    const distributionWithPercentages = [5, 4, 3, 2, 1].map((stars) => {
      const count = distribution[stars] || 0;
      const percentage = totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;
      return {
        stars,
        count,
        percentage,
      };
    });

    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.owner_id,
      ownerName: store.owner_name,
      ownerEmail: store.owner_email,
      averageRating: parseFloat(store.average_rating) || 0,
      totalRatings,
      userRating,
      userComment,
      distribution: distributionWithPercentages,
      createdAt: store.created_at,
      updatedAt: store.updated_at,
    };
  }

  /**
   * Admin creates a store
   */
  async createStore({ name, email, address, ownerId = null }) {
    const existing = await query('SELECT id FROM stores WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      const error = new Error('A store with this email address already exists.');
      error.statusCode = 409;
      error.isOperational = true;
      throw error;
    }

    let parsedOwnerId = ownerId ? parseInt(ownerId, 10) : null;
    if (parsedOwnerId) {
      const ownerRes = await query("SELECT id, role FROM users WHERE id = $1 AND role = 'owner'", [parsedOwnerId]);
      if (ownerRes.rows.length === 0) {
        const error = new Error('Selected store owner is invalid or does not have the Store Owner role.');
        error.statusCode = 400;
        error.isOperational = true;
        throw error;
      }
    }

    const result = await query(
      `INSERT INTO stores (name, email, address, owner_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, name, email, address, owner_id, created_at`,
      [name.trim(), email.toLowerCase().trim(), address.trim(), parsedOwnerId]
    );

    let store = result.rows[0];
    if (!store && result.lastID) {
      const fetched = await query('SELECT id, name, email, address, owner_id, created_at FROM stores WHERE id = $1', [result.lastID]);
      store = fetched.rows[0];
    }

    return store;
  }

  /**
   * Delete store (Admin only)
   */
  async deleteStore(id) {
    const res = await query('DELETE FROM stores WHERE id = $1', [id]);
    if (res.rowCount === 0) {
      const error = new Error('Store not found.');
      error.statusCode = 404;
      error.isOperational = true;
      throw error;
    }
    return { message: 'Store deleted successfully.' };
  }
}

module.exports = new StoreService();
