-- FreshFlow Option A: fictional biscuit-line demonstration data for Dino.
-- Requires: mysql/01_schema.sql
-- Safe to rerun: reference records are upserted and existing batch balances are not reset.

USE dino_freshflow_demo;
SET time_zone = '+00:00';

START TRANSACTION;

INSERT INTO demo_scenarios (scenario_code, scenario_name, description, owner_name)
VALUES (
  'A',
  'Option A · Biscuit line demo',
  'Fictional portfolio data for a biscuit production line. No factory operational data is included.',
  'Dino'
)
ON DUPLICATE KEY UPDATE
  scenario_name = VALUES(scenario_name),
  description = VALUES(description),
  owner_name = VALUES(owner_name);

SELECT scenario_id INTO @scenario_a_id
FROM demo_scenarios
WHERE scenario_code = 'A';

INSERT INTO procurement_contacts (
  scenario_id, contact_name, email_address, phone_number, preferred_channel, is_active
)
VALUES (
  @scenario_a_id, 'Dino', 'dino@example.test', '+00000000000', 'DASHBOARD', 1
)
ON DUPLICATE KEY UPDATE
  contact_name = VALUES(contact_name),
  phone_number = VALUES(phone_number),
  preferred_channel = VALUES(preferred_channel),
  is_active = VALUES(is_active);

