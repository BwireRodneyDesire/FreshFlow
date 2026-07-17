-- FreshFlow Option B: fictional juice, water, and tomato-sauce demonstration data for Dino.
-- Requires: mysql/01_schema.sql
-- Safe to rerun: reference records are upserted and existing batch balances are not reset.

USE dino_freshflow_demo;
SET time_zone = '+00:00';

START TRANSACTION;

-- Scenario
INSERT INTO demo_scenarios (scenario_code, scenario_name, description, owner_name)
VALUES (
  'B',
  'Option B · Juice, water & tomato sauce demo',
  'Fictional portfolio data for beverage and sauce products.',
  'Dino'
)
ON DUPLICATE KEY UPDATE
  scenario_name = VALUES(scenario_name),
  description = VALUES(description),
  owner_name = VALUES(owner_name);

SELECT scenario_id INTO @scenario_b_id
FROM demo_scenarios WHERE scenario_code = 'B';

-- Procurement contact
INSERT INTO procurement_contacts (scenario_id, contact_name, email_address, phone_number, preferred_channel, is_active)
VALUES (
  @scenario_b_id, 'Dino', 'dino@example.test', '+00000000000', 'DASHBOARD', 1
)
ON DUPLICATE KEY UPDATE
  contact_name = VALUES(contact_name),
  phone_number = VALUES(phone_number),
  preferred_channel = VALUES(preferred_channel),
  is_active = VALUES(is_active);

