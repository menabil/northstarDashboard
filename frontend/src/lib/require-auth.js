import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";

function loginUrl(path, error) {
  const query = new URLSearchParams({ redirectTo: path });
  if (error) query.set("authError", error);
  return `/login?${query.toString()}`;
}

export async function requireAuth(path) {
  const cookieStore = await cookies();
  const session = cookieStore.get("northstar_session");
  if (!session?.value) redirect(loginUrl(path));

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Cookie: `northstar_session=${encodeURIComponent(session.value)}` },
      cache: "no-store",
    });
  } catch {
    redirect(loginUrl(path, "auth-service-unavailable"));
  }

  if (response.status === 401) redirect(loginUrl(path));
  if (!response.ok) redirect(loginUrl(path, "auth-service-unavailable"));
  const result = await response.json().catch(() => null);
  if (!result?.user || typeof result.user.id !== "string" || !result.user.id) {
    redirect(loginUrl(path, "auth-service-unavailable"));
  }
  return result;
}
