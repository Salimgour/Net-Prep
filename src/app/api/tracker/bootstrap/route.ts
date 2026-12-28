import { connection, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/supabase/api-auth";
import { loadUserTrackerPayload } from "@/lib/supabase/tracker-dal";

export async function GET() {
  await connection();
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const payload = await loadUserTrackerPayload(auth.supabase, auth.user);
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load user workspace from database.",
      },
      { status: 500 }
    );
  }
}
