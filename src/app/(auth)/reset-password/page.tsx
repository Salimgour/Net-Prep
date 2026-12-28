import { AuthRuntimePage } from "@/components/auth/AuthRuntimePage";

export default function ResetPasswordPage() {
  return (
    <AuthRuntimePage
      mode="reset-password"
      loadingText="Loading PrepOrbit password reset..."
    />
  );
}
