import SectionPage from "@/components/dashboard/SectionPage";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Products | Northstar", description: "Manage your Northstar store products and inventory." };

export default async function ProductsPage() {
  const result = await requireAuth("/products");
  return <SectionPage section="Products" initialUser={result.user}/>;
}
