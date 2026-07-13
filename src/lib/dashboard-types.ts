export type MaterialHealth = {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  onHand: number;
  safetyStock: number;
  coverageDays: number | null;
  predictedRunout: string | null;
  oldestBatchDays: number | null;
  status: "Healthy" | "Watch" | "Low";
  sourceName: string | null;
  sourceUrl: string | null;
};

export type BatchHealth = {
  id: number;
  materialName: string;
  materialId: number;
  batchCode: string;
  supplier: string;
  receivedAt: string;
  expiryDate: string;
  quantityRemaining: number;
  unit: string;
  daysRemaining: number;
  health: "Good" | "Watch" | "Critical";
};

export type AlertItem = {
  id: number;
  type: string;
  severity: "critical" | "warning" | "info";
  title: string;
  message: string;
  createdAt: string;
};

export type DashboardData = {
  materials: MaterialHealth[];
  batches: BatchHealth[];
  alerts: AlertItem[];
  totals: {
    activeMaterials: number;
    attentionCount: number;
    expiringValue: number;
    totalOnHand: number;
  };
  fifoPreview: {
    material: string;
    amount: number;
    unit: string;
    steps: { batchCode: string; amount: number; remaining: number }[];
  }[];
  lastRefresh: string;
  demoMode?: boolean;
  scenario: {
    code: string;
    optionLabel: string;
    name: string;
    ownerName: string;
    productName: string;
    productCode: string;
    outputUnit: string;
    recipeSummary: string;
    productionEndpoint: string;
    alertEndpointPrefix: string;
  };
};
