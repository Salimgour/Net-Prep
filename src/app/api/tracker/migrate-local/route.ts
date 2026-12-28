import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import {
  inspectExistingCloudData,
  migrateLocalStateToUser,
  type MigrationConflictMode,
} from "@/lib/supabase/migration";

interface MigrateLocalBody {
  action?: "inspect" | "migrate";
  rawLocalState?: unknown;
  conflictMode?: MigrationConflictMode;
  applySettings?: boolean;
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<MigrateLocalBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const body = parsed.body;

  try {
    if (body.action === "inspect") {
      const inspection = await inspectExistingCloudData(supabase, user);
      return NextResponse.json({ ok: true, ...inspection });
    }

    if (!body.rawLocalState || typeof body.rawLocalState !== "object") {
      return NextResponse.json(
        { error: "Valid localStorage tracker payload is required." },
        { status: 400 }
      );
    }

    const result = await migrateLocalStateToUser({
      supabase,
      user,
      rawLocalState: body.rawLocalState,
      conflictMode: body.conflictMode,
      applySettings: Boolean(body.applySettings),
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to migrate local tracker data.",
      },
      { status: 500 }
    );
  }
}
