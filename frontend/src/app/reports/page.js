import SectionPage from "@/components/dashboard/SectionPage";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Reports | Northstar", description: "Review your Northstar store reports." };

export default async function ReportsPage() {
  const result = await requireAuth("/reports");
  return <SectionPage section="Reports" initialUser={result.user}/>;
}
