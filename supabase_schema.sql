-- SQL Schema for ProMaint CMMS Supabase Database
-- Run this in your Supabase SQL Editor to create the necessary tables.

-- 1. Assets Table
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  category TEXT,
  plant TEXT NOT NULL,
  location TEXT,
  status TEXT NOT NULL,
  health INTEGER DEFAULT 100,
  serial TEXT,
  brand TEXT,
  model TEXT,
  install_date TEXT,
  warranty TEXT,
  last_pm TEXT,
  next_pm TEXT,
  parent_id TEXT REFERENCES assets(id),
  wos INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Work Orders Table
CREATE TABLE IF NOT EXISTS work_orders (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  asset TEXT NOT NULL,
  plant TEXT NOT NULL,
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  assignee TEXT,
  due TEXT,
  created TEXT NOT NULL,
  type TEXT NOT NULL,
  est_hours NUMERIC DEFAULT 0,
  category TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT,
  stock INTEGER NOT NULL,
  unit TEXT NOT NULL,
  min_stock INTEGER NOT NULL,
  cost NUMERIC NOT NULL,
  supplier TEXT,
  used_mtd INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Team Users Table
CREATE TABLE IF NOT EXISTS team_users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  plant TEXT NOT NULL,
  status TEXT NOT NULL,
  last_login TEXT,
  permissions TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  module TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) - Optional but recommended
-- For a demo, you can disable RLS or add policies.
-- ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE team_users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
