-- Read-only Option B verification for Dino's local MySQL setup.
-- Run after Docker has initialized the database. This script does not change inventory.

USE dino_freshflow_demo;

SELECT 'Option B scenario' AS check_name, scenario_code, scenario_name, owner_name
FROM demo_scenarios
WHERE scenario_code = 'B';

SELECT 'Expected material count: 8' AS check_name, COUNT(*) AS actual_material_count
FROM materials AS m
INNER JOIN demo_scenarios AS s ON s.scenario_id = m.scenario_id
WHERE s.scenario_code = 'B';

SELECT 'Expected product count: 3' AS check_name, COUNT(*) AS actual_product_count
FROM products AS p
INNER JOIN demo_scenarios AS s ON s.scenario_id = p.scenario_id
WHERE s.scenario_code = 'B';

SELECT
  p.product_code,
  p.product_name,
  COUNT(r.recipe_id) AS recipe_material_count
FROM products AS p
INNER JOIN product_recipes AS r ON r.product_id = p.product_id
INNER JOIN demo_scenarios AS s ON s.scenario_id = p.scenario_id
WHERE s.scenario_code = 'B'
GROUP BY p.product_id, p.product_code, p.product_name
ORDER BY p.product_name;

SELECT
  b.batch_number,
  m.material_name,
  b.received_at,
  b.expiry_date,
  b.quantity_remaining,
  m.unit,
  DATEDIFF(b.expiry_date, CURDATE()) AS remaining_useful_life_days
FROM material_batches AS b
INNER JOIN materials AS m ON m.material_id = b.material_id
INNER JOIN demo_scenarios AS s ON s.scenario_id = m.scenario_id
WHERE s.scenario_code = 'B'
ORDER BY b.received_at, b.batch_number;

SELECT
  material_name,
  unit,
  on_hand,
  safety_stock,
  avg_daily_usage,
  projected_days_cover,
  predicted_runout_date,
  oldest_batch_rul_days,
  stock_status
FROM vw_material_health
WHERE scenario_code = 'B'
ORDER BY material_name;

SELECT
  alert_type,
  severity,
  alert_title,
  alert_message,
  created_at
FROM alert_notifications
WHERE scenario_id = (SELECT scenario_id FROM demo_scenarios WHERE scenario_code = 'B')
  AND is_resolved = 0
ORDER BY created_at DESC;
