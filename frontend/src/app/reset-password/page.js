import PasswordRecoveryScreen from "@/components/auth/PasswordRecoveryScreen";

export const metadata = { title: "Choose a new password | Northstar", description: "Set a new password for your Northstar account." };

export const instant = false;

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  return <PasswordRecoveryScreen mode="reset" initialToken={params?.token || ""}/>;
}