-- Materials
INSERT INTO materials (scenario_id, material_code, material_name, category, unit, safety_stock, reorder_lead_days, public_source_name, public_source_url)
VALUES
  (@scenario_b_id, 'RM-MNG-101', 'Mango puree concentrate', 'Fruit concentrate', 'kg', 70.000, 9, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_b_id, 'RM-SGR-102', 'Granulated sugar', 'Dry goods', 'kg', 150.000, 8, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_b_id, 'RM-CIT-103', 'Citric acid', 'Additives', 'kg', 12.000, 10, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_b_id, 'RM-WTR-104', 'Treated process water', 'Utilities', 'L', 2500.000, 2, 'USGS Water Data', 'https://waterdata.usgs.gov/'),
  (@scenario_b_id, 'RM-PET-105', 'PET bottles', 'Packaging', 'each', 2000.000, 12, 'Demo packaging data', 'https://www.epa.gov/recycle'),
  (@scenario_b_id, 'RM-CAP-106', 'Tamper-evident caps', 'Packaging', 'each', 2000.000, 12, 'Demo packaging data', 'https://www.epa.gov/recycle'),
  (@scenario_b_id, 'RM-TOM-107', 'Tomato paste', 'Vegetable concentrate', 'kg', 85.000, 9, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/'),
  (@scenario_b_id, 'RM-SLT-108', 'Fine salt', 'Dry goods', 'kg', 25.000, 14, 'USDA FoodData Central', 'https://fdc.nal.usda.gov/')
ON DUPLICATE KEY UPDATE
  material_name = VALUES(material_name),
  category = VALUES(category),
  unit = VALUES(unit),
  safety_stock = VALUES(safety_stock),
  reorder_lead_days = VALUES(reorder_lead_days),
  public_source_name = VALUES(public_source_name),
  public_source_url = VALUES(public_source_url),
  is_active = 1;

-- Get material IDs
SELECT material_id INTO @b_mango  FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-MNG-101';
SELECT material_id INTO @b_sugar  FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-SGR-102';
SELECT material_id INTO @b_citric FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-CIT-103';
SELECT material_id INTO @b_water  FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-WTR-104';
SELECT material_id INTO @b_pet    FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-PET-105';
SELECT material_id INTO @b_caps   FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-CAP-106';
SELECT material_id INTO @b_tomato FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-TOM-107';
SELECT material_id INTO @b_salt   FROM materials WHERE scenario_id = @scenario_b_id AND material_code = 'RM-SLT-108';

-- Batches
INSERT INTO material_batches (material_id, batch_number, supplier_name, received_at, expiry_date, quantity_received, quantity_remaining)
VALUES
  (@b_mango, 'MNG-2405-A', 'TropiPure Ingredients', DATE_SUB(CURDATE(), INTERVAL 28 DAY), DATE_ADD(CURDATE(), INTERVAL 11 DAY), 160.000, 61.000),
  (@b_mango, 'MNG-2406-B', 'TropiPure Ingredients', DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 90 DAY), 220.000, 197.000),
  (@b_sugar, 'SGR-2405-F', 'Cane & Co.', DATE_SUB(CURDATE(), INTERVAL 34 DAY), DATE_ADD(CURDATE(), INTERVAL 142 DAY), 300.000, 130.000),
  (@b_sugar, 'SGR-2406-C', 'Cane & Co.', DATE_SUB(CURDATE(), INTERVAL 7 DAY), DATE_ADD(CURDATE(), INTERVAL 170 DAY), 280.000, 228.000),
  (@b_citric, 'CIT-2404-P', 'ClearBlend Foods', DATE_SUB(CURDATE(), INTERVAL 41 DAY), DATE_ADD(CURDATE(), INTERVAL 19 DAY), 18.000, 8.000),
  (@b_citric, 'CIT-2406-Q', 'ClearBlend Foods', DATE_SUB(CURDATE(), INTERVAL 6 DAY), DATE_ADD(CURDATE(), INTERVAL 120 DAY), 32.000, 26.000),
  (@b_water, 'WTR-2406-01', 'Dino Demo Water Treatment', DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 20 DAY), 5200.000, 3100.000),
  (@b_water, 'WTR-2406-02', 'Dino Demo Water Treatment', DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 28 DAY), 8000.000, 7800.000),
  (@b_pet, 'PET-2405-R', 'ClearPack', DATE_SUB(CURDATE(), INTERVAL 37 DAY), DATE_ADD(CURDATE(), INTERVAL 220 DAY), 2600.000, 1240.000),
  (@b_pet, 'PET-2406-S', 'ClearPack', DATE_SUB(CURDATE(), INTERVAL 4 DAY), DATE_ADD(CURDATE(), INTERVAL 300 DAY), 7000.000, 6600.000),
  (@b_caps, 'CAP-2405-J', 'SealRight', DATE_SUB(CURDATE(), INTERVAL 33 DAY), DATE_ADD(CURDATE(), INTERVAL 9 DAY), 3100.000, 1450.000),
  (@b_caps, 'CAP-2406-K', 'SealRight', DATE_SUB(CURDATE(), INTERVAL 4 DAY), DATE_ADD(CURDATE(), INTERVAL 260 DAY), 7000.000, 6500.000),
  (@b_tomato, 'TOM-2405-G', 'RedField Produce', DATE_SUB(CURDATE(), INTERVAL 25 DAY), DATE_ADD(CURDATE(), INTERVAL 6 DAY), 180.000, 70.000),
  (@b_tomato, 'TOM-2406-H', 'RedField Produce', DATE_SUB(CURDATE(), INTERVAL 3 DAY), DATE_ADD(CURDATE(), INTERVAL 105 DAY), 290.000, 265.000),
  (@b_salt, 'SLT-2404-A', 'Mineral Source', DATE_SUB(CURDATE(), INTERVAL 52 DAY), DATE_ADD(CURDATE(), INTERVAL 170 DAY), 70.000, 33.000),
  (@b_salt, 'SLT-2406-B', 'Mineral Source', DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 235 DAY), 120.000, 110.000)
ON DUPLICATE KEY UPDATE
  supplier_name = VALUES(supplier_name),
  received_at = VALUES(received_at),
  expiry_date = VALUES(expiry_date);

