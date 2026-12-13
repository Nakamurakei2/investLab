import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "./LoginForm";
import { getCurrentUser } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const currentUser = await getCurrentUser();
  if (currentUser) redirect("/dashboard");

  return (
    <AuthLayout mode="login">
      <LoginForm />
    </AuthLayout>
  );
}
