-- ===== Q2: Revenue Attribution & Ranking =====
-- Schema:
-- restaurants (id, name, category_id)
-- categories  (id, name)
-- orders      (id, restaurant_id, total_amount, status, created_at)

WITH monthly_orders AS (
  SELECT
    r.id,
    r.name                AS restaurant_name,
    c.name                AS category_name,
    AVG(o.total_amount)   AS aov
  FROM restaurants r
  JOIN categories c ON r.category_id = c.id
  LEFT JOIN orders o
    ON o.restaurant_id = r.id
    AND o.status = 'delivered'
    AND DATE_TRUNC('month', o.created_at) = DATE_TRUNC('month', CURRENT_DATE)
  GROUP BY r.id, r.name, c.name
),
ranked AS (
  SELECT *,
    RANK() OVER (
      PARTITION BY category_name
      ORDER BY aov DESC NULLS LAST
    ) AS rank_in_category
  FROM monthly_orders
)
SELECT
  category_name,
  restaurant_name,
  ROUND(aov::numeric, 2) AS avg_order_value,
  rank_in_category
FROM ranked
WHERE rank_in_category <= 3
ORDER BY category_name, rank_in_category;