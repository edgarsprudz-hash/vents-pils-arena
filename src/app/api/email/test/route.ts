import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendArenaEmail } from "../../../../lib/arena-email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\\s+/i, "");
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service || !process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Email service is not configured." }, { status: 503 });
  }

  const auth = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user }, error } = await auth.auth.getUser(token);
  if (error || !user?.email) return NextResponse.json({ error: "Valid account email required." }, { status: 401 });

  const db = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: profile } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile || !["SUPER_ADMIN", "ORGANIZER"].includes(profile.role)) {
    return NextResponse.json({ error: "Organizer access only." }, { status: 403 });
  }

  const result = await sendArenaEmail(
    user.email,
    "VENTSPILS ARENA | Test email",
    "Email delivery test",
    "This is a test message from VENTSPILS ARENA. If you received it, Resend delivery is working.",
    "Recipient: " + user.email,
  );

  return NextResponse.json(result, { status: result.success ? 200 : 502 });
}
