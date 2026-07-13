import type { DashboardData } from "./dashboard-types";

type ScenarioCode = "A" | "B";

const SCENARIO_META: Record<ScenarioCode, Omit<DashboardData["scenario"], "code" | "name" | "ownerName">> = {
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

let demoState: Record<ScenarioCode, DashboardData> | undefined;

function today() {
  return new Date().toISOString().slice(0, 10);
}

function dayOffset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function humanDate(date: Date) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

function buildDemoState(): Record<ScenarioCode, DashboardData> {
  const now = new Date();
  const lastRefresh = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(now);

  // ─── Option A: Biscuit line ──────────────────────────────────────────────
  const aBatches: DashboardData["batches"] = [
    { id: 101, materialName: "Baker's flour", materialId: 1, batchCode: "FLR-2405-A", supplier: "Northfield Milling", receivedAt: dayOffset(-38), expiryDate: dayOffset(12), quantityRemaining: 86, unit: "kg", daysRemaining: 12, health: "Watch" },
    { id: 102, materialName: "Baker's flour", materialId: 1, batchCode: "FLR-2406-B", supplier: "Northfield Milling", receivedAt: dayOffset(-17), expiryDate: dayOffset(58), quantityRemaining: 412, unit: "kg", daysRemaining: 58, health: "Good" },
    { id: 103, materialName: "Granulated sugar", materialId: 2, batchCode: "SGR-2405-C", supplier: "Cane & Co.", receivedAt: dayOffset(-31), expiryDate: dayOffset(126), quantityRemaining: 142, unit: "kg", daysRemaining: 126, health: "Good" },
    { id: 104, materialName: "Granulated sugar", materialId: 2, batchCode: "SGR-2406-A", supplier: "Cane & Co.", receivedAt: dayOffset(-8), expiryDate: dayOffset(162), quantityRemaining: 278, unit: "kg", daysRemaining: 162, health: "Good" },
    { id: 105, materialName: "Unsalted butter", materialId: 3, batchCode: "BTR-2405-D", supplier: "Meadow Dairy", receivedAt: dayOffset(-23), expiryDate: dayOffset(8), quantityRemaining: 73, unit: "kg", daysRemaining: 8, health: "Critical" },
    { id: 106, materialName: "Unsalted butter", materialId: 3, batchCode: "BTR-2406-A", supplier: "Meadow Dairy", receivedAt: dayOffset(-6), expiryDate: dayOffset(38), quantityRemaining: 149, unit: "kg", daysRemaining: 38, health: "Good" },
    { id: 107, materialName: "Cocoa powder", materialId: 4, batchCode: "COC-2404-K", supplier: "Kivu Ingredients", receivedAt: dayOffset(-46), expiryDate: dayOffset(5), quantityRemaining: 18, unit: "kg", daysRemaining: 5, health: "Critical" },
    { id: 108, materialName: "Cocoa powder", materialId: 4, batchCode: "COC-2406-M", supplier: "Kivu Ingredients", receivedAt: dayOffset(-9), expiryDate: dayOffset(95), quantityRemaining: 98, unit: "kg", daysRemaining: 95, health: "Good" },
    { id: 109, materialName: "Sunflower lecithin", materialId: 5, batchCode: "LEC-2403-H", supplier: "ClearBlend Foods", receivedAt: dayOffset(-70), expiryDate: dayOffset(36), quantityRemaining: 9, unit: "kg", daysRemaining: 36, health: "Good" },
  ];

  const aMaterials: DashboardData["materials"] = [
    { id: 1, sku: "RM-FLR-001", name: "Baker's flour", category: "Dry goods", unit: "kg", onHand: 498, safetyStock: 300, coverageDays: 12, predictedRunout: humanDate(new Date(now.getTime() + 12 * 86400000)), oldestBatchDays: 12, status: "Healthy", sourceName: null, sourceUrl: null },
    { id: 2, sku: "RM-SGR-002", name: "Granulated sugar", category: "Dry goods", unit: "kg", onHand: 420, safetyStock: 180, coverageDays: 19, predictedRunout: humanDate(new Date(now.getTime() + 19 * 86400000)), oldestBatchDays: 126, status: "Healthy", sourceName: null, sourceUrl: null },
    { id: 3, sku: "RM-BTR-003", name: "Unsalted butter", category: "Chilled", unit: "kg", onHand: 222, safetyStock: 110, coverageDays: 14, predictedRunout: humanDate(new Date(now.getTime() + 14 * 86400000)), oldestBatchDays: 8, status: "Watch", sourceName: null, sourceUrl: null },
    { id: 4, sku: "RM-COC-004", name: "Cocoa powder", category: "Dry goods", unit: "kg", onHand: 116, safetyStock: 55, coverageDays: 18, predictedRunout: humanDate(new Date(now.getTime() + 18 * 86400000)), oldestBatchDays: 5, status: "Watch", sourceName: null, sourceUrl: null },
    { id: 5, sku: "RM-LEC-005", name: "Sunflower lecithin", category: "Additives", unit: "kg", onHand: 9, safetyStock: 12, coverageDays: 7, predictedRunout: humanDate(new Date(now.getTime() + 7 * 86400000)), oldestBatchDays: 36, status: "Low", sourceName: null, sourceUrl: null },
  ];

  const aAlerts: DashboardData["alerts"] = [
    { id: 1, type: "low_stock", severity: "warning", title: "Sunflower lecithin is below safety stock", message: "9 kg remain versus a 12 kg buffer. Create a replenishment request.", createdAt: humanDate(now) },
    { id: 2, type: "near_expiry", severity: "critical", title: "COC-2404-K needs priority use", message: "18 kg of Cocoa powder expire in 5 days. FIFO will select it first.", createdAt: humanDate(now) },
    { id: 3, type: "near_expiry", severity: "critical", title: "BTR-2405-D needs priority use", message: "73 kg of Unsalted butter expire in 8 days. FIFO will select it first.", createdAt: humanDate(now) },
  ];

  const a: DashboardData = {
    materials: aMaterials,
    batches: aBatches,
    alerts: aAlerts,
    totals: { activeMaterials: 5, attentionCount: 5, expiringValue: 91, totalOnHand: 1265 },
    fifoPreview: [
      { material: "Baker's flour", amount: 60, unit: "kg", steps: [{ batchCode: "FLR-2405-A", amount: 60, remaining: 26 }] },
      { material: "Granulated sugar", amount: 33, unit: "kg", steps: [{ batchCode: "SGR-2405-C", amount: 33, remaining: 109 }] },
      { material: "Unsalted butter", amount: 25, unit: "kg", steps: [{ batchCode: "BTR-2405-D", amount: 25, remaining: 48 }] },
    ],
    lastRefresh,
    demoMode: true,
    scenario: { code: "A", name: "Biscuit line demo", ownerName: "Dino", ...SCENARIO_META.A },
  };

  // ─── Option B: Juice, water & tomato sauce ───────────────────────────────
  const bBatches: DashboardData["batches"] = [
    { id: 201, materialName: "Mango puree concentrate", materialId: 11, batchCode: "MNG-2405-A", supplier: "TropiPure Ingredients", receivedAt: dayOffset(-28), expiryDate: dayOffset(11), quantityRemaining: 61, unit: "kg", daysRemaining: 11, health: "Watch" },
    { id: 202, materialName: "Mango puree concentrate", materialId: 11, batchCode: "MNG-2406-B", supplier: "TropiPure Ingredients", receivedAt: dayOffset(-5), expiryDate: dayOffset(90), quantityRemaining: 197, unit: "kg", daysRemaining: 90, health: "Good" },
    { id: 203, materialName: "Granulated sugar", materialId: 12, batchCode: "SGR-2405-F", supplier: "Cane & Co.", receivedAt: dayOffset(-34), expiryDate: dayOffset(142), quantityRemaining: 130, unit: "kg", daysRemaining: 142, health: "Good" },
    { id: 204, materialName: "Granulated sugar", materialId: 12, batchCode: "SGR-2406-C", supplier: "Cane & Co.", receivedAt: dayOffset(-7), expiryDate: dayOffset(170), quantityRemaining: 228, unit: "kg", daysRemaining: 170, health: "Good" },
    { id: 205, materialName: "Citric acid", materialId: 13, batchCode: "CIT-2404-P", supplier: "ClearBlend Foods", receivedAt: dayOffset(-41), expiryDate: dayOffset(19), quantityRemaining: 8, unit: "kg", daysRemaining: 19, health: "Watch" },
    { id: 206, materialName: "Citric acid", materialId: 13, batchCode: "CIT-2406-Q", supplier: "ClearBlend Foods", receivedAt: dayOffset(-6), expiryDate: dayOffset(120), quantityRemaining: 26, unit: "kg", daysRemaining: 120, health: "Good" },
    { id: 207, materialName: "Treated process water", materialId: 14, batchCode: "WTR-2406-01", supplier: "Dino Demo Water Treatment", receivedAt: dayOffset(-10), expiryDate: dayOffset(20), quantityRemaining: 3100, unit: "L", daysRemaining: 20, health: "Watch" },
    { id: 208, materialName: "Treated process water", materialId: 14, batchCode: "WTR-2406-02", supplier: "Dino Demo Water Treatment", receivedAt: dayOffset(-2), expiryDate: dayOffset(28), quantityRemaining: 7800, unit: "L", daysRemaining: 28, health: "Good" },
    { id: 209, materialName: "PET bottles", materialId: 15, batchCode: "PET-2405-R", supplier: "ClearPack", receivedAt: dayOffset(-37), expiryDate: dayOffset(220), quantityRemaining: 1240, unit: "each", daysRemaining: 220, health: "Good" },
    { id: 210, materialName: "PET bottles", materialId: 15, batchCode: "PET-2406-S", supplier: "ClearPack", receivedAt: dayOffset(-4), expiryDate: dayOffset(300), quantityRemaining: 6600, unit: "each", daysRemaining: 300, health: "Good" },
    { id: 211, materialName: "Tamper-evident caps", materialId: 16, batchCode: "CAP-2405-J", supplier: "SealRight", receivedAt: dayOffset(-33), expiryDate: dayOffset(9), quantityRemaining: 1450, unit: "each", daysRemaining: 9, health: "Critical" },
    { id: 212, materialName: "Tamper-evident caps", materialId: 16, batchCode: "CAP-2406-K", supplier: "SealRight", receivedAt: dayOffset(-4), expiryDate: dayOffset(260), quantityRemaining: 6500, unit: "each", daysRemaining: 260, health: "Good" },
    { id: 213, materialName: "Tomato paste", materialId: 17, batchCode: "TOM-2405-G", supplier: "RedField Produce", receivedAt: dayOffset(-25), expiryDate: dayOffset(6), quantityRemaining: 70, unit: "kg", daysRemaining: 6, health: "Critical" },
    { id: 214, materialName: "Tomato paste", materialId: 17, batchCode: "TOM-2406-H", supplier: "RedField Produce", receivedAt: dayOffset(-3), expiryDate: dayOffset(105), quantityRemaining: 265, unit: "kg", daysRemaining: 105, health: "Good" },
    { id: 215, materialName: "Fine salt", materialId: 18, batchCode: "SLT-2404-A", supplier: "Mineral Source", receivedAt: dayOffset(-52), expiryDate: dayOffset(170), quantityRemaining: 33, unit: "kg", daysRemaining: 170, health: "Good" },
    { id: 216, materialName: "Fine salt", materialId: 18, batchCode: "SLT-2406-B", supplier: "Mineral Source", receivedAt: dayOffset(-5), expiryDate: dayOffset(235), quantityRemaining: 110, unit: "kg", daysRemaining: 235, health: "Good" },
  ];

  const bMaterials: DashboardData["materials"] = [
    { id: 11, sku: "RM-MNG-101", name: "Mango puree concentrate", category: "Fruit concentrate", unit: "kg", onHand: 258, safetyStock: 70, coverageDays: 11, predictedRunout: humanDate(new Date(now.getTime() + 11 * 86400000)), oldestBatchDays: 11, status: "Watch", sourceName: null, sourceUrl: null },
    { id: 12, sku: "RM-SGR-102", name: "Granulated sugar", category: "Dry goods", unit: "kg", onHand: 358, safetyStock: 150, coverageDays: 35, predictedRunout: humanDate(new Date(now.getTime() + 35 * 86400000)), oldestBatchDays: 142, status: "Healthy", sourceName: null, sourceUrl: null },
    { id: 13, sku: "RM-CIT-103", name: "Citric acid", category: "Additives", unit: "kg", onHand: 34, safetyStock: 12, coverageDays: 97, predictedRunout: humanDate(new Date(now.getTime() + 97 * 86400000)), oldestBatchDays: 19, status: "Healthy", sourceName: null, sourceUrl: null },
    { id: 14, sku: "RM-WTR-104", name: "Treated process water", category: "Utilities", unit: "L", onHand: 10900, safetyStock: 2500, coverageDays: 17, predictedRunout: humanDate(new Date(now.getTime() + 17 * 86400000)), oldestBatchDays: 20, status: "Healthy", sourceName: null, sourceUrl: null },
    { id: 15, sku: "RM-PET-105", name: "PET bottles", category: "Packaging", unit: "each", onHand: 7840, safetyStock: 2000, coverageDays: 10, predictedRunout: humanDate(new Date(now.getTime() + 10 * 86400000)), oldestBatchDays: 220, status: "Watch", sourceName: null, sourceUrl: null },
    { id: 16, sku: "RM-CAP-106", name: "Tamper-evident caps", category: "Packaging", unit: "each", onHand: 7950, safetyStock: 2000, coverageDays: 10, predictedRunout: humanDate(new Date(now.getTime() + 10 * 86400000)), oldestBatchDays: 9, status: "Watch", sourceName: null, sourceUrl: null },
    { id: 17, sku: "RM-TOM-107", name: "Tomato paste", category: "Vegetable concentrate", unit: "kg", onHand: 335, safetyStock: 85, coverageDays: 12, predictedRunout: humanDate(new Date(now.getTime() + 12 * 86400000)), oldestBatchDays: 6, status: "Watch", sourceName: null, sourceUrl: null },
    { id: 18, sku: "RM-SLT-108", name: "Fine salt", category: "Dry goods", unit: "kg", onHand: 143, safetyStock: 25, coverageDays: 168, predictedRunout: humanDate(new Date(now.getTime() + 168 * 86400000)), oldestBatchDays: 170, status: "Healthy", sourceName: null, sourceUrl: null },
  ];

  const bAlerts: DashboardData["alerts"] = [
    { id: 10, type: "near_expiry", severity: "critical", title: "TOM-2405-G needs priority use", message: "70 kg of Tomato paste expire in 6 days. FIFO will select it first.", createdAt: humanDate(now) },
    { id: 11, type: "near_expiry", severity: "critical", title: "CAP-2405-J needs priority use", message: "1450 each of Tamper-evident caps expire in 9 days. FIFO will select it first.", createdAt: humanDate(now) },
    { id: 12, type: "near_expiry", severity: "warning", title: "MNG-2405-A needs priority use", message: "61 kg of Mango puree concentrate expire in 11 days. FIFO will select it first.", createdAt: humanDate(now) },
  ];

  const b: DashboardData = {
    materials: bMaterials,
    batches: bBatches,
    alerts: bAlerts,
    totals: { activeMaterials: 8, attentionCount: 8, expiringValue: 1581, totalOnHand: 27818 },
    fifoPreview: [
      { material: "Mango puree concentrate", amount: 54, unit: "kg", steps: [{ batchCode: "MNG-2405-A", amount: 54, remaining: 7 }] },
      { material: "Granulated sugar", amount: 30, unit: "kg", steps: [{ batchCode: "SGR-2405-F", amount: 30, remaining: 100 }] },
      { material: "Treated process water", amount: 960, unit: "L", steps: [{ batchCode: "WTR-2406-01", amount: 960, remaining: 2140 }] },
    ],
    lastRefresh,
    demoMode: true,
    scenario: { code: "B", name: "Juice, water & tomato sauce demo", ownerName: "Dino", ...SCENARIO_META.B },
  };

  return { A: a, B: b };
}

export function getDemoDashboardData(code: ScenarioCode): DashboardData {
  demoState ??= buildDemoState();
  const data = demoState[code];
  data.lastRefresh = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date());
  return structuredClone(data);
}

export function recordDemoProduction(code: ScenarioCode, productCode: string, outputQuantity: number) {
  demoState ??= buildDemoState();
  const data = demoState[code];

  // Simplified FIFO simulation: deduct from oldest batches of the first material
  const firstMaterial = data.batches[0];
  if (firstMaterial) {
    let remaining = Math.min(outputQuantity * 0.4, firstMaterial.quantityRemaining);
    for (const batch of data.batches) {
      if (remaining <= 0) break;
      if (batch.materialId === firstMaterial.materialId) {
        const deduct = Math.min(remaining, batch.quantityRemaining);
        batch.quantityRemaining -= deduct;
        remaining -= deduct;
      }
    }
    // Remove empty batches
    data.batches = data.batches.filter((b) => b.quantityRemaining > 0);
  }

  const runCode = `DEMO-${code}-${Date.now().toString(36).toUpperCase()}`;
  return { runCode, outputQuantity, allocation: [] };
}

export function resolveDemoAlert(code: ScenarioCode, alertId: number) {
  demoState ??= buildDemoState();
  const data = demoState[code];
  data.alerts = data.alerts.filter((a) => a.id !== alertId);
  return true;
}
