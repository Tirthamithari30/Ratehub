const { query } = require('../database/db');

class DashboardService {
  /**
   * Admin dashboard statistics and analytics
   */
  async getAdminDashboardStats() {
    // 1. Total users
    const usersCountRes = await query('SELECT COUNT(*) as total FROM users');
    const totalUsers = parseInt(usersCountRes.rows[0]?.total || 0, 10);

    // 2. Total stores
    const storesCountRes = await query('SELECT COUNT(*) as total FROM stores');
    const totalStores = parseInt(storesCountRes.rows[0]?.total || 0, 10);

    // 3. Total ratings
    const ratingsCountRes = await query('SELECT COUNT(*) as total FROM ratings');
    const totalRatings = parseInt(ratingsCountRes.rows[0]?.total || 0, 10);

    // 4. Overall system average rating
    const avgRatingRes = await query('SELECT COALESCE(ROUND(AVG(rating), 1), 0.0) as average FROM ratings');
    const systemAverageRating = parseFloat(avgRatingRes.rows[0]?.average || 0);

    // 5. Users by role breakdown
    const roleBreakdownRes = await query('SELECT role, COUNT(*) as count FROM users GROUP BY role');
    const roleStats = { admin: 0, user: 0, owner: 0 };
    roleBreakdownRes.rows.forEach((r) => {
      roleStats[r.role] = parseInt(r.count, 10);
    });

    // 6. Recent ratings activity
    const recentRatingsRes = await query(`
      SELECT r.id, r.rating, r.comment, r.created_at,
             u.name as user_name, u.email as user_email,
             s.name as store_name, s.id as store_id
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      ORDER BY r.created_at DESC
      LIMIT 6
    `);

    // 7. Top rated stores
    const topStoresRes = await query(`
      SELECT s.id, s.name, s.email, s.address,
             COALESCE(ROUND(AVG(r.rating), 1), 0.0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id, s.name, s.email, s.address
      ORDER BY average_rating DESC, total_ratings DESC
      LIMIT 5
    `);

    return {
      overview: {
        totalUsers,
        totalStores,
        totalRatings,
        systemAverageRating,
        roleStats,
      },
      recentRatings: recentRatingsRes.rows.map((row) => ({
        id: row.id,
        rating: row.rating,
        comment: row.comment,
        createdAt: row.created_at,
        userName: row.user_name,
        userEmail: row.user_email,
        storeId: row.store_id,
        storeName: row.store_name,
      })),
      topStores: topStoresRes.rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        address: row.address,
        averageRating: parseFloat(row.average_rating) || 0,
        totalRatings: parseInt(row.total_ratings, 10) || 0,
      })),
    };
  }

  /**
   * Store Owner dashboard: store details, average rating, rating distribution, and raters list
   */
  async getStoreOwnerDashboard(ownerUserId, { page = 1, limit = 10, search = '', sortBy = 'created_at', sortOrder = 'DESC' } = {}) {
    // 1. Find store owned by ownerUserId
    const storeRes = await query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(ROUND(AVG(r.rating), 1), 0.0) as average_rating,
              COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1
       GROUP BY s.id, s.name, s.email, s.address, s.created_at`,
      [ownerUserId]
    );

    if (storeRes.rows.length === 0) {
      return {
        hasStore: false,
        store: null,
        message: 'No store is currently assigned to your account. Please contact the administrator.',
      };
    }

    const store = storeRes.rows[0];
    const storeId = store.id;
    const totalRatings = parseInt(store.total_ratings, 10) || 0;

    // 2. Rating distribution (5★ to 1★)
    const distRes = await query(
      `SELECT rating, COUNT(*) as count
       FROM ratings
       WHERE store_id = $1
       GROUP BY rating
       ORDER BY rating DESC`,
      [storeId]
    );

    const distMap = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    distRes.rows.forEach((r) => {
      distMap[r.rating] = parseInt(r.count, 10);
    });

    const distribution = [5, 4, 3, 2, 1].map((stars) => {
      const count = distMap[stars] || 0;
      const percentage = totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;
      return { stars, count, percentage };
    });

    // 3. Paginated raters list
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

    // Total count of raters for pagination
    const countSql = `
      SELECT COUNT(*) as total
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      ${whereClause}
    `;
    const countRes = await query(countSql, params);
    const totalRaters = parseInt(countRes.rows[0]?.total || 0, 10);

    // Fetch raters
    const ratersSql = `
      SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at,
             u.id as user_id, u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      ${whereClause}
      ORDER BY ${sortColumn} ${orderDirection}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const ratersParams = [...params, parseInt(limit, 10), offset];
    const ratersRes = await query(ratersSql, ratersParams);

    return {
      hasStore: true,
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: parseFloat(store.average_rating) || 0,
        totalRatings,
        createdAt: store.created_at,
      },
      distribution,
      raters: ratersRes.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        userName: row.user_name,
        userEmail: row.user_email,
        rating: row.rating,
        comment: row.comment,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalItems: totalRaters,
      },
    };
  }

  /**
   * Public statistics for landing page
   */
  async getPublicLandingStats() {
    const storesRes = await query('SELECT COUNT(*) as count FROM stores');
    const usersRes = await query("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
    const ratingsRes = await query('SELECT COUNT(*) as count FROM ratings');

    // Featured stores with highest rating
    const featuredStoresRes = await query(`
      SELECT s.id, s.name, s.address,
             COALESCE(ROUND(AVG(r.rating), 1), 0.0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id, s.name, s.address
      HAVING COUNT(r.id) > 0
      ORDER BY average_rating DESC, total_ratings DESC
      LIMIT 3
    `);

    return {
      totalStores: parseInt(storesRes.rows[0]?.count || 0, 10),
      activeUsers: parseInt(usersRes.rows[0]?.count || 0, 10),
      totalRatings: parseInt(ratingsRes.rows[0]?.count || 0, 10),
      featuredStores: featuredStoresRes.rows.map((row) => ({
        id: row.id,
        name: row.name,
        address: row.address,
        averageRating: parseFloat(row.average_rating) || 0,
        totalRatings: parseInt(row.total_ratings, 10) || 0,
      })),
    };
  }
}

module.exports = new DashboardService();
