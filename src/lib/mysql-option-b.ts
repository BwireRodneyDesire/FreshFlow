import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import type { DashboardData } from "@/lib/dashboard-types";
import { getDemoDashboardData, recordDemoProduction, resolveDemoAlert } from "@/lib/demo-data";

type ScenarioCode = "A" | "B";

type MysqlHealthRow = RowDataPacket & {
  material_id: number;
  material_code: string;
  material_name: string;
  category: string;
  unit: string;
  safety_stock: string | number;
  on_hand: string | number;
  avg_daily_usage: string | number | null;
  projected_days_cover: string | number | null;
  predicted_runout_date: string | null;
  oldest_batch_rul_days: number | null;
  stock_status: "HEALTHY" | "WATCH" | "LOW";
};

type MysqlBatchRow = RowDataPacket & {
  id: number;
  material_id: number;
  material_name: string;
  batch_code: string;
  supplier: string;
  received_at: string;
  expiry_date: string;
  quantity_remaining: string | number;
  unit: string;
  days_remaining: number;
};

type MysqlAlertRow = RowDataPacket & {
  id: number;
  alert_type: "LOW_STOCK" | "NEAR_EXPIRY" | "PREDICTED_STOCKOUT";
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  created_at: string;
};

type MysqlScenarioRow = RowDataPacket & {
  scenario_code: ScenarioCode;
  scenario_name: string;
  owner_name: string;
};

type MysqlRunRow = RowDataPacket & {
  run_number: string;
  output_quantity: string | number;
};

const SCENARIO_CONFIG: Record<ScenarioCode, Omit<DashboardData["scenario"], "code" | "name" | "ownerName">> = {
  A: {
    optionLabel: "Option A",
    productName: "Choco Oat Biscuits",
    productCode: "BIS-CHOCO-OAT",
    outputUnit: "kg",
    recipeSummary: "Flour · Sugar · Butter · Cocoa · Lecithin",
    productionEndpoint: "/api/production",
    alertEndpointPrefix: "/api/alerts",
  },
  B: {
    optionLabel: "Option B",
    productName: "Mango Nectar 1 L",
    productCode: "JUI-MANGO-1L",
    outputUnit: "bottles",
    recipeSummary: "Mango puree · Sugar · Citric acid · Water · Bottle · Cap",
    productionEndpoint: "/api/option-b/production",
    alertEndpointPrefix: "/api/option-b/alerts",
  },
};

const numberValue = (value: string | number | null) => (value === null ? 0 : Number(value));
const round = (value: number, digits = 1) => Number(value.toFixed(digits));

let mysqlPool: mysql.Pool | undefined;

export function isMySqlConfigured() {
  return Boolean(process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_PASSWORD && process.env.MYSQL_DATABASE);
}

function getMySqlPool() {
  if (mysqlPool) return mysqlPool;

  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const password = process.env.MYSQL_PASSWORD;
  const database = process.env.MYSQL_DATABASE;

  if (!host || !user || !password || !database) {
    throw new Error(
      "MySQL is not configured. Copy .env.option-b.example to .env.local, start Docker with mysql/start-option-b.ps1 or mysql/start-option-b.sh, then restart npm run dev.",
    );
  }

  mysqlPool = mysql.createPool({
    host,
    port: Number(process.env.MYSQL_PORT ?? 3307),
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 8,
    decimalNumbers: true,
    dateStrings: true,
    timezone: "Z",
  });
  return mysqlPool;
}

function humanDate(date: Date) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

function batchHealth(daysRemaining: number): "Good" | "Watch" | "Critical" {
  if (daysRemaining <= 7) return "Critical";
  if (daysRemaining <= 14) return "Watch";
  return "Good";
}

function materialStatus(status: MysqlHealthRow["stock_status"]): "Healthy" | "Watch" | "Low" {
  if (status === "LOW") return "Low";
  if (status === "WATCH") return "Watch";
  return "Healthy";
}

function validateScenarioCode(code: string): asserts code is ScenarioCode {
  if (code !== "A" && code !== "B") throw new Error("Unknown MySQL demo scenario.");
}

