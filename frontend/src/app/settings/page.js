import SectionPage from "@/components/dashboard/SectionPage";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Settings | Northstar", description: "Manage your Northstar workspace settings." };

export default async function SettingsPage() {
  const result = await requireAuth("/settings");
  return <SectionPage section="Settings" initialUser={result.user}/>;
}
