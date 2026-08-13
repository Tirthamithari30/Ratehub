-- ==============================================================================
-- RateHub Database Schema (PostgreSQL)
-- Discover. Rate. Improve.
-- ==============================================================================

-- Create extension if needed for UUIDs (optional, standard SERIAL/INTEGER/TEXT supported)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  address VARCHAR(400) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'user', 'owner')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on email for rapid lookup during auth
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
-- Index on role for fast filtering in admin panel
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 2. STORES TABLE
CREATE TABLE IF NOT EXISTS stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  address VARCHAR(400) NOT NULL,
  owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on owner_id for fast owner lookup
CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores(owner_id);
-- Index on store name and email for search queries
CREATE INDEX IF NOT EXISTS idx_stores_name ON stores(name);
CREATE INDEX IF NOT EXISTS idx_stores_email ON stores(email);

-- 3. RATINGS TABLE
CREATE TABLE IF NOT EXISTS ratings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  -- Mandatory business rule: A user can submit only 1 rating per store
  CONSTRAINT unique_user_store_rating UNIQUE (user_id, store_id)
);

-- Index for store rating aggregations and calculations
CREATE INDEX IF NOT EXISTS idx_ratings_store_id ON ratings(store_id);
-- Index for user's rated stores queries
CREATE INDEX IF NOT EXISTS idx_ratings_user_id ON ratings(user_id);
