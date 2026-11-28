import { NextRequest, NextResponse } from "next/server";
import { requireSmmAdmin } from "../../../../lib/smm-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const admin = await requireSmmAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await admin.db
    .from("smm_daily_content")
    .select("content, generated_at, refresh_date")
    .order("generated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("SMM daily content read failed:", error.message);
    return NextResponse.json({ error: "Daily content storage is not ready. Apply the SMM database migration." }, { status: 503 });
  }
  return NextResponse.json({ content: data?.content ?? null, generatedAt: data?.generated_at ?? null, refreshDate: data?.refresh_date ?? null });
}
