import { connection, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/supabase/api-auth";

export async function GET() {
  await connection();
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const serverKeyConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({ serverKeyConfigured });
}