export async function getMySqlDashboardData(scenarioCode: ScenarioCode): Promise<DashboardData> {
  if (!isMySqlConfigured()) return getDemoDashboardData(scenarioCode);
  const pool = getMySqlPool();
  const [scenarioRows] = await pool.query<MysqlScenarioRow[]>(
    `SELECT scenario_code, scenario_name, owner_name
       FROM demo_scenarios
      WHERE scenario_code = ?
      LIMIT 1`,
    [scenarioCode],
  );
  const scenario = scenarioRows[0];
  if (!scenario) {
    throw new Error(`Option ${scenarioCode} is not seeded. Recreate the local MySQL volume and start the Docker stack again.`);
  }

  const [healthRows, batchRows, alertRows] = await Promise.all([
    pool.query<MysqlHealthRow[]>(
      `SELECT material_id, material_code, material_name, category, unit, safety_stock, on_hand,
              avg_daily_usage, projected_days_cover, predicted_runout_date, oldest_batch_rul_days, stock_status
         FROM vw_material_health
        WHERE scenario_code = ?
        ORDER BY material_name`,
      [scenarioCode],
    ),
    pool.query<MysqlBatchRow[]>(
      `SELECT b.batch_id AS id, b.material_id, m.material_name, b.batch_number AS batch_code,
              b.supplier_name AS supplier, DATE_FORMAT(b.received_at, '%Y-%m-%d') AS received_at,
              DATE_FORMAT(b.expiry_date, '%Y-%m-%d') AS expiry_date, b.quantity_remaining, m.unit,
              DATEDIFF(b.expiry_date, CURDATE()) AS days_remaining
         FROM material_batches AS b
         INNER JOIN materials AS m ON m.material_id = b.material_id
         INNER JOIN demo_scenarios AS s ON s.scenario_id = m.scenario_id
        WHERE s.scenario_code = ?
          AND b.quantity_remaining > 0
        ORDER BY b.expiry_date, b.received_at, b.batch_number`,
      [scenarioCode],
    ),
    pool.query<MysqlAlertRow[]>(
      `SELECT alert_id AS id, alert_type, severity, alert_title AS title, alert_message AS message,
              DATE_FORMAT(created_at, '%b %e') AS created_at
         FROM alert_notifications
        WHERE scenario_id = (SELECT scenario_id FROM demo_scenarios WHERE scenario_code = ?)
          AND is_resolved = 0
        ORDER BY created_at DESC
        LIMIT 8`,
      [scenarioCode],
    ),
  ]);

  const health = healthRows[0];
  const batches = batchRows[0];
  const openAlerts = alertRows[0];
  const batchesByMaterial = new Map<number, MysqlBatchRow[]>();
  for (const batch of batches) {
    const current = batchesByMaterial.get(batch.material_id) ?? [];
    current.push(batch);
    batchesByMaterial.set(batch.material_id, current);
  }

  const materials: DashboardData["materials"] = health.map((material) => {
    const cover = material.projected_days_cover === null ? null : round(numberValue(material.projected_days_cover));
    const predictedDate = material.predicted_runout_date ? new Date(`${material.predicted_runout_date}T00:00:00Z`) : null;
    return {
      id: material.material_id,
      sku: material.material_code,
      name: material.material_name,
      category: material.category,
      unit: material.unit,
      onHand: round(numberValue(material.on_hand)),
      safetyStock: round(numberValue(material.safety_stock)),
      coverageDays: cover,
      predictedRunout: predictedDate ? humanDate(predictedDate) : null,
      oldestBatchDays: material.oldest_batch_rul_days,
      status: materialStatus(material.stock_status),
      sourceName: "MySQL local demo data",
      sourceUrl: null,
    };
  });

  const fifoPreview: DashboardData["fifoPreview"] = materials.slice(0, 5).map((material) => {
    const dailyUse = numberValue(health.find((entry) => entry.material_id === material.id)?.avg_daily_usage ?? 0);
    let required = Math.min(material.onHand, Math.max(12, dailyUse * 1.5));
    const steps = (batchesByMaterial.get(material.id) ?? []).flatMap((batch) => {
      if (required <= 0) return [];
      const amount = Math.min(required, numberValue(batch.quantity_remaining));
      required -= amount;
      return [{ batchCode: batch.batch_code, amount: round(amount), remaining: round(numberValue(batch.quantity_remaining) - amount) }];
    });
    return { material: material.name, amount: round(steps.reduce((total, step) => total + step.amount, 0)), unit: material.unit, steps };
  });

  const config = SCENARIO_CONFIG[scenarioCode];
  return {
    materials,
    batches: batches.map((batch) => ({
      id: batch.id,
      materialName: batch.material_name,
      materialId: batch.material_id,
      batchCode: batch.batch_code,
      supplier: batch.supplier,
      receivedAt: batch.received_at,
      expiryDate: batch.expiry_date,
      quantityRemaining: round(numberValue(batch.quantity_remaining)),
      unit: batch.unit,
      daysRemaining: batch.days_remaining,
      health: batchHealth(batch.days_remaining),
    })),
    alerts: openAlerts.map((alert) => ({
      id: alert.id,
      type: alert.alert_type.toLowerCase(),
      severity: alert.severity === "CRITICAL" ? "critical" : alert.severity === "WARNING" ? "warning" : "info",
      title: alert.title,
      message: alert.message,
      createdAt: alert.created_at,
    })),
    totals: {
      activeMaterials: materials.length,
      attentionCount: materials.filter((material) => material.status !== "Healthy").length + batches.filter((batch) => batchHealth(batch.days_remaining) !== "Good").length,
      expiringValue: round(batches.filter((batch) => batch.days_remaining <= 14).reduce((total, batch) => total + numberValue(batch.quantity_remaining), 0)),
      totalOnHand: round(materials.reduce((total, material) => total + material.onHand, 0)),
    },
    fifoPreview,
    lastRefresh: new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date()),
    demoMode: false,
    scenario: {
      code: scenario.scenario_code,
      name: scenario.scenario_name.replace(/^Option [AB] · /, ""),
      ownerName: scenario.owner_name,
      ...config,
    },
  };
}

