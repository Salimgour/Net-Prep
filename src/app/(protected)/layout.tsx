import { Loader2 } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PrepOrbitLogo } from "@/components/ui/PrepOrbitLogo";
import { TrackerProvider } from "@/context/TrackerContext";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { getAuthenticatedServerContext } from "@/lib/supabase/server";
import { loadUserTrackerPayload } from "@/lib/supabase/tracker-dal";

async function ProtectedWorkspaceGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthenticatedServerContext();
  if (!auth) {
    redirect("/login");
  }

  const initialPayload = await loadUserTrackerPayload(auth.supabase, auth.user);
  const supabaseConfig = getSupabaseConfig();

  return (
    <TrackerProvider
      initialPayload={initialPayload}
      supabaseConfig={supabaseConfig}
    >
      <AppShell>{children}</AppShell>
    </TrackerProvider>
  );
}

function WorkspaceLoadingFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] text-slate-700 dark:text-slate-300 gap-3.5 px-4">
      <PrepOrbitLogo size="lg" />
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        <Loader2 className="h-4 w-4 animate-spin text-blue-700 dark:text-blue-400" />
        <span>Loading your PrepOrbit workspace...</span>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Plan Smart. Prepare Deep. Achieve More.
      </p>
    </div>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceLoadingFallback />}>
      <ProtectedWorkspaceGate>{children}</ProtectedWorkspaceGate>
    </Suspense>
  );
}
