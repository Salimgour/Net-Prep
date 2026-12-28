import { AuthRuntimePage } from "@/components/auth/AuthRuntimePage";

export default function LoginPage() {
  return (
    <AuthRuntimePage
      mode="login"
      loadingText="Preparing your PrepOrbit workspace sign-in..."
    />
  );
}
