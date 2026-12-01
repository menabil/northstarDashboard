import SectionPage from "@/components/dashboard/SectionPage";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Analytics | Northstar", description: "Explore your Northstar store analytics." };

export default async function AnalyticsPage() {
  const result = await requireAuth("/analytics");
  return <SectionPage section="Analytics" initialUser={result.user}/>;
}
