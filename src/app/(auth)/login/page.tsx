import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "./LoginForm";
export default async function LoginPage() {
  return (
    <AuthLayout mode="login">
      <LoginForm />
    </AuthLayout>
  );
}
