import InventoryDashboard from "@/components/inventory-dashboard";
import { getMySqlDashboardData } from "@/lib/mysql-option-b";

export const dynamic = "force-dynamic";

export default async function OptionBPage() {
  const data = await getMySqlDashboardData("B");   // directly call with "B"
  return <InventoryDashboard data={data} />;
}