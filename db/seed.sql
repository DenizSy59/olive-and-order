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

-- Demo orders. A lookup code is stored as a SHA-256 hash; the codes are OLIVE-<order number>.
INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES
  (1842, 1, CURRENT_DATE - 31, '94a3392e13b5e2011fb1409d9e5a90f5458b522a9c0e9a4df95a9fcdb7453b4a'),  -- one day too late
  (1901, 1, CURRENT_DATE - 5,  'd29c6e0d787d15bd73b923b369af5e5f01ed257c30abcfa65479d56e66a0756f'),
  (1902, 1, CURRENT_DATE - 12, '06ebf380951fc112c0175f5b87fe30dda7d0917ca4d9c79dcb6e58d94047d79a'),
  (1950, 2, CURRENT_DATE - 3,  '14c76c04e5f4a0602b466ffdab4ac7f5365773df5bf6234a005e231d2d033eb2'),
  (1700, 2, CURRENT_DATE - 90, '229aea1ce717576aa60d048c8830340880010e5b2825051e03c2720dbfae60ab');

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

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1801, 3, CURRENT_DATE - 9, '9c858cf7d41fae60e1fe97ae2d3bde1e992244543210403d1ec208d45c59bf0d');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (101, 1801, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (1, 1801, 'The handle was cracked.', 'damaged', 'Requested', 'refund', GREATEST(date_trunc('month', now()), now() - interval '1 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (1, 1801, 101, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (1, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '1 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1802, 3, CURRENT_DATE - 10, '97ca8c4cd95c630432fceb66927a1729e62c58486431fb13343c7b1c6e738ad6');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (102, 1802, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (2, 1802, 'I received a different colour.', 'wrong_item', 'Requested', 'exchange', GREATEST(date_trunc('month', now()), now() - interval '2 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (2, 1802, 102, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (2, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '2 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1803, 3, CURRENT_DATE - 11, '58157d9735c851bf487449f08b206dc1ad795b745ff6567b9b8c5781fa1716e7');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (103, 1803, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (3, 1803, 'Arrived with a chip on the rim.', 'damaged', 'Approved', 'refund', GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (3, 1803, 103, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (3, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (3, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '3 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1804, 3, CURRENT_DATE - 11, 'f56218ed603f1b3892a01c7db1dc88e2ddf5384b43d857f71cddc279ddbab88e');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (104, 1804, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (4, 1804, 'Too small for my table.', 'size_or_fit', 'Approved', 'exchange', GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (4, 1804, 104, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (4, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '3 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (4, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '3 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1805, 3, CURRENT_DATE - 12, 'c1835b675f940587d51dc8ad09af855ee7b0fb2c9e937d1e302bbaddf1235444');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (105, 1805, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (5, 1805, 'Fabric is thinner than described.', 'not_as_described', 'Received', 'refund', GREATEST(date_trunc('month', now()), now() - interval '4 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (5, 1805, 105, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (5, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '4 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (5, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '4 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (5, 'Approved', 'Received', 5, GREATEST(date_trunc('month', now()), now() - interval '4 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1806, 3, CURRENT_DATE - 13, '30b75128619656f5cac0d5c2ea9670c86948c5360382a39ebb1518d2e6fdf929');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (106, 1806, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at)
  VALUES (6, 1806, 'The glass was broken.', 'damaged', 'Inspected', 'refund', GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (6, 1806, 106, 1, 'damaged');
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, 'Requested', 'Approved', 4, GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, 'Approved', 'Received', 5, GREATEST(date_trunc('month', now()), now() - interval '5 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (6, 'Received', 'Inspected', 5, GREATEST(date_trunc('month', now()), now() - interval '5 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1807, 3, CURRENT_DATE - 14, '8106f2bf98e69c3d6651051347d192c9e7008008abd56583be89867fd8bcbd1d');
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

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1808, 3, CURRENT_DATE - 15, 'cf4422aef634c1e923ce78708afa6c6b942cb69ab779ab51cd03624da6f2603f');
INSERT INTO order_lines (id, order_id, product, quantity) VALUES (108, 1808, 'Kitchen set', 2);
INSERT INTO return_requests (id, order_id, reason, reason_category, status, outcome, created_at, rejected_at)
  VALUES (8, 1808, 'I used it and did not like it.', 'changed_mind', 'Rejected', 'refund', GREATEST(date_trunc('month', now()), now() - interval '7 days'), GREATEST(date_trunc('month', now()), now() - interval '7 days'));
INSERT INTO return_lines (return_id, order_id, order_line_id, quantity, inspection)
  VALUES (8, 1808, 108, 1, NULL);
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (8, NULL, 'Requested', 3, GREATEST(date_trunc('month', now()), now() - interval '7 days'));
INSERT INTO status_history (return_id, from_status, to_status, changed_by, changed_at) VALUES (8, 'Requested', 'Rejected', 4, GREATEST(date_trunc('month', now()), now() - interval '7 days'));

INSERT INTO orders (id, customer_id, order_date, lookup_code_hash) VALUES (1809, 3, CURRENT_DATE - 10, 'bcfe439cf21989c4cbd700211c6dca238790a645763ca9a57c2dbb8cef5091e6');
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
