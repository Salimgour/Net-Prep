import { AuthRuntimePage } from "@/components/auth/AuthRuntimePage";

export default function ForgotPasswordPage() {
  return (
    <AuthRuntimePage
      mode="forgot-password"
      loadingText="Loading password reset..."
    />
  );
}
