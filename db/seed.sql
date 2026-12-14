-- Sample data. Safe to run again: it empties the tables first.
-- Order dates are relative to today, so the demo works on any day.
-- Every demo account uses the password: olive-demo-2026  (local development only)
BEGIN;
SET LOCAL TIME ZONE 'Europe/Nicosia';

TRUNCATE sessions, special_decisions, status_history, notes, return_lines,
         return_requests, order_lines, orders, settings, users RESTART IDENTITY;

INSERT INTO settings (key, value) VALUES ('returnWindowDays', '30');

INSERT INTO users (id, name, email, role, password_hash) VALUES
  (1, 'Ayse Kaya', 'ayse@example.com', 'customer', 'scrypt$ff00143e9fa43b094f75aae1f02c18e7$a6c67e110ec04c5996b42e54ac488f2abbddcacf56959d0a79655d0cc2163b7c0d986312c7f4d3553c280cd2a407b20c339013dccfd576c29c22c25ae3c8b5f7'),
  (2, 'Mehmet Demir', 'mehmet@example.com', 'customer', 'scrypt$01f4764709e0fd70edab833f532517bb$c9e3dc82f29c8373e39c10e9e8255875b42335427c30103623d53bb04760072dd645cd1beaee2077389700b1b325f901a6752a22d07b8fb362457dc07c92b239'),
  (3, 'Elif Yilmaz', 'elif@example.com', 'customer', 'scrypt$39417af1df8219a49996e8302611b908$f5af3d0c112abb47c3afd32a35f2569806a3d9ca6294b7808b719ee0911b0689119d603f8e8199cac84029b8273be231c117328f3b614b28e9e6d3a3c0eba07a'),
  (4, 'Sena Support', 'support@example.com', 'support', 'scrypt$36e04bf4dc58c60887fa0037dc3c68a7$2c0239b73897174371ea85f86ed2506e4e9e4ae7b275496adea1b0e65d3af45cc66fb46f9a4d79e3ba2a4d14757a5a486ada3e726394cc6b726e170d28fb7b0f'),
  (5, 'Walid Warehouse', 'warehouse@example.com', 'warehouse', 'scrypt$b0c196a71f79ca55a77bb6fcc001a068$073c2f5a27c79c7a60a9737888d1ed2830a9f7d486822b233e36fd2945f6bbe6d5571165539bfb9a7c432806a196709180da94201289ee03c835c71870647111'),
  (6, 'Ada Admin', 'admin@example.com', 'admin', 'scrypt$4265d0e9e034cc7b523a4c714ba7f2f3$f8959f2b60e9adc16d9c0b6f4aa11ee8e36b42308584f074fb3bc8a39647d4cde73a89fd27134450662ba26f2056989f359527407e893bebb667ba0a178a0eae');

-- Demo orders (lookup codes are part of the sample data)
INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES
  (1842, 1, CURRENT_DATE - 31, 'OLIVE-1842'),  -- one day too late
  (1901, 1, CURRENT_DATE - 5,  'OLIVE-1901'),
  (1902, 1, CURRENT_DATE - 12, 'OLIVE-1902'),
  (1950, 2, CURRENT_DATE - 3,  'OLIVE-1950'),
  (1700, 2, CURRENT_DATE - 90, 'OLIVE-1700');

