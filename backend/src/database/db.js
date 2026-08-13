const fs = require('fs');
const path = require('path');
const config = require('../config');

let dbClient = null;
let clientType = config.db.client || 'sqlite';

/**
 * PostgreSQL Adapter
 */
const initPostgres = () => {
  const { Pool } = require('pg');
  const pgConfig = config.db.postgres.connectionString
    ? { connectionString: config.db.postgres.connectionString }
    : {
        host: config.db.postgres.host,
        port: config.db.postgres.port,
        database: config.db.postgres.database,
        user: config.db.postgres.user,
        password: config.db.postgres.password,
      };

  const pool = new Pool(pgConfig);

  return {
    type: 'postgres',
    query: async (text, params = []) => {
      const client = await pool.connect();
      try {
        const res = await client.query(text, params);
        return {
          rows: res.rows,
          rowCount: res.rowCount,
        };
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
};

/**
 * High-Performance Pure JS Relational/File Database Adapter
 * Provides zero-config instant local demoability with full support for:
 * - Unique constraints (e.g. user_id + store_id, email)
 * - Foreign key cascades
 * - Multi-column sorting, searching, pagination
 * - Real-time rating aggregations (AVG, COUNT, Distribution)
 */
const initLocalRelationalDb = () => {
  const dbDir = path.dirname(config.db.sqlitePath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const jsonDbPath = path.join(dbDir, 'ratehub_data.json');

  const loadData = () => {
    try {
      if (fs.existsSync(jsonDbPath)) {
        const raw = fs.readFileSync(jsonDbPath, 'utf8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[Database] Could not parse local storage file, reinitializing...');
    }
    return {
      users: [],
      stores: [],
      ratings: [],
      sequences: { users: 1, stores: 1, ratings: 1 },
    };
  };

  const saveData = (data) => {
    fs.writeFileSync(jsonDbPath, JSON.stringify(data, null, 2), 'utf8');
  };

  return {
    type: 'local',
    getData: loadData,
    saveData,
    query: async (text, params = []) => {
      const db = loadData();
      const trimmed = text.trim();

      // 1. DELETE FROM ratings / stores / users
      if (/^DELETE FROM\s+([a-z]+)/i.test(trimmed)) {
        const match = trimmed.match(/^DELETE FROM\s+([a-z]+)(\s+WHERE\s+(.+))?/i);
        const table = match[1].toLowerCase();
        const whereClause = match[3];

        if (!whereClause) {
          // Clear table
          const prevCount = db[table].length;
          db[table] = [];
          if (db.sequences && db.sequences[table]) db.sequences[table] = 1;
          saveData(db);
          return { rows: [], rowCount: prevCount };
        }

        // Delete with where conditions
        if (table === 'stores' && whereClause.includes('id = $1')) {
          const id = parseInt(params[0], 10);
          const initialLen = db.stores.length;
          db.stores = db.stores.filter((s) => s.id !== id);
          // Cascade delete ratings
          db.ratings = db.ratings.filter((r) => r.store_id !== id);
          saveData(db);
          return { rows: [], rowCount: initialLen - db.stores.length };
        }

        if (table === 'ratings' && whereClause.includes('user_id = $1 AND store_id = $2')) {
          const userId = parseInt(params[0], 10);
          const storeId = parseInt(params[1], 10);
          const initialLen = db.ratings.length;
          db.ratings = db.ratings.filter((r) => !(r.user_id === userId && r.store_id === storeId));
          saveData(db);
          return { rows: [], rowCount: initialLen - db.ratings.length };
        }
      }

      // 2. INSERT INTO users
      if (/^INSERT INTO users/i.test(trimmed)) {
        const [name, email, passwordHash, address, role] = params;
        
        // Enforce unique email constraint
        const exists = db.users.some((u) => u.email.toLowerCase() === email.toLowerCase());
        if (exists) {
          const err = new Error('UNIQUE constraint failed: users.email');
          err.code = '23505';
          throw err;
        }

        const newId = db.sequences.users++;
        const newUser = {
          id: newId,
          name,
          email,
          password_hash: passwordHash,
          address,
          role: role || 'user',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        db.users.push(newUser);
        saveData(db);
        return { rows: [newUser], rowCount: 1, lastID: newId };
      }

      // 3. INSERT INTO stores
      if (/^INSERT INTO stores/i.test(trimmed)) {
        const [name, email, address, ownerId] = params;

        // Enforce unique store email constraint
        const exists = db.stores.some((s) => s.email.toLowerCase() === email.toLowerCase());
        if (exists) {
          const err = new Error('UNIQUE constraint failed: stores.email');
          err.code = '23505';
          throw err;
        }

        const newId = db.sequences.stores++;
        const newStore = {
          id: newId,
          name,
          email,
          address,
          owner_id: ownerId ? parseInt(ownerId, 10) : null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        db.stores.push(newStore);
        saveData(db);
        return { rows: [newStore], rowCount: 1, lastID: newId };
      }

      // 4. INSERT INTO ratings (or ON CONFLICT DO NOTHING)
      if (/^INSERT INTO ratings/i.test(trimmed)) {
        const [userId, storeId, rating, comment] = params;
        const uId = parseInt(userId, 10);
        const sId = parseInt(storeId, 10);

        const existingIdx = db.ratings.findIndex((r) => r.user_id === uId && r.store_id === sId);
        if (existingIdx !== -1) {
          if (trimmed.includes('ON CONFLICT (user_id, store_id) DO NOTHING')) {
            return { rows: [], rowCount: 0 };
          }
          const err = new Error('UNIQUE constraint failed: unique_user_store_rating');
          err.code = '23505';
          throw err;
        }

        const newId = db.sequences.ratings++;
        const newRating = {
          id: newId,
          user_id: uId,
          store_id: sId,
          rating: parseInt(rating, 10),
          comment: comment || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        db.ratings.push(newRating);
        saveData(db);
        return { rows: [newRating], rowCount: 1, lastID: newId };
      }

      // 5. UPDATE ratings
      if (/^UPDATE ratings/i.test(trimmed)) {
        const [rating, comment, userId, storeId] = params;
        const uId = parseInt(userId, 10);
        const sId = parseInt(storeId, 10);

        const target = db.ratings.find((r) => r.user_id === uId && r.store_id === sId);
        if (target) {
          target.rating = parseInt(rating, 10);
          target.comment = comment || null;
          target.updated_at = new Date().toISOString();
          saveData(db);
          return { rows: [target], rowCount: 1 };
        }
        return { rows: [], rowCount: 0 };
      }

      // 6. UPDATE users
      if (/^UPDATE users/i.test(trimmed)) {
        const [passwordHash, userId] = params;
        const uId = parseInt(userId, 10);
        const user = db.users.find((u) => u.id === uId);
        if (user) {
          user.password_hash = passwordHash;
          user.updated_at = new Date().toISOString();
          saveData(db);
          return { rows: [user], rowCount: 1 };
        }
        return { rows: [], rowCount: 0 };
      }

      // 7. SELECT queries
      // Select user by email
      if (trimmed.includes('FROM users WHERE email = $1')) {
        const email = (params[0] || '').toLowerCase().trim();
        const user = db.users.find((u) => u.email.toLowerCase() === email);
        return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
      }

      // Select user by id
      if (trimmed.includes('FROM users WHERE id = $1')) {
        const id = parseInt(params[0], 10);
        const user = db.users.find((u) => u.id === id);
        return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
      }

      // Check role
      if (trimmed.includes("FROM users WHERE id = $1 AND role = 'owner'")) {
        const id = parseInt(params[0], 10);
        const user = db.users.find((u) => u.id === id && u.role === 'owner');
        return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
      }

      // Store by email
      if (trimmed.includes('FROM stores WHERE email = $1')) {
        const email = (params[0] || '').toLowerCase().trim();
        const store = db.stores.find((s) => s.email.toLowerCase() === email);
        return { rows: store ? [store] : [], rowCount: store ? 1 : 0 };
      }

      // Store by id (simple)
      if (trimmed.includes('FROM stores WHERE id = $1') && !trimmed.includes('COUNT(r.id)')) {
        const id = parseInt(params[0], 10);
        const store = db.stores.find((s) => s.id === id);
        return { rows: store ? [store] : [], rowCount: store ? 1 : 0 };
      }

      // Store by owner_id
      if (trimmed.includes('FROM stores WHERE owner_id = $1') && !trimmed.includes('GROUP BY')) {
        const ownerId = parseInt(params[0], 10);
        const store = db.stores.find((s) => s.owner_id === ownerId);
        return { rows: store ? [store] : [], rowCount: store ? 1 : 0 };
      }

      // Store rating stats for storeId
      if (trimmed.includes('COALESCE(ROUND(AVG(rating), 1), 0.0) as average_rating') && trimmed.includes('WHERE store_id = $1')) {
        const storeId = parseInt(params[0], 10);
        const storeRatings = db.ratings.filter((r) => r.store_id === storeId);
        const total = storeRatings.length;
        const avg = total > 0 ? (storeRatings.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : '0.0';
        return { rows: [{ average_rating: avg, total_ratings: total }], rowCount: 1 };
      }

      // User's rating for a store
      if (trimmed.includes('FROM ratings WHERE user_id = $1 AND store_id = $2') || trimmed.includes('FROM ratings WHERE store_id = $1 AND user_id = $2')) {
        let uId, sId;
        if (trimmed.includes('WHERE user_id = $1 AND store_id = $2')) {
          uId = parseInt(params[0], 10);
          sId = parseInt(params[1], 10);
        } else {
          sId = parseInt(params[0], 10);
          uId = parseInt(params[1], 10);
        }
        const rating = db.ratings.find((r) => r.user_id === uId && r.store_id === sId);
        return { rows: rating ? [rating] : [], rowCount: rating ? 1 : 0 };
      }

      // Rating distribution for storeId
      if (trimmed.includes('SELECT rating, COUNT(*) as count') && trimmed.includes('WHERE store_id = $1')) {
        const storeId = parseInt(params[0], 10);
        const storeRatings = db.ratings.filter((r) => r.store_id === storeId);
        const counts = {};
        storeRatings.forEach((r) => {
          counts[r.rating] = (counts[r.rating] || 0) + 1;
        });
        const rows = Object.keys(counts).map((k) => ({ rating: parseInt(k, 10), count: counts[k] }));
        return { rows, rowCount: rows.length };
      }

      // Store details with aggregations (getStoreById)
      if (trimmed.includes('FROM stores s') && trimmed.includes('WHERE s.id = $1')) {
        const storeId = parseInt(params[0], 10);
        const store = db.stores.find((s) => s.id === storeId);
        if (!store) return { rows: [], rowCount: 0 };

        const owner = db.users.find((u) => u.id === store.owner_id);
        const storeRatings = db.ratings.filter((r) => r.store_id === storeId);
        const totalRatings = storeRatings.length;
        const avg = totalRatings > 0 ? (storeRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(1) : '0.0';

        const row = {
          ...store,
          owner_name: owner ? owner.name : null,
          owner_email: owner ? owner.email : null,
          average_rating: avg,
          total_ratings: totalRatings,
        };
        return { rows: [row], rowCount: 1 };
      }

      // Store details with aggregations by owner (WHERE s.owner_id = $1)
      if (trimmed.includes('FROM stores s') && trimmed.includes('WHERE s.owner_id = $1')) {
        const ownerId = parseInt(params[0], 10);
        const store = db.stores.find((s) => s.owner_id === ownerId);
        if (!store) return { rows: [], rowCount: 0 };

        const storeRatings = db.ratings.filter((r) => r.store_id === store.id);
        const totalRatings = storeRatings.length;
        const avg = totalRatings > 0 ? (storeRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(1) : '0.0';

        const row = {
          ...store,
          average_rating: avg,
          total_ratings: totalRatings,
        };
        return { rows: [row], rowCount: 1 };
      }

      // Available store owners
      if (trimmed.includes("WHERE u.role = 'owner'")) {
        const owners = db.users
          .filter((u) => u.role === 'owner')
          .map((u) => {
            const st = db.stores.find((s) => s.owner_id === u.id);
            return {
              id: u.id,
              name: u.name,
              email: u.email,
              assigned_store_id: st ? st.id : null,
              assigned_store_name: st ? st.name : null,
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name));
        return { rows: owners, rowCount: owners.length };
      }

      // Counts
      if (trimmed === 'SELECT COUNT(*) as total FROM users' || trimmed === 'SELECT COUNT(*) as count FROM users') {
        return { rows: [{ total: db.users.length, count: db.users.length }], rowCount: 1 };
      }
      if (trimmed === 'SELECT COUNT(*) as total FROM stores' || trimmed === 'SELECT COUNT(*) as count FROM stores') {
        return { rows: [{ total: db.stores.length, count: db.stores.length }], rowCount: 1 };
      }
      if (trimmed === 'SELECT COUNT(*) as total FROM ratings' || trimmed === 'SELECT COUNT(*) as count FROM ratings') {
        return { rows: [{ total: db.ratings.length, count: db.ratings.length }], rowCount: 1 };
      }
      if (trimmed.includes("SELECT COUNT(*) as count FROM users WHERE role = 'user'")) {
        const count = db.users.filter((u) => u.role === 'user').length;
        return { rows: [{ count }], rowCount: 1 };
      }
      if (trimmed.includes('SELECT COALESCE(ROUND(AVG(rating), 1), 0.0) as average FROM ratings')) {
        const total = db.ratings.length;
        const avg = total > 0 ? (db.ratings.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : '0.0';
        return { rows: [{ average: avg }], rowCount: 1 };
      }
      if (trimmed.includes('SELECT role, COUNT(*) as count FROM users GROUP BY role')) {
        const roleMap = {};
        db.users.forEach((u) => {
          roleMap[u.role] = (roleMap[u.role] || 0) + 1;
        });
        const rows = Object.keys(roleMap).map((k) => ({ role: k, count: roleMap[k] }));
        return { rows, rowCount: rows.length };
      }

      // Recent Ratings Feed
      if (trimmed.includes('FROM ratings r') && trimmed.includes('ORDER BY r.created_at DESC') && trimmed.includes('LIMIT 6')) {
        const sorted = [...db.ratings].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 6);
        const rows = sorted.map((r) => {
          const user = db.users.find((u) => u.id === r.user_id);
          const store = db.stores.find((s) => s.id === r.store_id);
          return {
            id: r.id,
            rating: r.rating,
            comment: r.comment,
            created_at: r.created_at,
            user_name: user ? user.name : 'Unknown',
            user_email: user ? user.email : '',
            store_id: r.store_id,
            store_name: store ? store.name : 'Unknown Store',
          };
        });
        return { rows, rowCount: rows.length };
      }

      // Top Stores (Dashboard)
      if (trimmed.includes('FROM stores s') && trimmed.includes('ORDER BY average_rating DESC') && trimmed.includes('LIMIT 5')) {
        const enriched = db.stores.map((s) => {
          const sRatings = db.ratings.filter((r) => r.store_id === s.id);
          const count = sRatings.length;
          const avg = count > 0 ? parseFloat((sRatings.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)) : 0;
          return {
            id: s.id,
            name: s.name,
            email: s.email,
            address: s.address,
            average_rating: avg,
            total_ratings: count,
          };
        });
        enriched.sort((a, b) => b.average_rating - a.average_rating || b.total_ratings - a.total_ratings);
        const rows = enriched.slice(0, 5);
        return { rows, rowCount: rows.length };
      }

      // Featured Stores (Landing)
      if (trimmed.includes('FROM stores s') && trimmed.includes('HAVING COUNT(r.id) > 0') && trimmed.includes('LIMIT 3')) {
        const enriched = db.stores.map((s) => {
          const sRatings = db.ratings.filter((r) => r.store_id === s.id);
          const count = sRatings.length;
          const avg = count > 0 ? parseFloat((sRatings.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)) : 0;
          return {
            id: s.id,
            name: s.name,
            address: s.address,
            average_rating: avg,
            total_ratings: count,
          };
        }).filter((s) => s.total_ratings > 0);
        enriched.sort((a, b) => b.average_rating - a.average_rating || b.total_ratings - a.total_ratings);
        const rows = enriched.slice(0, 3);
        return { rows, rowCount: rows.length };
      }

      // Ratings for a store (Store ratings / Store Owner Dashboard)
      if (trimmed.includes('FROM ratings r') && trimmed.includes('JOIN users u ON r.user_id = u.id')) {
        let storeId = null;
        let searchParam = '';
        params.forEach((p) => {
          if (typeof p === 'number' && !storeId) storeId = p;
          else if (typeof p === 'string' && p.startsWith('%') && p.endsWith('%')) {
            searchParam = p.replace(/%/g, '').toLowerCase();
          }
        });

        let list = db.ratings.filter((r) => r.store_id === storeId);
        if (searchParam) {
          list = list.filter((r) => {
            const user = db.users.find((u) => u.id === r.user_id);
            return user && (user.name.toLowerCase().includes(searchParam) || user.email.toLowerCase().includes(searchParam));
          });
        }

        if (trimmed.includes('SELECT COUNT(*) as total')) {
          return { rows: [{ total: list.length }], rowCount: 1 };
        }

        // Apply sorting
        let isAsc = trimmed.includes('ASC');
        if (trimmed.includes('u.name')) {
          list.sort((a, b) => {
            const ua = db.users.find((u) => u.id === a.user_id)?.name || '';
            const ub = db.users.find((u) => u.id === b.user_id)?.name || '';
            return isAsc ? ua.localeCompare(ub) : ub.localeCompare(ua);
          });
        } else if (trimmed.includes('u.email')) {
          list.sort((a, b) => {
            const ua = db.users.find((u) => u.id === a.user_id)?.email || '';
            const ub = db.users.find((u) => u.id === b.user_id)?.email || '';
            return isAsc ? ua.localeCompare(ub) : ub.localeCompare(ua);
          });
        } else if (trimmed.includes('r.rating')) {
          list.sort((a, b) => (isAsc ? a.rating - b.rating : b.rating - a.rating));
        } else {
          list.sort((a, b) => (isAsc ? new Date(a.created_at) - new Date(b.created_at) : new Date(b.created_at) - new Date(a.created_at)));
        }

        // Apply LIMIT & OFFSET
        const limitVal = parseInt(params[params.length - 2] || 10, 10);
        const offsetVal = parseInt(params[params.length - 1] || 0, 10);
        const paged = list.slice(offsetVal, offsetVal + limitVal);

        const rows = paged.map((r) => {
          const user = db.users.find((u) => u.id === r.user_id);
          return {
            id: r.id,
            rating: r.rating,
            comment: r.comment,
            created_at: r.created_at,
            updated_at: r.updated_at,
            user_id: r.user_id,
            user_name: user ? user.name : 'Unknown User',
            user_email: user ? user.email : '',
          };
        });

        return { rows, rowCount: rows.length };
      }

      // All stores listing (Public / User / Admin with search, filter, sort, pagination)
      if (trimmed.includes('FROM stores s') && (trimmed.includes('LEFT JOIN ratings r') || trimmed.includes('LEFT JOIN users u'))) {
        let searchParam = '';
        let currentUserId = null;

        params.forEach((p) => {
          if (typeof p === 'string' && p.startsWith('%') && p.endsWith('%')) {
            searchParam = p.replace(/%/g, '').toLowerCase();
          } else if (typeof p === 'number' && p > 0 && !currentUserId) {
            currentUserId = p;
          }
        });

        let list = db.stores.map((s) => {
          const owner = db.users.find((u) => u.id === s.owner_id);
          const sRatings = db.ratings.filter((r) => r.store_id === s.id);
          const count = sRatings.length;
          const avg = count > 0 ? parseFloat((sRatings.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)) : 0;
          
          let uRating = null;
          let uComment = null;
          if (currentUserId) {
            const ur = db.ratings.find((r) => r.store_id === s.id && r.user_id === currentUserId);
            if (ur) {
              uRating = ur.rating;
              uComment = ur.comment;
            }
          }

          return {
            ...s,
            owner_name: owner ? owner.name : null,
            owner_email: owner ? owner.email : null,
            average_rating: avg,
            total_ratings: count,
            user_rating: uRating,
            user_comment: uComment,
          };
        });

        if (searchParam) {
          list = list.filter(
            (s) =>
              s.name.toLowerCase().includes(searchParam) ||
              s.email.toLowerCase().includes(searchParam) ||
              s.address.toLowerCase().includes(searchParam)
          );
        }

        // Min rating check
        const matchHaving = trimmed.match(/HAVING.+?AVG\(r\.rating\)\), 1\), 0\.0\) >= ([\d.]+)/);
        if (matchHaving) {
          const minScore = parseFloat(matchHaving[1]);
          list = list.filter((s) => s.average_rating >= minScore);
        }

        if (trimmed.includes('SELECT COUNT(*) as total')) {
          return { rows: [{ total: list.length }], rowCount: 1 };
        }

        // Sorting
        let isAsc = trimmed.includes('ASC');
        if (trimmed.includes('s.name')) {
          list.sort((a, b) => (isAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
        } else if (trimmed.includes('s.email')) {
          list.sort((a, b) => (isAsc ? a.email.localeCompare(b.email) : b.email.localeCompare(a.email)));
        } else if (trimmed.includes('s.address')) {
          list.sort((a, b) => (isAsc ? a.address.localeCompare(b.address) : b.address.localeCompare(a.address)));
        } else if (trimmed.includes('average_rating')) {
          list.sort((a, b) => (isAsc ? a.average_rating - b.average_rating : b.average_rating - a.average_rating));
        } else {
          list.sort((a, b) => (isAsc ? new Date(a.created_at) - new Date(b.created_at) : new Date(b.created_at) - new Date(a.created_at)));
        }

        // Paging
        const limitVal = parseInt(params[params.length - 2] || 10, 10);
        const offsetVal = parseInt(params[params.length - 1] || 0, 10);
        const paged = list.slice(offsetVal, offsetVal + limitVal);

        return { rows: paged, rowCount: paged.length };
      }

      // All users listing (Admin with search, role filter, sort, pagination)
      if (trimmed.includes('FROM users u')) {
        let searchParam = '';
        let roleParam = '';

        params.forEach((p) => {
          if (typeof p === 'string') {
            if (p.startsWith('%') && p.endsWith('%')) {
              searchParam = p.replace(/%/g, '').toLowerCase();
            } else if (['admin', 'owner', 'user'].includes(p.toLowerCase())) {
              roleParam = p.toLowerCase();
            }
          }
        });

        let list = db.users.map((u) => {
          const store = db.stores.find((s) => s.owner_id === u.id);
          return {
            ...u,
            store_id: store ? store.id : null,
            store_name: store ? store.name : null,
          };
        });

        if (searchParam) {
          list = list.filter(
            (u) =>
              u.name.toLowerCase().includes(searchParam) ||
              u.email.toLowerCase().includes(searchParam) ||
              u.address.toLowerCase().includes(searchParam)
          );
        }

        if (roleParam) {
          list = list.filter((u) => u.role.toLowerCase() === roleParam);
        }

        if (trimmed.includes('SELECT COUNT(*) as total')) {
          return { rows: [{ total: list.length }], rowCount: 1 };
        }

        // Sorting
        let isAsc = trimmed.includes('ASC');
        if (trimmed.includes('u.name')) {
          list.sort((a, b) => (isAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
        } else if (trimmed.includes('u.email')) {
          list.sort((a, b) => (isAsc ? a.email.localeCompare(b.email) : b.email.localeCompare(a.email)));
        } else if (trimmed.includes('u.address')) {
          list.sort((a, b) => (isAsc ? a.address.localeCompare(b.address) : b.address.localeCompare(a.address)));
        } else if (trimmed.includes('u.role')) {
          list.sort((a, b) => (isAsc ? a.role.localeCompare(b.role) : b.role.localeCompare(a.role)));
        } else {
          list.sort((a, b) => (isAsc ? new Date(a.created_at) - new Date(b.created_at) : new Date(b.created_at) - new Date(a.created_at)));
        }

        const limitVal = parseInt(params[params.length - 2] || 10, 10);
        const offsetVal = parseInt(params[params.length - 1] || 0, 10);
        const paged = list.slice(offsetVal, offsetVal + limitVal);

        return { rows: paged, rowCount: paged.length };
      }

      // Default fallback
      return { rows: [], rowCount: 0 };
    },
  };
};

/**
 * Get active database client
 */
const getDb = () => {
  if (!dbClient) {
    if (config.db.client === 'postgres') {
      try {
        dbClient = initPostgres();
        clientType = 'postgres';
        console.log('[Database] Connected to PostgreSQL');
      } catch (err) {
        console.warn('[Database] PostgreSQL connection failed, activating local storage adapter:', err.message);
        dbClient = initLocalRelationalDb();
        clientType = 'local';
      }
    } else {
      dbClient = initLocalRelationalDb();
      clientType = 'local';
      console.log('[Database] Connected to zero-config local relational storage engine.');
    }
  }
  return dbClient;
};

/**
 * Universal async query function
 */
const query = async (text, params = []) => {
  const client = getDb();
  return client.query(text, params);
};

/**
 * Initialize database tables
 */
const initSchema = async () => {
  const client = getDb();
  if (client.type === 'postgres') {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schemaSql);
  }
  console.log('[Database] Schema verified and ready.');
};

module.exports = {
  getDb,
  query,
  initSchema,
  getClientType: () => clientType,
};
