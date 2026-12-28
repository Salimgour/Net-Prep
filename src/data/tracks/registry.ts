import { JAVA_DSA_BUNDLE } from "@/data/tracks/java-dsa";
import type { LearningTrack, LearningTrackBundle } from "@/types/learning";

/**
 * Reusable platform catalog registry.
 * Future skill tracks (Java Programming, Python, SQL, Web Dev, Aptitude, etc.)
 * register their bundle here without modifying DB schemas or shared learning UI.
 */
export const LEARNING_TRACK_BUNDLES: Record<string, LearningTrackBundle> = {
  [JAVA_DSA_BUNDLE.track.slug]: JAVA_DSA_BUNDLE,
  [JAVA_DSA_BUNDLE.track.id]: JAVA_DSA_BUNDLE,
};

export const ALL_LEARNING_TRACKS: LearningTrack[] = [JAVA_DSA_BUNDLE.track];

export function getTrackBundleBySlugOrId(
  slugOrId: string
): LearningTrackBundle | null {
  return LEARNING_TRACK_BUNDLES[slugOrId] ?? null;
}