INSERT INTO order_lines (id, order_id, product, quantity) VALUES
  (1, 1842, 'Wool scarf', 1),
  (2, 1842, 'Olive oil soap', 4),
  (3, 1901, 'Ceramic bowl', 2),
  (4, 1901, 'Linen napkins', 6),
  (5, 1901, 'Olive wood spoon', 3),
  (6, 1902, 'Cotton apron', 1),
  (7, 1902, 'Glass carafe', 2),
  (8, 1950, 'Table runner', 1),
  (9, 1950, 'Beeswax candle', 5),
  (10, 1700, 'Picnic basket', 1),
  (11, 1700, 'Tea towel', 3);

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1801, 3, CURRENT_DATE - 9, 'OLIVE-1801');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (101, 1801, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (1, 1801, 'The handle was cracked.', 'damaged', 'Requested', 'refund', GREATEST(date_trunc('month', now()), now() - interval '1 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (1, 1801, 101, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (1, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '1 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1802, 3, CURRENT_DATE - 10, 'OLIVE-1802');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (102, 1802, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (2, 1802, 'I received a different colour.', 'wrong_item', 'Requested', 'exchange', GREATEST(date_trunc('month', now()), now() - interval '2 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (2, 1802, 102, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (2, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '2 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1803, 3, CURRENT_DATE - 11, 'OLIVE-1803');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (103, 1803, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (3, 1803, 'Arrived with a chip on the rim.', 'damaged', 'Approved', 'refund', GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (3, 1803, 103, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (3, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (3, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '3 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1804, 3, CURRENT_DATE - 11, 'OLIVE-1804');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (104, 1804, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (4, 1804, 'Too small for my table.', 'size_or_fit', 'Approved', 'exchange', GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (4, 1804, 104, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (4, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (4, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '3 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1805, 3, CURRENT_DATE - 12, 'OLIVE-1805');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (105, 1805, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (5, 1805, 'Fabric is thinner than described.', 'not_as_described', 'Received', 'refund', GREATEST(date_trunc('month', now()), now() - interval '4 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (5, 1805, 105, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (5, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '4 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (5, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '4 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (5, 'Approved', 'Received', 5, GREATEST(date_trunc('month', now()), now() - interval '4 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1806, 3, CURRENT_DATE - 13, 'OLIVE-1806');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (106, 1806, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (6, 1806, 'The glass was broken.', 'damaged', 'Inspected', 'refund', GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (6, 1806, 106, 1, 'damaged');
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, 'Approved', 'Received', 5, GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, 'Received', 'Inspected', 5, GREATEST(date_trunc('month', now()), now() - interval '5 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1807, 3, CURRENT_DATE - 14, 'OLIVE-1807');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (107, 1807, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (7, 1807, 'I no longer need it.', 'changed_mind', 'Closed', 'refund', GREATEST(date_trunc('month', now()), now() - interval '6 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (7, 1807, 107, 1, 'resellable');
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (7, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '6 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (7, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '6 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (7, 'Approved', 'Received', 5, GREATEST(date_trunc('month', now()), now() - interval '6 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (7, 'Received', 'Inspected', 5, GREATEST(date_trunc('month', now()), now() - interval '6 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (7, 'Inspected', 'Closed', 4, GREATEST(date_trunc('month', now()), now() - interval '6 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1808, 3, CURRENT_DATE - 15, 'OLIVE-1808');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (108, 1808, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (8, 1808, 'I used it and did not like it.', 'changed_mind', 'Rejected', 'refund', GREATEST(date_trunc('month', now()), now() - interval '7 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (8, 1808, 108, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (8, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '7 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (8, 'Requested', 'Rejected', 4, GREATEST(date_trunc('month', now()), now() - interval '7 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code) VALUES (1809, 3, CURRENT_DATE - 10, 'OLIVE-1809');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (109, 1809, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (9, 1809, 'Does not fit the shelf.', 'size_or_fit', 'Requested', 'refund', GREATEST(date_trunc('month', now()), now() - interval '2 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (9, 1809, 109, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (9, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '2 days'));

-- Move the id counters past the ids used above
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT max(id) FROM users));
SELECT setval(pg_get_serial_sequence('orders', 'id'), (SELECT max(id) FROM orders));
SELECT setval(pg_get_serial_sequence('order_lines', 'id'), (SELECT max(id) FROM order_lines));
SELECT setval(pg_get_serial_sequence('return_requests', 'id'), (SELECT max(id) FROM return_requests));

COMMIT;
