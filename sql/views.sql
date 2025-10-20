CREATE VIEW order_summary AS
SELECT
  o.id AS order_id,
  o.status,
  o.total,
  COUNT(oi.id) AS total_items,
  SUM(oi.quantity * oi.price) AS subtotal
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.status, o.total;