import { redirect } from "next/navigation";

// No public landing page: the app starts at the dashboard, which sends
// signed-out visitors to the login screen.
export default function Home() {
  redirect("/dashboard");
}
