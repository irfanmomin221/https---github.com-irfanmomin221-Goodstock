INSERT INTO sales (invoice_number, cashier_name, customer_name, subtotal, discount_amount, tax_amount, total, payment_method, status, created_at)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 100
), sale_totals AS (
  SELECT seq.n,
    p1.selling_price * (1 + MOD(seq.n, 3)) + p2.selling_price * (1 + MOD(seq.n + 1, 2)) AS amount
  FROM seq
  JOIN products p1 ON p1.id = MOD(seq.n - 1, 30) + 1
  JOIN products p2 ON p2.id = MOD(seq.n, 30) + 1
)
SELECT CONCAT('DEMO-', LPAD(n, 3, '0')), 'Demo Cashier', 'Walk-in customer', amount, 0, 0, amount,
       CASE MOD(n, 3) WHEN 0 THEN 'CASH' WHEN 1 THEN 'CARD' ELSE 'UPI' END, 'COMPLETED',
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL n DAY)
FROM sale_totals;

INSERT INTO sale_items (sale_id, product_id, product_name, quantity, unit_price, unit_cost, line_total)
WITH RECURSIVE seq (n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 100
)
SELECT s.id, p.id, p.name, 1 + MOD(seq.n, 3), p.selling_price, p.cost_price, p.selling_price * (1 + MOD(seq.n, 3))
FROM seq
JOIN sales s ON s.invoice_number = CONCAT('DEMO-', LPAD(seq.n, 3, '0'))
JOIN products p ON p.id = MOD(seq.n - 1, 30) + 1
UNION ALL
SELECT s.id, p.id, p.name, 1 + MOD(seq.n + 1, 2), p.selling_price, p.cost_price, p.selling_price * (1 + MOD(seq.n + 1, 2))
FROM seq
JOIN sales s ON s.invoice_number = CONCAT('DEMO-', LPAD(seq.n, 3, '0'))
JOIN products p ON p.id = MOD(seq.n, 30) + 1;
