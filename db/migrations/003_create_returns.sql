CREATE TABLE return_requests (
  id                   SERIAL PRIMARY KEY,
  order_id             INT NOT NULL REFERENCES orders(id),
  reason               TEXT NOT NULL CHECK (length(trim(reason)) > 0),
  status               TEXT NOT NULL DEFAULT 'Requested'
    CHECK (status IN ('Requested', 'Approved', 'Rejected', 'Escalated', 'Received', 'Inspected', 'Closed')),
  outcome              TEXT NOT NULL DEFAULT 'refund' CHECK (outcome IN ('refund', 'exchange')),
  is_special_case      BOOLEAN NOT NULL DEFAULT false,
  customer_explanation TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (id, order_id),
  CHECK (NOT is_special_case OR customer_explanation IS NOT NULL),
  CHECK (status <> 'Escalated' OR is_special_case)
);

-- Rule R1: both foreign keys share order_id, so a return line can never
-- point to a line of a different order, even if the application has a bug.
CREATE TABLE return_lines (
  id            SERIAL PRIMARY KEY,
  return_id     INT NOT NULL,
  order_id      INT NOT NULL,
  order_line_id INT NOT NULL,
  quantity      INT NOT NULL CHECK (quantity > 0),
  inspection    TEXT CHECK (inspection IN ('resellable', 'damaged')),
  UNIQUE (return_id, order_line_id),
  FOREIGN KEY (return_id, order_id) REFERENCES return_requests (id, order_id),
  FOREIGN KEY (order_line_id, order_id) REFERENCES order_lines (id, order_id)
);

CREATE INDEX return_requests_order_idx ON return_requests (order_id);
CREATE INDEX return_lines_order_line_idx ON return_lines (order_line_id);
