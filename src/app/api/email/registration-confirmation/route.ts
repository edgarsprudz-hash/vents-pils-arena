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
  if (!url || !anon || !service) return NextResponse.json({ error: "Email service is not configured." }, { status: 503 });
  const auth = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user }, error } = await auth.auth.getUser(token);
  if (error || !user?.email) return NextResponse.json({ error: "Valid account email required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const tournamentId = typeof body.tournamentId === "string" ? body.tournamentId : "";
  if (!tournamentId) return NextResponse.json({ error: "Tournament ID is required." }, { status: 400 });
  const db = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: registration } = await db.from("tournament_registrations")
    .select("id,team_name,status").eq("tournament_id", tournamentId).eq("user_id", user.id)
    .in("status", ["PENDING", "REGISTERED"]).maybeSingle();
  if (!registration) return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  const { data: tournament } = await db.from("tournaments").select("title,game,event_date,location").eq("id", tournamentId).maybeSingle();
  const result = await sendArenaEmail(
    user.email,
    `Registration received: ${tournament?.title || "VENTSPILS ARENA tournament"}`,
    "Registration received",
    `Your registration for ${tournament?.title || "the tournament"} has been successfully submitted. The organizer will review it.`,
    [registration.team_name, tournament?.game, tournament?.event_date ? new Date(tournament.event_date).toLocaleString("en-GB") : "", tournament?.location].filter(Boolean).join(" · "),
  );
  return NextResponse.json(result, { status: result.success ? 200 : 502 });
}
