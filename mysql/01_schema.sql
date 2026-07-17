-- FreshFlow MySQL 8.0+ schema
-- Compatible with MySQL 8.0.16+ using InnoDB and utf8mb4.
-- Run this file once before the Option A and Option B seed scripts.

CREATE DATABASE IF NOT EXISTS dino_freshflow_demo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE dino_freshflow_demo;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS demo_scenarios (
  scenario_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  scenario_code VARCHAR(16) NOT NULL,
  scenario_name VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL,
  owner_name VARCHAR(120) NOT NULL DEFAULT 'Dino',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (scenario_id),
  UNIQUE KEY uq_demo_scenarios_code (scenario_code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS materials (
  material_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  scenario_id BIGINT UNSIGNED NOT NULL,
  material_code VARCHAR(48) NOT NULL,
  material_name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  unit VARCHAR(16) NOT NULL,
  safety_stock DECIMAL(14,3) NOT NULL,
  reorder_lead_days SMALLINT UNSIGNED NOT NULL DEFAULT 7,
  public_source_name VARCHAR(180) NULL,
  public_source_url VARCHAR(600) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (material_id),
  UNIQUE KEY uq_materials_scenario_code (scenario_id, material_code),
  KEY ix_materials_scenario_active (scenario_id, is_active),
  CONSTRAINT fk_materials_scenario
    FOREIGN KEY (scenario_id) REFERENCES demo_scenarios (scenario_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS material_batches (
  batch_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  material_id BIGINT UNSIGNED NOT NULL,
  batch_number VARCHAR(64) NOT NULL,
  supplier_name VARCHAR(160) NOT NULL,
  received_at DATE NOT NULL,
  expiry_date DATE NOT NULL,
  quantity_received DECIMAL(14,3) NOT NULL,
  quantity_remaining DECIMAL(14,3) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (batch_id),
  UNIQUE KEY uq_material_batches_number (material_id, batch_number),
  KEY ix_batches_fifo (material_id, received_at, batch_number),
  KEY ix_batches_expiry (expiry_date, quantity_remaining),
  CONSTRAINT fk_batches_material
    FOREIGN KEY (material_id) REFERENCES materials (material_id)
    ON DELETE CASCADE,
  CONSTRAINT chk_batches_received_positive CHECK (quantity_received > 0),
  CONSTRAINT chk_batches_remaining_nonnegative CHECK (quantity_remaining >= 0),
  CONSTRAINT chk_batches_expiry_after_received CHECK (expiry_date >= received_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  product_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  scenario_id BIGINT UNSIGNED NOT NULL,
  product_code VARCHAR(64) NOT NULL,
  product_name VARCHAR(160) NOT NULL,
  output_unit VARCHAR(16) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (product_id),
  UNIQUE KEY uq_products_scenario_code (scenario_id, product_code),
  KEY ix_products_scenario_active (scenario_id, is_active),
  CONSTRAINT fk_products_scenario
    FOREIGN KEY (scenario_id) REFERENCES demo_scenarios (scenario_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_recipes (
  recipe_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NOT NULL,
  quantity_per_output DECIMAL(14,5) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (recipe_id),
  UNIQUE KEY uq_recipes_product_material (product_id, material_id),
  CONSTRAINT fk_recipes_product
    FOREIGN KEY (product_id) REFERENCES products (product_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_recipes_material
    FOREIGN KEY (material_id) REFERENCES materials (material_id)
    ON DELETE RESTRICT,
  CONSTRAINT chk_recipe_quantity_positive CHECK (quantity_per_output > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS production_runs (
  production_run_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  scenario_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  run_number VARCHAR(64) NOT NULL,
  output_quantity DECIMAL(14,3) NOT NULL,
  output_unit VARCHAR(16) NOT NULL,
  run_notes VARCHAR(500) NULL,
  created_by VARCHAR(120) NOT NULL DEFAULT 'Dino',
  produced_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (production_run_id),
  UNIQUE KEY uq_production_runs_number (run_number),
  KEY ix_production_runs_scenario_date (scenario_id, produced_at),
  CONSTRAINT fk_runs_scenario
    FOREIGN KEY (scenario_id) REFERENCES demo_scenarios (scenario_id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_runs_product
    FOREIGN KEY (product_id) REFERENCES products (product_id)
    ON DELETE RESTRICT,
  CONSTRAINT chk_runs_output_positive CHECK (output_quantity > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inventory_transactions (
  inventory_transaction_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  material_id BIGINT UNSIGNED NOT NULL,
  batch_id BIGINT UNSIGNED NOT NULL,
  production_run_id BIGINT UNSIGNED NULL,
  transaction_type ENUM('RECEIPT', 'CONSUMPTION', 'ADJUSTMENT', 'WASTE') NOT NULL,
  quantity DECIMAL(14,3) NOT NULL,
  transaction_note VARCHAR(500) NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (inventory_transaction_id),
  KEY ix_inventory_tx_material_date (material_id, created_at),
  KEY ix_inventory_tx_batch_date (batch_id, created_at),
  KEY ix_inventory_tx_run (production_run_id),
  CONSTRAINT fk_inventory_tx_material
    FOREIGN KEY (material_id) REFERENCES materials (material_id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_inventory_tx_batch
    FOREIGN KEY (batch_id) REFERENCES material_batches (batch_id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_inventory_tx_run
    FOREIGN KEY (production_run_id) REFERENCES production_runs (production_run_id)
    ON DELETE SET NULL,
  CONSTRAINT chk_inventory_tx_quantity_positive CHECK (quantity > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS material_daily_usage (
  material_daily_usage_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  material_id BIGINT UNSIGNED NOT NULL,
  usage_date DATE NOT NULL,
  quantity DECIMAL(14,3) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (material_daily_usage_id),
  UNIQUE KEY uq_material_daily_usage (material_id, usage_date),
  KEY ix_daily_usage_date (usage_date),
  CONSTRAINT fk_daily_usage_material
    FOREIGN KEY (material_id) REFERENCES materials (material_id)
    ON DELETE CASCADE,
  CONSTRAINT chk_daily_usage_positive CHECK (quantity >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS procurement_contacts (
  procurement_contact_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  scenario_id BIGINT UNSIGNED NOT NULL,
  contact_name VARCHAR(160) NOT NULL,
  email_address VARCHAR(254) NULL,
  phone_number VARCHAR(40) NULL,
  preferred_channel ENUM('EMAIL', 'SMS', 'DASHBOARD') NOT NULL DEFAULT 'DASHBOARD',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (procurement_contact_id),
  UNIQUE KEY uq_procurement_contact (scenario_id, email_address),
  CONSTRAINT fk_procurement_contacts_scenario
    FOREIGN KEY (scenario_id) REFERENCES demo_scenarios (scenario_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS alert_notifications (
  alert_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  scenario_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NULL,
  batch_id BIGINT UNSIGNED NULL,
  alert_key VARCHAR(255) NOT NULL,
  alert_type ENUM('LOW_STOCK', 'NEAR_EXPIRY', 'PREDICTED_STOCKOUT') NOT NULL,
  severity ENUM('INFO', 'WARNING', 'CRITICAL') NOT NULL,
  alert_title VARCHAR(255) NOT NULL,
  alert_message VARCHAR(1000) NOT NULL,
  is_resolved TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  resolved_at DATETIME(6) NULL,
  PRIMARY KEY (alert_id),
  UNIQUE KEY uq_alert_notifications_key (alert_key),
  KEY ix_alerts_scenario_open (scenario_id, is_resolved, created_at),
  KEY ix_alerts_material_open (material_id, is_resolved),
  CONSTRAINT fk_alerts_scenario
    FOREIGN KEY (scenario_id) REFERENCES demo_scenarios (scenario_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_alerts_material
    FOREIGN KEY (material_id) REFERENCES materials (material_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_alerts_batch
    FOREIGN KEY (batch_id) REFERENCES material_batches (batch_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Dashboard-friendly MySQL view: stock balance, rolling 14-day use, RUL, and runout prediction.
CREATE OR REPLACE VIEW vw_material_health AS
SELECT
  s.scenario_code,
  s.scenario_name,
  m.material_id,
  m.material_code,
  m.material_name,
  m.category,
  m.unit,
  m.safety_stock,
  m.reorder_lead_days,
  COALESCE(stock.on_hand, 0) AS on_hand,
  daily_usage.avg_daily_usage,                    -- changed here
  CASE
    WHEN daily_usage.avg_daily_usage > 0 THEN ROUND(COALESCE(stock.on_hand, 0) / daily_usage.avg_daily_usage, 1)
    ELSE NULL
  END AS projected_days_cover,
  CASE
    WHEN daily_usage.avg_daily_usage > 0 THEN DATE_ADD(CURDATE(), INTERVAL CEIL(COALESCE(stock.on_hand, 0) / daily_usage.avg_daily_usage) DAY)
    ELSE NULL
  END AS predicted_runout_date,
  oldest.oldest_expiry_date,
  CASE
    WHEN oldest.oldest_expiry_date IS NOT NULL THEN DATEDIFF(oldest.oldest_expiry_date, CURDATE())
    ELSE NULL
  END AS oldest_batch_rul_days,
  CASE
    WHEN COALESCE(stock.on_hand, 0) <= m.safety_stock THEN 'LOW'
    WHEN daily_usage.avg_daily_usage > 0
      AND (COALESCE(stock.on_hand, 0) / daily_usage.avg_daily_usage) <= (m.reorder_lead_days + 3) THEN 'WATCH'
    ELSE 'HEALTHY'
  END AS stock_status
FROM materials AS m
INNER JOIN demo_scenarios AS s ON s.scenario_id = m.scenario_id
LEFT JOIN (
  SELECT material_id, SUM(quantity_remaining) AS on_hand
  FROM material_batches
  WHERE quantity_remaining > 0
  GROUP BY material_id
) AS stock ON stock.material_id = m.material_id
LEFT JOIN (
  SELECT material_id, SUM(quantity) / 14 AS avg_daily_usage
  FROM material_daily_usage
  WHERE usage_date >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
  GROUP BY material_id
) AS daily_usage ON daily_usage.material_id = m.material_id     -- changed here
LEFT JOIN (
  SELECT material_id, MIN(expiry_date) AS oldest_expiry_date
  FROM material_batches
  WHERE quantity_remaining > 0
  GROUP BY material_id
) AS oldest ON oldest.material_id = m.material_id;

DELIMITER $$

-- Observer policy: call after a receipt, adjustment, or FIFO production run.
-- It creates, refreshes, or reopens one alert per stable alert key.
CREATE PROCEDURE sp_evaluate_inventory_alerts(IN p_scenario_code VARCHAR(16))
BEGIN
  DECLARE v_scenario_id BIGINT UNSIGNED DEFAULT NULL;

  SELECT scenario_id
    INTO v_scenario_id
    FROM demo_scenarios
   WHERE scenario_code = p_scenario_code;

  IF v_scenario_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Unknown scenario code.';
  END IF;

  INSERT INTO alert_notifications (
    scenario_id, material_id, batch_id, alert_key, alert_type, severity, alert_title, alert_message
  )
  SELECT
    h.scenario_id,
    h.material_id,
    NULL,
    CONCAT('LOW_STOCK:', h.material_id),
    'LOW_STOCK',
    CASE WHEN h.on_hand <= (h.safety_stock / 2) THEN 'CRITICAL' ELSE 'WARNING' END,
    CONCAT(h.material_name, ' is below safety stock'),
    CONCAT(
      FORMAT(h.on_hand, 3), ' ', h.unit, ' remain versus a ',
      FORMAT(h.safety_stock, 3), ' ', h.unit, ' safety stock level.'
    )
  FROM vw_material_health AS h
  WHERE h.scenario_code = p_scenario_code
    AND h.on_hand <= h.safety_stock
  ON DUPLICATE KEY UPDATE
    scenario_id = VALUES(scenario_id),
    material_id = VALUES(material_id),
    batch_id = VALUES(batch_id),
    alert_type = VALUES(alert_type),
    severity = VALUES(severity),
    alert_title = VALUES(alert_title),
    alert_message = VALUES(alert_message),
    is_resolved = 0,
    resolved_at = NULL;

  INSERT INTO alert_notifications (
    scenario_id, material_id, batch_id, alert_key, alert_type, severity, alert_title, alert_message
  )
  SELECT
    v_scenario_id,
    m.material_id,
    b.batch_id,
    CONCAT('NEAR_EXPIRY:', b.batch_id),
    'NEAR_EXPIRY',
    CASE WHEN DATEDIFF(b.expiry_date, CURDATE()) <= 7 THEN 'CRITICAL' ELSE 'WARNING' END,
    CONCAT(b.batch_number, ' needs priority use'),
    CONCAT(
      FORMAT(b.quantity_remaining, 3), ' ', m.unit, ' of ', m.material_name,
      ' expire in ', GREATEST(DATEDIFF(b.expiry_date, CURDATE()), 0), ' day(s).'
    )
  FROM material_batches AS b
  INNER JOIN materials AS m ON m.material_id = b.material_id
  WHERE m.scenario_id = v_scenario_id
    AND b.quantity_remaining > 0
    AND DATEDIFF(b.expiry_date, CURDATE()) BETWEEN 0 AND 14
  ON DUPLICATE KEY UPDATE
    scenario_id = VALUES(scenario_id),
    material_id = VALUES(material_id),
    batch_id = VALUES(batch_id),
    alert_type = VALUES(alert_type),
    severity = VALUES(severity),
    alert_title = VALUES(alert_title),
    alert_message = VALUES(alert_message),
    is_resolved = 0,
    resolved_at = NULL;
END$$

-- Atomic FIFO engine. It locks batches in received-date/batch-number order and either
-- records every deduction or rolls the whole production run back on an error/shortage.
CREATE PROCEDURE sp_record_fifo_production(
  IN p_scenario_code VARCHAR(16),
  IN p_product_code VARCHAR(64),
  IN p_output_quantity DECIMAL(14,3),
  IN p_created_by VARCHAR(120),
  IN p_run_notes VARCHAR(500)
)
BEGIN
  DECLARE v_scenario_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_product_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_output_unit VARCHAR(16) DEFAULT NULL;
  DECLARE v_production_run_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_material_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_material_name VARCHAR(160) DEFAULT NULL;
  DECLARE v_quantity_per_output DECIMAL(14,5) DEFAULT 0;
  DECLARE v_required_quantity DECIMAL(14,3) DEFAULT 0;
  DECLARE v_remaining_to_issue DECIMAL(14,3) DEFAULT 0;
  DECLARE v_batch_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_batch_number VARCHAR(64) DEFAULT NULL;
  DECLARE v_batch_remaining DECIMAL(14,3) DEFAULT 0;
  DECLARE v_quantity_to_issue DECIMAL(14,3) DEFAULT 0;
  DECLARE v_run_number VARCHAR(64) DEFAULT NULL;
  DECLARE v_message VARCHAR(500) DEFAULT NULL;
  DECLARE v_done TINYINT(1) DEFAULT 0;

  DECLARE recipe_cursor CURSOR FOR
    SELECT r.material_id, m.material_name, r.quantity_per_output
      FROM product_recipes AS r
      INNER JOIN materials AS m ON m.material_id = r.material_id
     WHERE r.product_id = v_product_id
     ORDER BY r.recipe_id;

  DECLARE batch_cursor CURSOR FOR
    SELECT batch_id, batch_number, quantity_remaining
      FROM material_batches
     WHERE material_id = v_material_id
       AND quantity_remaining > 0
     ORDER BY received_at ASC, batch_number ASC
     FOR UPDATE;

  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  IF p_output_quantity IS NULL OR p_output_quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Output quantity must be greater than zero.';
  END IF;

  START TRANSACTION;

  SELECT scenario_id INTO v_scenario_id
    FROM demo_scenarios
   WHERE scenario_code = p_scenario_code;
  IF v_scenario_id IS NULL THEN
    SET v_message = 'Unknown scenario code.';
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_message;
  END IF;

  SET v_done = 0;
  SELECT product_id, output_unit INTO v_product_id, v_output_unit
    FROM products
   WHERE scenario_id = v_scenario_id
     AND product_code = p_product_code
     AND is_active = 1;
  IF v_product_id IS NULL THEN
    SET v_message = 'Unknown or inactive product code for this scenario.';
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_message;
  END IF;

  SET v_run_number = CONCAT(
    p_scenario_code, '-PR-', DATE_FORMAT(UTC_TIMESTAMP(), '%Y%m%d%H%i%s'), '-',
    LPAD(FLOOR(RAND() * 10000), 4, '0')
  );

  INSERT INTO production_runs (
    scenario_id, product_id, run_number, output_quantity, output_unit, run_notes, created_by
  ) VALUES (
    v_scenario_id, v_product_id, v_run_number, p_output_quantity, v_output_unit,
    NULLIF(TRIM(p_run_notes), ''), COALESCE(NULLIF(TRIM(p_created_by), ''), 'Dino')
  );
  SET v_production_run_id = LAST_INSERT_ID();

  SET v_done = 0;
  OPEN recipe_cursor;
  recipe_loop: LOOP
    FETCH recipe_cursor INTO v_material_id, v_material_name, v_quantity_per_output;
    IF v_done = 1 THEN
      LEAVE recipe_loop;
    END IF;

    SET v_required_quantity = ROUND(v_quantity_per_output * p_output_quantity, 3);
    SET v_remaining_to_issue = v_required_quantity;
    SET v_done = 0;
    OPEN batch_cursor;

    batch_loop: LOOP
      FETCH batch_cursor INTO v_batch_id, v_batch_number, v_batch_remaining;
      IF v_done = 1 OR v_remaining_to_issue <= 0 THEN
        LEAVE batch_loop;
      END IF;

      SET v_quantity_to_issue = LEAST(v_remaining_to_issue, v_batch_remaining);
      UPDATE material_batches
         SET quantity_remaining = quantity_remaining - v_quantity_to_issue
       WHERE batch_id = v_batch_id;

      INSERT INTO inventory_transactions (
        material_id, batch_id, production_run_id, transaction_type, quantity, transaction_note
      ) VALUES (
        v_material_id, v_batch_id, v_production_run_id, 'CONSUMPTION', v_quantity_to_issue,
        CONCAT('FIFO issue for ', v_run_number, ' / ', p_product_code)
      );

      SET v_remaining_to_issue = v_remaining_to_issue - v_quantity_to_issue;
    END LOOP;
    CLOSE batch_cursor;

    IF v_remaining_to_issue > 0 THEN
      SET v_message = CONCAT(
        'Insufficient stock for ', v_material_name, '. Short by ',
        FORMAT(v_remaining_to_issue, 3), ' unit(s).'
      );
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_message;
    END IF;

    SET v_done = 0;
  END LOOP;
  CLOSE recipe_cursor;

  CALL sp_evaluate_inventory_alerts(p_scenario_code);
  COMMIT;

  SELECT
    pr.production_run_id,
    pr.run_number,
    p.product_code,
    p.product_name,
    pr.output_quantity,
    pr.output_unit,
    pr.produced_at
  FROM production_runs AS pr
  INNER JOIN products AS p ON p.product_id = pr.product_id
  WHERE pr.production_run_id = v_production_run_id;
END$$

DELIMITER ;
