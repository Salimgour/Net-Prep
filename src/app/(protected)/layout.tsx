import { Loader2 } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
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
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] text-slate-600 dark:text-slate-300 gap-3">
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      <p className="text-sm font-medium">Loading your private study workspace...</p>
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
