CREATE TABLE orders (
  id          SERIAL PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES users(id),
  order_date  DATE NOT NULL,
  lookup_code TEXT NOT NULL
);

CREATE TABLE order_lines (
  id       SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id),
  product  TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  -- lets return_lines prove that a line belongs to one particular order
  UNIQUE (id, order_id)
);

CREATE INDEX order_lines_order_idx ON order_lines (order_id);
CREATE INDEX orders_customer_idx ON orders (customer_id);
