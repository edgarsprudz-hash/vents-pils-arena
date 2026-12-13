import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const allowedStatuses = ["NEW", "REVIEWING", "ACCEPTED", "REJECTED"] as const;
type Status = typeof allowedStatuses[number];

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Partnership service is not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function adminUser(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  const auth = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await auth.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: profile } = await database().from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return profile?.role === "SUPER_ADMIN" ? data.user : null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });
    const full_name = String(body.full_name || "").trim();
    const creator_type = String(body.creator_type || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const country = String(body.country || "").trim();
    const channel_url = String(body.channel_url || "").trim();
    const proposal = String(body.proposal || "").trim();
    const followers = String(body.followers || "").trim();
    const average_views = String(body.average_views || "").trim();
    const age = body.age === "" || body.age == null ? null : Number(body.age);
    const platforms = Array.isArray(body.platforms) ? body.platforms.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 6) : [];

    if (full_name.length < 2 || full_name.length > 100) return NextResponse.json({ error: "Enter a name between 2 and 100 characters." }, { status: 400 });
    if (!["Streamer", "Blogger", "YouTuber", "TikToker", "Influencer", "Other"].includes(creator_type)) return NextResponse.json({ error: "Choose a creator type." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (country.length < 2 || country.length > 80) return NextResponse.json({ error: "Enter your country." }, { status: 400 });
    if (age !== null && (!Number.isInteger(age) || age < 13 || age > 100)) return NextResponse.json({ error: "Enter a valid age." }, { status: 400 });
    if (!/^https?:\/\//i.test(channel_url) || channel_url.length > 1000) return NextResponse.json({ error: "Enter a valid channel URL." }, { status: 400 });
    if (proposal.length < 20 || proposal.length > 3000) return NextResponse.json({ error: "Your proposal must contain 20–3000 characters." }, { status: 400 });
    if (followers.length > 80 || average_views.length > 80) return NextResponse.json({ error: "Audience statistics are too long." }, { status: 400 });

    const { data, error } = await database().from("partnership_applications").insert({
      full_name, creator_type, email, country, age, platforms, channel_url,
      followers: followers || null, average_views: average_views || null, proposal
    }).select("id,created_at").single();
    if (error) {
      console.error("Partnership application insert failed:", error.message);
      return NextResponse.json({ error: "Could not submit the application. Please try again later." }, { status: 500 });
    }
    return NextResponse.json({ ok: true, application_id: data.id });
  } catch (error) {
    console.error("Partnership application error:", error);
    return NextResponse.json({ error: "Invalid request or service unavailable." }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  const user = await adminUser(request);
  if (!user) return NextResponse.json({ error: "Access denied." }, { status: 403 });
  const { data, error } = await database().from("partnership_applications").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load applications. Check the partnership migration." }, { status: 500 });
  return NextResponse.json({ applications: data || [] });
}

export async function PATCH(request: NextRequest) {
  const user = await adminUser(request);
  if (!user) return NextResponse.json({ error: "Access denied." }, { status: 403 });
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const status = String(body.status || "") as Status;
    const internal_note = typeof body.internal_note === "string" ? body.internal_note.trim().slice(0, 3000) : "";
    if (!id || !allowedStatuses.includes(status)) return NextResponse.json({ error: "Invalid application update." }, { status: 400 });
    const { error } = await database().from("partnership_applications").update({
      status, internal_note: internal_note || null, updated_at: new Date().toISOString()
    }).eq("id", id);
    if (error) return NextResponse.json({ error: "Could not update application." }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
