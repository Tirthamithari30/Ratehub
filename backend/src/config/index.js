const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

module.exports = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'ratehub_default_secret_key_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  db: {
    client: process.env.DB_CLIENT || 'sqlite',
    sqlitePath: process.env.SQLITE_DB_PATH || path.join(__dirname, '../database/ratehub.sqlite'),
    postgres: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      database: process.env.DB_NAME || 'ratehub',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      connectionString: process.env.DATABASE_URL
    }
  },
  roles: {
    ADMIN: 'admin',
    USER: 'user',
    OWNER: 'owner'
  }
};
