CREATE TABLE notes (
  id         SERIAL PRIMARY KEY,
  return_id  INT NOT NULL REFERENCES return_requests(id),
  author_id  INT NOT NULL REFERENCES users(id),
  text       TEXT NOT NULL CHECK (length(trim(text)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE status_history (
  id          SERIAL PRIMARY KEY,
  return_id   INT NOT NULL REFERENCES return_requests(id),
  from_status TEXT,
  to_status   TEXT NOT NULL,
  changed_by  INT NOT NULL REFERENCES users(id),
  changed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE special_decisions (
  id         SERIAL PRIMARY KEY,
  return_id  INT NOT NULL REFERENCES return_requests(id),
  decision   TEXT NOT NULL CHECK (decision IN ('approved', 'rejected', 'escalated')),
  reason     TEXT NOT NULL CHECK (length(trim(reason)) > 0),
  decided_by INT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
