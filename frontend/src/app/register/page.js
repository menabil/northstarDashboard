import AuthScreen from "@/components/auth/AuthScreen";

export const metadata = {
  title: "Create account | Northstar",
  description: "Create your Northstar dashboard account.",
};

export const instant = false;

export default async function RegisterPage({ searchParams }) {
  const params = await searchParams;
  return <AuthScreen mode="register" authError={params?.authError}/>;
}
