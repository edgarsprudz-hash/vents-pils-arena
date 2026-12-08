import type { SupabaseClient } from "@supabase/supabase-js";

const FROM = process.env.EMAIL_FROM || "VENTSPILS ARENA <noreply@ventspilsarena.lat>";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char));
}

export async function sendArenaEmail(to: string, subject: string, heading: string, message: string, detail?: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured.");
    return { success: false, error: "Email service is not configured." };
  }
  const html = `<!doctype html><html><body style="margin:0;background:#090a0d;color:#f5f5f5;font-family:Arial,sans-serif;padding:32px"><div style="max-width:560px;margin:auto;border:1px solid #292b31;background:#111317;padding:32px"><div style="color:#ef3038;font-weight:900;letter-spacing:3px">VENTSPILS ARENA</div><h1 style="font-size:25px;margin:28px 0 12px">${escapeHtml(heading)}</h1><p style="color:#c7c7c7;line-height:1.7">${escapeHtml(message)}</p>${detail ? `<div style="margin-top:22px;padding:16px;background:#1a1c21;border-left:3px solid #ef3038;color:#fff">${escapeHtml(detail)}</div>` : ""}<p style="margin-top:32px;color:#777;font-size:12px">Spēle sākas šeit · ventspilsarena.lat</p></div></body></html>`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
    cache: "no-store",
  });
  if (!response.ok) {
    const error = await response.text();
    console.error("Resend delivery failed:", response.status, error);
    return { success: false, error: "Email delivery failed." };
  }
  return { success: true };
}

export async function notifyTeamCaptains(
  db: SupabaseClient,
  tournamentId: string,
  teamNames: string[],
  subject: string,
  heading: string,
  message: string,
  detail?: string,
) {
  const names = [...new Set(teamNames.filter(Boolean))];
  if (!names.length) return;
  const { data: registrations, error } = await db
    .from("tournament_registrations")
    .select("user_id,team_name,status")
    .eq("tournament_id", tournamentId)
    .eq("status", "REGISTERED")
    .in("team_name", names);
  if (error) {
    console.error("Could not load tournament email recipients:", error.message);
    return;
  }
  const userIds = [...new Set((registrations || []).map((row) => row.user_id).filter(Boolean))];
  await Promise.all(userIds.map(async (userId) => {
    const { data } = await db.auth.admin.getUserById(userId);
    const email = data.user?.email;
    if (email) await sendArenaEmail(email, subject, heading, message, detail);
  }));
}
