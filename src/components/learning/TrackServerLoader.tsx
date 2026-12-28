import { Loader2 } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { LearningTrackWorkspace } from "@/components/learning/LearningTrackWorkspace";
import { LearningWorkspaceProvider } from "@/components/learning/LearningWorkspaceContext";
import { ProblemDetailView } from "@/components/learning/ProblemDetailView";
import { getAuthenticatedServerContext } from "@/lib/supabase/server";
import { loadUserLearningPayload } from "@/lib/supabase/learning-dal";

async function TrackWorkspaceContent({ trackSlug }: { trackSlug: string }) {
  const auth = await getAuthenticatedServerContext();
  if (!auth) {
    redirect("/login");
  }
  const payload = await loadUserLearningPayload(
    auth.supabase,
    auth.user,
    trackSlug
  );
  if (!payload) {
    notFound();
  }

  return (
    <LearningWorkspaceProvider initialPayload={payload}>
      <LearningTrackWorkspace />
    </LearningWorkspaceProvider>
  );
}

async function TrackProblemContent({
  trackSlug,
  paramsPromise,
}: {
  trackSlug: string;
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const auth = await getAuthenticatedServerContext();
  if (!auth) {
    redirect("/login");
  }
  const payload = await loadUserLearningPayload(
    auth.supabase,
    auth.user,
    trackSlug
  );
  if (!payload) {
    notFound();
  }

  return (
    <LearningWorkspaceProvider initialPayload={payload}>
      <ProblemDetailView problemSlug={slug} />
    </LearningWorkspaceProvider>
  );
}

function TrackLoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <Loader2 className="h-6 w-6 animate-spin text-blue-700 dark:text-blue-400" />
      <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
        Loading your learning workspace...
      </p>
    </div>
  );
}

export function ReusableTrackPage({ trackSlug }: { trackSlug: string }) {
  return (
    <Suspense fallback={<TrackLoadingFallback />}>
      <TrackWorkspaceContent trackSlug={trackSlug} />
    </Suspense>
  );
}

export function ReusableTrackProblemPage({
  trackSlug,
  paramsPromise,
}: {
  trackSlug: string;
  paramsPromise: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<TrackLoadingFallback />}>
      <TrackProblemContent
        trackSlug={trackSlug}
        paramsPromise={paramsPromise}
      />
    </Suspense>
  );
}
