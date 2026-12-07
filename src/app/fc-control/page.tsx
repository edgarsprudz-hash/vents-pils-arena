"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { supabase } from "../../lib/supabase";

type Scene = "live" | "intro" | "replay" | "halftime" | "fulltime" | "starting" | "standings";
type MatchState = {
  home: string; away: string; homeScore: number; awayScore: number;
  clock: number; running: boolean; scene: Scene; tournament: string; round: string;
  lastEvent: string; updatedAt: number;
};
const KEY = "va-fc-control-state-v1";
const initial: MatchState = { home: "PLAYER 1", away: "PLAYER 2", homeScore: 0, awayScore: 0, clock: 0, running: false, scene: "live", tournament: "EA FC CUP VENTSPILS", round: "FINAL", lastEvent: "", updatedAt: Date.now() };
const scenes: { id: Scene; label: string }[] = [
  { id: "starting", label: "STARTING SOON" }, { id: "intro", label: "PLAYER INTRO" }, { id: "live", label: "LIVE MATCH" },
  { id: "replay", label: "REPLAY" }, { id: "halftime", label: "HALF-TIME" }, { id: "fulltime", label: "FULL TIME" }, { id: "standings", label: "STANDINGS" }
];
const clockText = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
export default function FCControlPage() {
  const [match, setMatch] = useState<MatchState>(initial);
  const [notice, setNotice] = useState("CONNECTING TO OBS BRIDGE");
  const [syncStatus, setSyncStatus] = useState("CONNECTING");
  const latestMatch = useRef(match);
  const channelRef = useRef<any>(null);
  useEffect(() => { latestMatch.current = match; }, [match]);
  useEffect(() => {
    try { const saved = localStorage.getItem(KEY); if (saved) setMatch({ ...initial, ...JSON.parse(saved) }); } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ ...match, updatedAt: Date.now() }));
  }, [match]);
  useEffect(() => {
    if (!supabase) { setSyncStatus("SUPABASE NOT CONFIGURED"); setNotice("REALTIME CONNECTION UNAVAILABLE"); return; }
    const channel = supabase.channel("va-fc-control", { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "match-state" }, ({ payload }) => {
        if (payload?.state) setMatch({ ...initial, ...payload.state });
      });
    channelRef.current = channel;
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        setSyncStatus("OBS BRIDGE CONNECTED"); setNotice("REALTIME SYNC ACTIVE");
        channel.send({ type: "broadcast", event: "match-state", payload: { state: latestMatch.current } });
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        setSyncStatus("CONNECTION ERROR"); setNotice("CHECK SUPABASE REALTIME");
      }
    });
    return () => { channelRef.current = null; void supabase.removeChannel(channel); };
  }, []);
  useEffect(() => {
    if (syncStatus !== "OBS BRIDGE CONNECTED" || !channelRef.current) return;
    channelRef.current.send({ type: "broadcast", event: "match-state", payload: { state: { ...match, updatedAt: Date.now() } } });
  }, [match, syncStatus]);
  useEffect(() => {
    if (!match.running) return;
    const id = window.setInterval(() => setMatch(m => ({ ...m, clock: m.clock + 1 })), 1000);
    return () => window.clearInterval(id);
  }, [match.running]);
  const update = (patch: Partial<MatchState>) => setMatch(m => ({ ...m, ...patch }));
  const goal = (side: "home" | "away") => {
    setMatch(m => ({ ...m, homeScore: m.homeScore + (side === "home" ? 1 : 0), awayScore: m.awayScore + (side === "away" ? 1 : 0), scene: "replay", lastEvent: `GOAL · ${side === "home" ? m.home : m.away} · ${clockText(m.clock)}` }));
    setNotice("GOAL EVENT SENT TO OVERLAY");
  };
  const reset = () => { if (confirm("Reset match score and clock?")) { setMatch({ ...initial, home: match.home, away: match.away, tournament: match.tournament, round: match.round }); setNotice("MATCH RESET"); } };
  const selected = useMemo(() => scenes.find(s => s.id === match.scene)?.label || "LIVE MATCH", [match.scene]);
  const button = (active = false): CSSProperties => ({ border: active ? "1px solid #ef233c" : "1px solid #303038", background: active ? "rgba(239,35,60,.16)" : "#17171c", color: active ? "#fff" : "#b9b9c3", borderRadius: 9, padding: "11px 13px", cursor: "pointer", fontWeight: 800, letterSpacing: ".06em", fontSize: 11 });
  const field: CSSProperties = { width: "100%", background: "#0c0c10", color: "#fff", border: "1px solid #303038", borderRadius: 9, padding: "12px 13px", outline: "none", fontSize: 14 };
  return <main style={{ minHeight: "100vh", background: "#09090c", color: "#f7f7f8", fontFamily: "Arial, Helvetica, sans-serif", padding: "28px clamp(16px,4vw,48px) 48px" }}>
    <style>{`*{box-sizing:border-box}button:hover{filter:brightness(1.18)}input:focus{border-color:#ef233c!important}.panel{background:linear-gradient(145deg,#17171d,#101014);border:1px solid #292930;border-radius:16px;padding:20px}.muted{color:#8e8e99}.eyebrow{font-size:10px;letter-spacing:.22em;font-weight:900;color:#ef233c}.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:16px}@media(max-width:850px){.maincol,.sidecol{grid-column:span 12!important}.scenegrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}} .scenegrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}`}</style>
    <header style={{ maxWidth: 1400, margin: "0 auto 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 13 }}><div style={{ width: 42, height: 42, border: "2px solid #ef233c", transform: "rotate(45deg)", display: "grid", placeItems: "center" }}><span style={{ transform: "rotate(-45deg)", fontWeight: 1000, color: "#ef233c" }}>VA</span></div><div><div style={{ fontWeight: 1000, letterSpacing: ".14em" }}>VENTSPILS <span style={{ color: "#ef233c" }}>ARENA</span></div><div className="muted" style={{ fontSize: 10, letterSpacing: ".2em", marginTop: 4 }}>FC CONTROL / BROADCAST DESK</div></div></div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ width: 7, height: 7, background: syncStatus === "OBS BRIDGE CONNECTED" ? "#22c55e" : "#f59e0b", borderRadius: 9 }} /><span className="muted" style={{ fontSize: 10, letterSpacing: ".12em" }}>{syncStatus}</span><a href="/fc-control/overlay" target="_blank" rel="noreferrer" style={{ color: "#fff", background: "#e11d35", padding: "11px 15px", borderRadius: 8, textDecoration: "none", fontSize: 11, fontWeight: 900, letterSpacing: ".08em" }}>OPEN OBS OVERLAY ↗</a></div>
    </header>
    <div style={{ maxWidth: 1400, margin: "0 auto" }}>
      <div style={{ marginBottom: 22 }}><div className="eyebrow">MATCH OPERATIONS / 01</div><h1 style={{ fontSize: "clamp(28px,4vw,44px)", margin: "8px 0 5px", fontWeight: 1000, letterSpacing: "-.04em" }}>BROADCAST <span style={{ color: "#ef233c" }}>CONTROL</span></h1><div className="muted" style={{ fontSize: 12 }}>Control the match graphics, score and live broadcast scenes.</div></div>
      <div className="grid">
        <section className="maincol" style={{ gridColumn: "span 8", display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><div className="eyebrow">LIVE MATCH PREVIEW</div><span style={{ color: match.running ? "#22c55e" : "#a1a1aa", fontSize: 10, fontWeight: 900, letterSpacing: ".15em" }}>{match.running ? "● CLOCK RUNNING" : "○ CLOCK PAUSED"}</span></div>
            <div style={{ background: "radial-gradient(ellipse at 50% 0%,rgba(180,20,40,.22),transparent 65%),#08080b", border: "1px solid #292930", borderRadius: 12, padding: "26px 18px", textAlign: "center" }}>
              <div className="muted" style={{ fontSize: 10, letterSpacing: ".24em", fontWeight: 900 }}>{match.tournament} · {match.round}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 12, marginTop: 20 }}>
                <div><div style={{ fontSize: "clamp(14px,2vw,22px)", fontWeight: 1000 }}>{match.home}</div><div className="muted" style={{ fontSize: 9, letterSpacing: ".2em", marginTop: 6 }}>HOME</div></div>
                <div style={{ fontSize: "clamp(38px,6vw,68px)", fontWeight: 1000, letterSpacing: "-.06em", fontVariantNumeric: "tabular-nums" }}>{match.homeScore}<span style={{ color: "#ef233c", padding: "0 9px" }}>:</span>{match.awayScore}</div>
                <div><div style={{ fontSize: "clamp(14px,2vw,22px)", fontWeight: 1000 }}>{match.away}</div><div className="muted" style={{ fontSize: 9, letterSpacing: ".2em", marginTop: 6 }}>AWAY</div></div>
              </div>
              <div style={{ marginTop: 15, color: "#ef233c", fontWeight: 900, fontSize: 20, fontVariantNumeric: "tabular-nums" }}>{clockText(match.clock)}</div>
              <div style={{ marginTop: 17, fontSize: 10, letterSpacing: ".2em", color: "#9b9ba5" }}>SCENE: {selected}</div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
              <button style={button()} onClick={() => update({ running: !match.running })}>{match.running ? "Ⅱ PAUSE CLOCK" : "▶ START CLOCK"}</button>
              <button style={button()} onClick={() => update({ clock: 0, running: false })}>RESET CLOCK</button>
              <button style={button()} onClick={() => update({ clock: match.clock + 60 })}>+1 MIN</button>
              <button style={button()} onClick={reset}>RESET MATCH</button>
            </div>
          </div>
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 14 }}>SCENE SWITCHER</div>
            <div className="scenegrid">{scenes.map(s => <button key={s.id} style={button(match.scene === s.id)} onClick={() => update({ scene: s.id })}>{s.label}</button>)}</div>
          </div>
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 14 }}>MATCH EVENTS</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <button style={{ ...button(), background: "#b5122a", color: "#fff", border: 0, padding: 16 }} onClick={() => goal("home")}>＋ GOAL · {match.home}</button>
              <button style={{ ...button(), background: "#b5122a", color: "#fff", border: 0, padding: 16 }} onClick={() => goal("away")}>＋ GOAL · {match.away}</button>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              <button style={button()} onClick={() => update({ scene: "replay" })}>▶ PLAY REPLAY TRANSITION</button>
              <button style={button()} onClick={() => update({ scene: "halftime", running: false })}>HALF-TIME</button>
              <button style={button()} onClick={() => update({ scene: "fulltime", running: false })}>FULL TIME</button>
              <button style={button()} onClick={() => update({ scene: "live" })}>RETURN TO LIVE</button>
            </div>
            <div className="muted" style={{ fontSize: 11, marginTop: 14 }}>Last event: {match.lastEvent || "No events yet"}</div>
          </div>
        </section>
        <aside className="sidecol" style={{ gridColumn: "span 4", display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 15 }}>MATCH CONFIGURATION</div>
            <label className="muted" style={{ fontSize: 10, display: "block", marginBottom: 6 }}>HOME PLAYER / TEAM</label><input value={match.home} onChange={e => update({ home: e.target.value })} style={field} />
            <label className="muted" style={{ fontSize: 10, display: "block", margin: "14px 0 6px" }}>AWAY PLAYER / TEAM</label><input value={match.away} onChange={e => update({ away: e.target.value })} style={field} />
            <label className="muted" style={{ fontSize: 10, display: "block", margin: "14px 0 6px" }}>TOURNAMENT</label><input value={match.tournament} onChange={e => update({ tournament: e.target.value })} style={field} />
            <label className="muted" style={{ fontSize: 10, display: "block", margin: "14px 0 6px" }}>STAGE / ROUND</label><input value={match.round} onChange={e => update({ round: e.target.value })} style={field} />
          </div>
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 12 }}>SCORE ADJUSTMENT</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div><div className="muted" style={{ fontSize: 10, marginBottom: 8 }}>HOME</div><div style={{ display: "flex", gap: 6 }}><button style={button()} onClick={() => update({ homeScore: Math.max(0, match.homeScore - 1) })}>−</button><button style={button()} onClick={() => update({ homeScore: match.homeScore + 1 })}>＋</button></div></div>
              <div><div className="muted" style={{ fontSize: 10, marginBottom: 8 }}>AWAY</div><div style={{ display: "flex", gap: 6 }}><button style={button()} onClick={() => update({ awayScore: Math.max(0, match.awayScore - 1) })}>−</button><button style={button()} onClick={() => update({ awayScore: match.awayScore + 1 })}>＋</button></div></div>
            </div>
          </div>
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 10 }}>OBS CONNECTION</div>
            <div style={{ fontSize: 13, fontWeight: 800 }}>Browser Source URL</div>
            <code style={{ display: "block", background: "#09090c", borderRadius: 8, padding: 10, marginTop: 8, color: "#f87186", fontSize: 11, overflowWrap: "anywhere" }}>{typeof window !== "undefined" ? window.location.origin : ""}/fc-control/overlay</code>
            <button style={{ ...button(), width: "100%", marginTop: 10 }} onClick={() => { navigator.clipboard?.writeText(window.location.origin + "/fc-control/overlay"); setNotice("OVERLAY URL COPIED"); }}>COPY OVERLAY URL</button>
            <div className="muted" style={{ fontSize: 10, marginTop: 10 }}>Add this URL as an OBS Browser Source. The control panel and OBS overlay sync through Supabase Realtime, including separate browser sessions.</div>
          </div>
          <div style={{ color: "#888891", fontSize: 10, letterSpacing: ".12em", padding: "0 4px" }}>● {notice}</div>
        </aside>
      </div>
      <footer className="muted" style={{ fontSize: 10, marginTop: 28, letterSpacing: ".12em" }}>VENTSPILS ARENA · FC CONTROL MVP · EA SPORTS FC 26</footer>
    </div>
  </main>;
}
