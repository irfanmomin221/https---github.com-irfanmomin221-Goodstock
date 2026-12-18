INSERT INTO inventory_movements (product_id, movement_type, quantity_delta, previous_stock, new_stock, reference_type, reference_id, actor, notes, created_at)
WITH running_sales AS (
  SELECT si.product_id, si.sale_id, si.quantity, s.created_at,
    SUM(si.quantity) OVER (PARTITION BY si.product_id) AS total_sold,
    SUM(si.quantity) OVER (PARTITION BY si.product_id ORDER BY s.created_at, si.id) AS cumulative_sold
  FROM sale_items si
  JOIN sales s ON s.id = si.sale_id
)
SELECT rs.product_id, 'SALE', -rs.quantity,
       inv.current_stock + rs.total_sold - rs.cumulative_sold + rs.quantity,
       inv.current_stock + rs.total_sold - rs.cumulative_sold,
       'SALE', rs.sale_id, 'Demo Cashier', 'Seeded sales history', rs.created_at
FROM running_sales rs
JOIN inventory inv ON inv.product_id = rs.product_id;
