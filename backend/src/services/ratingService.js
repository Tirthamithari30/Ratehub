const { query } = require('../database/db');

class RatingService {
  /**
   * Submit or Modify Rating for a Store
   * Enforces 1 rating per user per store by updating existing or inserting new.
   */
  async submitOrUpdateRating(userId, storeId, { rating, comment = null }) {
    const numericRating = parseInt(rating, 10);
    if (numericRating < 1 || numericRating > 5) {
      const error = new Error('Rating must be between 1 and 5 stars.');
      error.statusCode = 400;
      error.isOperational = true;
      throw error;
    }

    // Verify store exists
    const storeRes = await query('SELECT id, name FROM stores WHERE id = $1', [storeId]);
    if (storeRes.rows.length === 0) {
      const error = new Error('Store not found.');
      error.statusCode = 404;
      error.isOperational = true;
      throw error;
    }

    // Check if user already rated this store
    const existing = await query(
      'SELECT id, rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    let isUpdate = false;
    let ratingRecord;

    if (existing.rows.length > 0) {
      // Modify existing rating
      isUpdate = true;
      const updateRes = await query(
        `UPDATE ratings
         SET rating = $1, comment = $2, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $3 AND store_id = $4
         RETURNING id, user_id, store_id, rating, comment, updated_at`,
        [numericRating, comment, userId, storeId]
      );
      ratingRecord = updateRes.rows[0];
      if (!ratingRecord) {
        const fetched = await query('SELECT * FROM ratings WHERE user_id = $1 AND store_id = $2', [userId, storeId]);
        ratingRecord = fetched.rows[0];
      }
    } else {
      // Insert new rating
      const insertRes = await query(
        `INSERT INTO ratings (user_id, store_id, rating, comment, created_at, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         RETURNING id, user_id, store_id, rating, comment, created_at, updated_at`,
        [userId, storeId, numericRating, comment]
      );
      ratingRecord = insertRes.rows[0];
      if (!ratingRecord && insertRes.lastID) {
        const fetched = await query('SELECT * FROM ratings WHERE id = $1', [insertRes.lastID]);
        ratingRecord = fetched.rows[0];
      }
    }

    // Calculate new store statistics
    const statsRes = await query(
      `SELECT COALESCE(ROUND(AVG(rating), 1), 0.0) as average_rating,
              COUNT(id) as total_ratings
       FROM ratings
       WHERE store_id = $1`,
      [storeId]
    );

    return {
      isUpdate,
      rating: ratingRecord,
      storeStats: {
        averageRating: parseFloat(statsRes.rows[0]?.average_rating || 0),
        totalRatings: parseInt(statsRes.rows[0]?.total_ratings || 0, 10),
      },
      message: isUpdate ? 'Rating updated successfully.' : 'Rating submitted successfully.',
    };
  }

  /**
   * Delete rating
   */
  async deleteRating(userId, storeId) {
    const res = await query(
      'DELETE FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (res.rowCount === 0) {
      const error = new Error('Rating not found.');
      error.statusCode = 404;
      error.isOperational = true;
      throw error;
    }

    // Calculate new store statistics
    const statsRes = await query(
      `SELECT COALESCE(ROUND(AVG(rating), 1), 0.0) as average_rating,
              COUNT(id) as total_ratings
       FROM ratings
       WHERE store_id = $1`,
      [storeId]
    );

    return {
      message: 'Rating removed successfully.',
      storeStats: {
        averageRating: parseFloat(statsRes.rows[0]?.average_rating || 0),
        totalRatings: parseInt(statsRes.rows[0]?.total_ratings || 0, 10),
      },
    };
  }

  /**
   * Get all ratings for a store (with user info)
   */
  async getStoreRatings(storeId, { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC', search = '' }) {
    const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const validSortColumns = {
      user_name: 'u.name',
      user_email: 'u.email',
      rating: 'r.rating',
      created_at: 'r.created_at',
      updated_at: 'r.updated_at',
    };

    const sortColumn = validSortColumns[sortBy.toLowerCase()] || 'r.created_at';
    const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const conditions = ['r.store_id = $1'];
    const params = [storeId];

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      const pIdx = params.length;
      conditions.push(`(LOWER(u.name) LIKE $${pIdx} OR LOWER(u.email) LIKE $${pIdx})`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    // Total Count
    const countSql = `
      SELECT COUNT(*) as total
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      ${whereClause}
    `;
    const countRes = await query(countSql, params);
    const totalItems = parseInt(countRes.rows[0]?.total || 0, 10);

    // Fetch Ratings
    const dataSql = `
      SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
             u.id as user_id, u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      ${whereClause}
      ORDER BY ${sortColumn} ${orderDirection}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const dataParams = [...params, parseInt(limit, 10), offset];
    const dataRes = await query(dataSql, dataParams);

    return {
      ratings: dataRes.rows.map((row) => ({
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        user: {
          id: row.user_id,
          name: row.user_name,
          email: row.user_email,
        },
      })),
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalItems,
      },
    };
  }

  /**
   * Get all ratings submitted by a user
   */
  async getUserRatings(userId) {
    const dataSql = `
      SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
             s.id as store_id, s.name as store_name, s.address as store_address,
             COALESCE(ROUND(AVG(all_r.rating), 1), 0.0) as store_average_rating
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      LEFT JOIN ratings all_r ON s.id = all_r.store_id
      WHERE r.user_id = $1
      GROUP BY r.id, r.rating, r.comment, r.created_at, r.updated_at, s.id, s.name, s.address
      ORDER BY r.updated_at DESC
    `;

    const res = await query(dataSql, [userId]);
    return res.rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      store: {
        id: row.store_id,
        name: row.store_name,
        address: row.store_address,
        averageRating: parseFloat(row.store_average_rating) || 0,
      },
    }));
  }
}

module.exports = new RatingService();