export async function recordMySqlProduction(input: {
  scenarioCode: ScenarioCode;
  productCode: string;
  outputQuantity: number;
  createdBy: string;
  notes?: string;
}) {
  validateScenarioCode(input.scenarioCode);
  const maximum = input.scenarioCode === "B" ? 50000 : 5000;
  if (!Number.isFinite(input.outputQuantity) || input.outputQuantity <= 0 || input.outputQuantity > maximum) {
    throw new Error(`Output quantity must be between 0 and ${maximum.toLocaleString()} ${SCENARIO_CONFIG[input.scenarioCode].outputUnit}.`);
  }

  if (!isMySqlConfigured()) return recordDemoProduction(input.scenarioCode, input.productCode, input.outputQuantity);

  const connection = await getMySqlPool().getConnection();
  try {
    const [result] = await connection.query<RowDataPacket[][]>(
      "CALL sp_record_fifo_production(?, ?, ?, ?, ?)",
      [
        input.scenarioCode,
        input.productCode,
        input.outputQuantity,
        input.createdBy || "Dino",
        input.notes?.trim() || `${SCENARIO_CONFIG[input.scenarioCode].optionLabel} local dashboard run`,
      ],
    );
    const run = result[0]?.[0] as MysqlRunRow | undefined;
    return { runCode: run?.run_number ?? `${SCENARIO_CONFIG[input.scenarioCode].optionLabel} FIFO run`, outputQuantity: input.outputQuantity, allocation: [] };
  } finally {
    connection.release();
  }
}

export async function resolveMySqlAlert(scenarioCode: ScenarioCode, alertId: number) {
  validateScenarioCode(scenarioCode);
  if (!isMySqlConfigured()) return resolveDemoAlert(scenarioCode, alertId);
  const [result] = await getMySqlPool().execute<ResultSetHeader>(
    `UPDATE alert_notifications
        SET is_resolved = 1, resolved_at = UTC_TIMESTAMP(6)
      WHERE alert_id = ?
        AND scenario_id = (SELECT scenario_id FROM demo_scenarios WHERE scenario_code = ?)
        AND is_resolved = 0`,
    [alertId, scenarioCode],
  );
  return result.affectedRows > 0;
}

export async function checkMySqlConnection() {
  if (!isMySqlConfigured()) return { configured: false, connected: false };
  await getMySqlPool().query("SELECT 1");
  return { configured: true, connected: true };
}

export const getOptionADashboardData = () => getMySqlDashboardData("A");
export const getOptionBDashboardData = () => getMySqlDashboardData("B");
export const recordOptionAProduction = (input: Omit<Parameters<typeof recordMySqlProduction>[0], "scenarioCode">) =>
  recordMySqlProduction({ ...input, scenarioCode: "A" });
export const recordOptionBProduction = (input: Omit<Parameters<typeof recordMySqlProduction>[0], "scenarioCode">) =>
  recordMySqlProduction({ ...input, scenarioCode: "B" });
export const resolveOptionAAlert = (alertId: number) => resolveMySqlAlert("A", alertId);
export const resolveOptionBAlert = (alertId: number) => resolveMySqlAlert("B", alertId);

export function getOptionBConnectionMessage() {
  return "MySQL is not connected yet. Start Docker with mysql/start-option-b.ps1 or mysql/start-option-b.sh, then restart npm run dev.";
}
