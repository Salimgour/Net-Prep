import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { loadUserLearningPayload } from "@/lib/supabase/learning-dal";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const trackParam = searchParams.get("track")?.trim() || "dsa";
  if (!/^[a-z0-9_-]{1,64}$/i.test(trackParam)) {
    return NextResponse.json(
      { error: "Invalid learning track identifier." },
      { status: 400 }
    );
  }

  const payload = await loadUserLearningPayload(
    auth.supabase,
    auth.user,
    trackParam
  );
  if (!payload) {
    return NextResponse.json(
      { error: "Learning track not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ payload });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<{ track?: string }>(request);
  if (!parsed.ok) return parsed.response;

  const trackParam = parsed.body.track?.trim() || "dsa";
  const payload = await loadUserLearningPayload(
    auth.supabase,
    auth.user,
    trackParam
  );
  if (!payload) {
    return NextResponse.json(
      { error: "Learning track not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ payload });
}
