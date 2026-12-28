import React, { Suspense } from "react";
import { RoadmapView } from "@/components/roadmap/RoadmapView";

export default function RoadmapPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-40 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        </div>
      }
    >
      <RoadmapView />
    </Suspense>
  );
}
