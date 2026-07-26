-- Run this schema to create the contacts table for the contact form.
-- The server function in src/routes/index.tsx runs this automatically on first use
-- via CREATE TABLE IF NOT EXISTS, but you can also apply it manually with a DB client.

CREATE TABLE IF NOT EXISTS contacts (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
