import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "./ResetPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout mode="reset">
      <ResetPasswordForm />
    </AuthLayout>
  );
}
