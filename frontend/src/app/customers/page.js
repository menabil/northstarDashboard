import SectionPage from "@/components/dashboard/SectionPage";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Customers | Northstar", description: "Manage and understand your Northstar store customers." };

export default async function CustomersPage() {
  const result = await requireAuth("/customers");
  return <SectionPage section="Customers" initialUser={result.user}/>;
}
