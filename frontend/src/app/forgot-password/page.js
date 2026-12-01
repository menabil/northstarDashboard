import PasswordRecoveryScreen from "@/components/auth/PasswordRecoveryScreen";

export const metadata = { title: "Reset password | Northstar", description: "Request a secure password reset link." };

export default function ForgotPasswordPage() {
  return <PasswordRecoveryScreen mode="request"/>;
}
