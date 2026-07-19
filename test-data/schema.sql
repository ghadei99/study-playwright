-- Minimal schema for the DB-layer tests (tests/db/user-db.spec.ts).
-- Apply with: psql -h localhost -U postgres -d testdb -f test-data/schema.sql
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  full_name  TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
