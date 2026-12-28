import { AuthRuntimePage } from "@/components/auth/AuthRuntimePage";

export default function ForgotPasswordPage() {
  return (
    <AuthRuntimePage
      mode="forgot-password"
      loadingText="Preparing PrepOrbit password recovery..."
    />
  );
}
