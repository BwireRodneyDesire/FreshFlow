import InventoryDashboard from "@/components/inventory-dashboard";
import { getOptionADashboardData } from "@/lib/mysql-option-b";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getOptionADashboardData();
  return <InventoryDashboard data={data} />;
}
