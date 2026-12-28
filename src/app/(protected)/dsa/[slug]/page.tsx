import { ReusableTrackProblemPage } from "@/components/learning/TrackServerLoader";

export default function DsaProblemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ReusableTrackProblemPage trackSlug="dsa" paramsPromise={params} />;
}
