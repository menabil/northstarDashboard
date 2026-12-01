import AuthScreen from "@/components/auth/AuthScreen";

export const metadata = {
  title: "Sign in | Northstar",
  description: "Sign in to your Northstar dashboard.",
};

export const instant = false;

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  return <AuthScreen mode="login" authError={params?.authError}/>;
}