INSERT INTO products (scenario_id, product_code, product_name, output_unit, is_active)
VALUES
  (@scenario_b_id, 'JUI-MANGO-1L', 'Mango Nectar 1 L', 'bottle', 1),
  (@scenario_b_id, 'WAT-PURE-500', 'Pure Water 500 mL', 'bottle', 1),
  (@scenario_b_id, 'SAU-TOM-500', 'Tomato Sauce 500 g', 'bottle', 1)
ON DUPLICATE KEY UPDATE
  product_name = VALUES(product_name),
  output_unit = VALUES(output_unit),
  is_active = 1;

SELECT product_id INTO @b_mango_nectar_id FROM products WHERE scenario_id = @scenario_b_id AND product_code = 'JUI-MANGO-1L';
SELECT product_id INTO @b_water_bottle_id FROM products WHERE scenario_id = @scenario_b_id AND product_code = 'WAT-PURE-500';
SELECT product_id INTO @b_tomato_sauce_id FROM products WHERE scenario_id = @scenario_b_id AND product_code = 'SAU-TOM-500';

-- Quantities are expressed in each material's own unit per one finished bottle.
INSERT INTO product_recipes (product_id, material_id, quantity_per_output)
VALUES
  (@b_mango_nectar_id, @b_mango, 0.18000),
  (@b_mango_nectar_id, @b_sugar, 0.07000),
  (@b_mango_nectar_id, @b_citric, 0.00200),
  (@b_mango_nectar_id, @b_water, 0.75000),
  (@b_mango_nectar_id, @b_pet, 1.00000),
  (@b_mango_nectar_id, @b_caps, 1.00000),
  (@b_water_bottle_id, @b_water, 0.50000),
  (@b_water_bottle_id, @b_pet, 1.00000),
  (@b_water_bottle_id, @b_caps, 1.00000),
  (@b_tomato_sauce_id, @b_tomato, 0.29000),
  (@b_tomato_sauce_id, @b_sugar, 0.02500),
  (@b_tomato_sauce_id, @b_salt, 0.00800),
  (@b_tomato_sauce_id, @b_citric, 0.00150),
  (@b_tomato_sauce_id, @b_pet, 1.00000),
  (@b_tomato_sauce_id, @b_caps, 1.00000)
ON DUPLICATE KEY UPDATE
  quantity_per_output = VALUES(quantity_per_output);

-- Fourteen days of fictional usage history. This drives the stockout forecast in vw_material_health.
INSERT INTO material_daily_usage (material_id, usage_date, quantity)
SELECT
  seed.material_id,
  DATE_SUB(CURDATE(), INTERVAL day_offsets.day_offset DAY),
  ROUND(seed.base_quantity + MOD(day_offsets.day_offset * 2, 6) * seed.variation, 3)
FROM (
  SELECT @b_mango AS material_id, 24.000 AS base_quantity, 1.100 AS variation
  UNION ALL SELECT @b_sugar, 10.000, 0.600
  UNION ALL SELECT @b_citric, 0.350, 0.025
  UNION ALL SELECT @b_water, 640.000, 22.000
  UNION ALL SELECT @b_pet, 780.000, 35.000
  UNION ALL SELECT @b_caps, 780.000, 35.000
  UNION ALL SELECT @b_tomato, 28.000, 1.300
  UNION ALL SELECT @b_salt, 0.850, 0.070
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

CALL sp_evaluate_inventory_alerts('B');

-- Useful verification queries for Dino.
SELECT *
FROM vw_material_health
WHERE scenario_code = 'B'
ORDER BY material_name;

SELECT
  p.product_code,
  p.product_name,
  m.material_name,
  r.quantity_per_output,
  m.unit AS recipe_material_unit
FROM product_recipes AS r
INNER JOIN products AS p ON p.product_id = r.product_id
INNER JOIN materials AS m ON m.material_id = r.material_id
WHERE p.scenario_id = @scenario_b_id
ORDER BY p.product_name, m.material_name;
