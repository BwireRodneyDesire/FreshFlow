import InventoryDashboard from "@/components/inventory-dashboard";
import { getOptionBDashboardData } from "@/lib/mysql-option-b";

export const dynamic = "force-dynamic";

export default async function OptionBPage() {
  const data = await getOptionBDashboardData();
  return <InventoryDashboard data={data} />;
}
