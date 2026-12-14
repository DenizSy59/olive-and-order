CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- A session belongs to a logged-in user, or to one order opened with its lookup code.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INT REFERENCES users(id),
  order_id   INT REFERENCES orders(id),
  expires_at TIMESTAMPTZ NOT NULL,
  CHECK ((user_id IS NULL) <> (order_id IS NULL))
);