INSERT INTO materials (
  scenario_id, material_code, material_name, category, unit, safety_stock, reorder_lead_days,
  public_source_name, public_source_url
)
VALUES
  (@scenario_a_id, 'RM-FLR-001', 'Baker''s flour', 'Dry goods', 'kg', 300.000, 6, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_a_id, 'RM-SGR-002', 'Granulated sugar', 'Dry goods', 'kg', 180.000, 8, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_a_id, 'RM-BTR-003', 'Unsalted butter', 'Chilled', 'kg', 110.000, 5, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_a_id, 'RM-COC-004', 'Cocoa powder', 'Dry goods', 'kg', 55.000, 12, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_a_id, 'RM-LEC-005', 'Sunflower lecithin', 'Additives', 'kg', 12.000, 14, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/')
ON DUPLICATE KEY UPDATE
  material_name = VALUES(material_name),
  category = VALUES(category),
  unit = VALUES(unit),
  safety_stock = VALUES(safety_stock),
  reorder_lead_days = VALUES(reorder_lead_days),
  public_source_name = VALUES(public_source_name),
  public_source_url = VALUES(public_source_url),
  is_active = 1;

SELECT material_id INTO @a_flour FROM materials WHERE scenario_id = @scenario_a_id AND material_code = 'RM-FLR-001';
SELECT material_id INTO @a_sugar FROM materials WHERE scenario_id = @scenario_a_id AND material_code = 'RM-SGR-002';
SELECT material_id INTO @a_butter FROM materials WHERE scenario_id = @scenario_a_id AND material_code = 'RM-BTR-003';
SELECT material_id INTO @a_cocoa FROM materials WHERE scenario_id = @scenario_a_id AND material_code = 'RM-COC-004';
SELECT material_id INTO @a_lecithin FROM materials WHERE scenario_id = @scenario_a_id AND material_code = 'RM-LEC-005';

-- Older batches deliberately have short useful life so FIFO and alert logic are visible.
INSERT INTO material_batches (
  material_id, batch_number, supplier_name, received_at, expiry_date, quantity_received, quantity_remaining
)
VALUES
  (@a_flour, 'FLR-2405-A', 'Northfield Milling', DATE_SUB(CURDATE(), INTERVAL 38 DAY), DATE_ADD(CURDATE(), INTERVAL 12 DAY), 420.000, 86.000),
  (@a_flour, 'FLR-2406-B', 'Northfield Milling', DATE_SUB(CURDATE(), INTERVAL 17 DAY), DATE_ADD(CURDATE(), INTERVAL 58 DAY), 580.000, 412.000),
  (@a_sugar, 'SGR-2405-C', 'Cane & Co.', DATE_SUB(CURDATE(), INTERVAL 31 DAY), DATE_ADD(CURDATE(), INTERVAL 126 DAY), 360.000, 142.000),
  (@a_sugar, 'SGR-2406-A', 'Cane & Co.', DATE_SUB(CURDATE(), INTERVAL 8 DAY), DATE_ADD(CURDATE(), INTERVAL 162 DAY), 300.000, 278.000),
  (@a_butter, 'BTR-2405-D', 'Meadow Dairy', DATE_SUB(CURDATE(), INTERVAL 23 DAY), DATE_ADD(CURDATE(), INTERVAL 8 DAY), 180.000, 73.000),
  (@a_butter, 'BTR-2406-A', 'Meadow Dairy', DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_ADD(CURDATE(), INTERVAL 38 DAY), 160.000, 149.000),
  (@a_cocoa, 'COC-2404-K', 'Kivu Ingredients', DATE_SUB(CURDATE(), INTERVAL 46 DAY), DATE_ADD(CURDATE(), INTERVAL 5 DAY), 85.000, 18.000),
  (@a_cocoa, 'COC-2406-M', 'Kivu Ingredients', DATE_SUB(CURDATE(), INTERVAL 9 DAY), DATE_ADD(CURDATE(), INTERVAL 95 DAY), 120.000, 98.000),
  (@a_lecithin, 'LEC-2403-H', 'ClearBlend Foods', DATE_SUB(CURDATE(), INTERVAL 70 DAY), DATE_ADD(CURDATE(), INTERVAL 36 DAY), 32.000, 9.000)
ON DUPLICATE KEY UPDATE
  supplier_name = VALUES(supplier_name),
  received_at = VALUES(received_at),
  expiry_date = VALUES(expiry_date);

INSERT INTO products (scenario_id, product_code, product_name, output_unit, is_active)
VALUES (@scenario_a_id, 'BIS-CHOCO-OAT', 'Choco Oat Biscuits', 'kg', 1)
ON DUPLICATE KEY UPDATE
  product_name = VALUES(product_name),
  output_unit = VALUES(output_unit),
  is_active = 1;

SELECT product_id INTO @a_choco_oat_product_id
FROM products
WHERE scenario_id = @scenario_a_id AND product_code = 'BIS-CHOCO-OAT';

INSERT INTO product_recipes (product_id, material_id, quantity_per_output)
VALUES
  (@a_choco_oat_product_id, @a_flour, 0.42000),
  (@a_choco_oat_product_id, @a_sugar, 0.18000),
  (@a_choco_oat_product_id, @a_butter, 0.14000),
  (@a_choco_oat_product_id, @a_cocoa, 0.05500),
  (@a_choco_oat_product_id, @a_lecithin, 0.01200)
ON DUPLICATE KEY UPDATE
  quantity_per_output = VALUES(quantity_per_output);

-- Fourteen days of simulated consumption are used by vw_material_health.
INSERT INTO material_daily_usage (material_id, usage_date, quantity)
SELECT
  seed.material_id,
  DATE_SUB(CURDATE(), INTERVAL day_offsets.day_offset DAY),
  ROUND(seed.base_quantity + MOD(day_offsets.day_offset * 3, 5) * seed.variation, 3)
FROM (
  SELECT @a_flour AS material_id, 40.000 AS base_quantity, 1.600 AS variation
  UNION ALL SELECT @a_sugar, 22.000, 1.200
  UNION ALL SELECT @a_butter, 15.500, 0.800
  UNION ALL SELECT @a_cocoa, 6.400, 0.350
  UNION ALL SELECT @a_lecithin, 1.350, 0.090
) AS seed
CROSS JOIN (
  SELECT 0 AS day_offset UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
  UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7
  UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11
  UNION ALL SELECT 12 UNION ALL SELECT 13
) AS day_offsets
ON DUPLICATE KEY UPDATE
  quantity = VALUES(quantity);

COMMIT;

CALL sp_evaluate_inventory_alerts('A');

-- Useful verification queries for Dino.
SELECT *
FROM vw_material_health
WHERE scenario_code = 'A'
ORDER BY material_name;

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
WHERE m.scenario_id = @scenario_a_id
ORDER BY b.received_at, b.batch_number;
