import { AuthRuntimePage } from "@/components/auth/AuthRuntimePage";

export default function SignupPage() {
  return (
    <AuthRuntimePage
      mode="signup"
      loadingText="Preparing PrepOrbit account registration..."
    />
  );
}
