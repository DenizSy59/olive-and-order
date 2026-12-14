CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  role          TEXT NOT NULL CHECK (role IN ('customer', 'support', 'warehouse', 'admin')),
  password_hash TEXT NOT NULL
);
