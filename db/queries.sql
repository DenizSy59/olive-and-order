-- queries.sql — the questions behind the app, in plain SQL (Week 9).
-- Run: docker compose exec db psql -U postgres -d olive -f /db/queries.sql

-- Q1 The staff queue, page 1: each request with its customer (JOIN).
SELECT r.id, u.name AS customer, r.order_id, r.status
FROM return_requests r
JOIN orders o ON o.id = r.order_id
JOIN users u ON u.id = o.customer_id
ORDER BY r.created_at DESC, r.id DESC
LIMIT 5 OFFSET 0;

-- Q2 What can still be returned on order 1901? Rejected requests do not count.
SELECT l.product,
       l.quantity AS ordered,
       l.quantity - COALESCE(SUM(kept.quantity), 0) AS remaining
FROM order_lines l
LEFT JOIN (
  SELECT rl.order_line_id, rl.quantity
  FROM return_lines rl
  JOIN return_requests r ON r.id = rl.return_id
  WHERE r.rejected_at IS NULL
) kept ON kept.order_line_id = l.id
WHERE l.order_id = 1901
GROUP BY l.id, l.product, l.quantity
ORDER BY l.id;

-- Q3 Return reasons this month (FR-13).
SELECT reason_category, COUNT(*) AS requests
FROM return_requests
WHERE created_at >= date_trunc('month', now())
GROUP BY reason_category
ORDER BY requests DESC, reason_category;

-- Q4 Every order with its number of return requests, also zero (LEFT JOIN).
SELECT o.id AS order_id, COUNT(r.id) AS return_count
FROM orders o
LEFT JOIN return_requests r ON r.order_id = o.id
GROUP BY o.id
ORDER BY o.id;
