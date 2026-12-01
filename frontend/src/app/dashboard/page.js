import DashboardPage from "@/components/dashboard/DashboardPage";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Overview | Northstar", description: "See what is happening in your Northstar store." };

export default async function HomePage() {
  const result = await requireAuth("/dashboard");
  return <DashboardPage initialUser={result.user}/>;
}
