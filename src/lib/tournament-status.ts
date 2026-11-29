export type TournamentStatus = "DRAFT" | "REGISTRATION" | "UPCOMING" | "LIVE" | "COMPLETED" | "CANCELLED" | string;

export function getTournamentStatus(
  tournament: { status: string; event_date?: string | null; registration_end?: string | null },
  now = Date.now()
): string {
  const status = (tournament.status || "").toUpperCase();
  if (status === "DRAFT" || status === "CANCELLED" || status === "COMPLETED") return status;

  const start = tournament.event_date ? new Date(tournament.event_date).getTime() : NaN;
  if (Number.isFinite(start) && now >= start) return "LIVE";
  if (status === "LIVE") return "LIVE";

  const registrationEnd = tournament.registration_end
    ? new Date(tournament.registration_end).getTime()
    : NaN;
  if (status === "UPCOMING" || (Number.isFinite(registrationEnd) && now >= registrationEnd)) {
    return "UPCOMING";
  }
  return status || "DRAFT";
}
