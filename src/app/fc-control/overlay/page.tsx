"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Scene = "live" | "intro" | "replay" | "halftime" | "fulltime" | "starting" | "standings";
type MatchState = {
  home: string; away: string; homeScore: number; awayScore: number;
  clock: number; running: boolean; scene: Scene; tournament: string;
  round: string; lastEvent: string; redHomeCards: number; redAwayCards: number;
};
const fallback: MatchState = {
  home: "PLAYER 1", away: "PLAYER 2", homeScore: 0, awayScore: 0,
  clock: 0, running: false, scene: "live", tournament: "EA FC CUP VENTSPILS",
  round: "FINAL", lastEvent: "", redHomeCards: 0, redAwayCards: 0
};
const time = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
const redCards = (count: number) => Array.from({ length: Math.min(count, 5) }, (_, i) => <i key={i} className="red-card" />);

export default function FCOverlayPage() {
  const [m, setM] = useState<MatchState>(fallback);
  const [sponsorIndex, setSponsorIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSponsorIndex(v => (v + 1) % 3), 25000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const channel = client.channel("va-fc-control", { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "match-state" }, ({ payload }) => {
        if (payload?.state) setM({ ...fallback, ...payload.state });
      }).subscribe((status) => {
        if (status === "SUBSCRIBED") {
          void channel.send({ type: "broadcast", event: "request-state", payload: {} });
        }
      });
    return () => { void client.removeChannel(channel); };
  }, []);
  const [clock, setClock] = useState(m.clock);
  useEffect(() => {
    setClock(m.clock);
    if (!m.running) return;
    const id = window.setInterval(() => setClock(v => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [m.clock, m.running]);
  const scene = m.scene;

  return <main className="overlay-root">
    <style>{`
      body:has(.overlay-root) [aria-label="Language selector"],body:has(.overlay-root) .va-ai-root{display:none!important}*{box-sizing:border-box}
      .overlay-root{width:100vw;height:100vh;overflow:hidden;background:transparent;color:#fff;font-family:Arial,Helvetica,sans-serif;position:relative}
      .hud{position:absolute;top:34px;left:50%;transform:translateX(-50%);width:min(920px,92vw);filter:drop-shadow(0 10px 24px rgba(0,0,0,.32));animation:enter .35s ease-out}
      .scorebar{height:82px;display:grid;grid-template-columns:minmax(0,1fr) 176px minmax(0,1fr);align-items:stretch;background:rgba(10,12,16,.96);border:1px solid rgba(255,255,255,.13);border-top:3px solid #e6293f}
      .team{display:flex;align-items:center;gap:14px;padding:0 24px;min-width:0}
      .team.home{justify-content:flex-end;text-align:right}
      .team.away{justify-content:flex-start;text-align:left}
      .team-name{font-size:clamp(14px,1.7vw,21px);font-weight:900;letter-spacing:.055em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .score{display:flex;align-items:center;justify-content:center;gap:13px;background:#171a20;border-left:1px solid #ffffff16;border-right:1px solid #ffffff16;font-size:42px;font-weight:900;letter-spacing:-.06em;font-variant-numeric:tabular-nums}
      .score .colon{font-size:30px;color:#e6293f;transform:translateY(-2px)}
      .time-row{display:flex;justify-content:center;align-items:center;gap:9px;margin-top:7px}
      .clock{background:#e6293f;color:#fff;padding:6px 13px;font-size:16px;font-weight:900;letter-spacing:.08em;font-variant-numeric:tabular-nums;min-width:76px;text-align:center}
      .live-tag{font-size:9px;font-weight:900;letter-spacing:.2em;color:#fff;background:#15191f;padding:7px 10px;border:1px solid #ffffff24}
      .red-cards{display:flex;gap:4px;align-items:center}
      .red-card{display:block;width:9px;height:13px;background:#e6293f;border-radius:1px;box-shadow:0 0 8px #e6293f55}
      .meta{display:flex;justify-content:center;gap:9px;margin-top:8px;color:#e8e8eb;font-size:9px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;text-shadow:0 2px 6px #000}
      .sponsors{position:fixed;right:32px;bottom:30px;z-index:20;width:220px;min-height:88px;display:flex;align-items:center;justify-content:center;background:rgba(9,11,14,.9);border:1px solid rgba(255,255,255,.2);border-right:3px solid #e6293f;padding:12px 16px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,.32)}
      .sponsor{width:100%;display:flex;align-items:center;justify-content:center;color:#fff;text-align:center;animation:sponsorIn .6s cubic-bezier(.2,.8,.2,1) both}
      .sponsor-name{font-family:Georgia,serif;font-weight:900;font-size:17px;letter-spacing:.07em;line-height:1}
      .sponsor-name small{display:block;font-family:Arial,sans-serif;font-size:8px;font-style:italic;letter-spacing:.08em;margin-top:5px}
      .af{font-size:20px;font-weight:800;color:#f04a36;letter-spacing:-.04em;line-height:1}
      .af:before{content:"";display:inline-block;width:13px;height:13px;border-top:2px solid #f04a36;border-right:2px solid #f04a36;transform:rotate(45deg);margin-right:8px}
      .youth{font-size:14px;font-weight:900;letter-spacing:.08em;line-height:1.15}
      .youth b{display:block;font-size:9px;color:#f1b58b;letter-spacing:.16em;margin-bottom:3px}
      @keyframes sponsorIn{from{opacity:0;transform:translateX(22px);filter:blur(3px)}to{opacity:1;transform:translateX(0);filter:blur(0)}}
      @keyframes enter{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}
      @keyframes flash{0%{opacity:0;transform:scale(1.05)}18%{opacity:1;transform:scale(1)}78%{opacity:1}100%{opacity:0}}
      @keyframes sweep{0%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
      .full-scene{position:absolute;inset:0;display:grid;place-items:center;text-align:center;background:rgba(6,8,11,.92)}
      .scene-box{padding:34px 6vw;background:#11151b;border-top:3px solid #e6293f;box-shadow:0 20px 70px #0008}
      .scene-brand{font-size:13px;color:#e6293f;font-weight:900;letter-spacing:.28em}
      .scene-title{font-size:clamp(34px,5vw,62px);font-weight:900;letter-spacing:.04em;margin:18px 0}
      .scene-score{font-size:clamp(24px,3vw,40px);font-weight:900}
      @media(max-width:620px){.sponsors{right:12px;bottom:14px;width:165px;min-height:68px;padding:9px 10px}.sponsor-name{font-size:13px}.af{font-size:16px}.youth{font-size:11px}.hud{top:18px;width:96vw}.scorebar{height:66px;grid-template-columns:minmax(0,1fr) 104px minmax(0,1fr)}.team{padding:0 8px;gap:6px}.team-name{font-size:11px}.score{font-size:31px;gap:7px}.score .colon{font-size:22px}.clock{font-size:13px}.sponsor{min-width:0;padding:0 9px}.mancave{font-size:10px}.af{font-size:11px}.youth{font-size:8px}.sponsors{padding:6px 4px}.meta{font-size:7px}}
    `}</style>

    {scene === "live" && <div className="hud">
      <div className="scorebar">
        <div className="team home">
          <div className="red-cards">{redCards(m.redHomeCards || 0)}</div>
          <div className="team-name">{m.home}</div>
        </div>
        <div className="score"><span>{m.homeScore}</span><span className="colon">:</span><span>{m.awayScore}</span></div>
        <div className="team away">
          <div className="team-name">{m.away}</div>
          <div className="red-cards">{redCards(m.redAwayCards || 0)}</div>
        </div>
      </div>
      <div className="time-row"><span className="live-tag">{m.running ? "LIVE" : "PAUSED"}</span><span className="clock">{time(clock)}</span></div>
      <div className="meta"><span>{m.tournament}</span><span>•</span><span>{m.round}</span></div>
    </div>}
    {scene === "live" && <div className="sponsors" aria-label="Broadcast partner">
        {sponsorIndex === 0 && <div key="mancave" className="sponsor"><div className="sponsor-name">THE MAN CAVE<small>BARBERSHOP · EST. MMXXI</small></div></div>}
        {sponsorIndex === 1 && <div key="attistibas" className="sponsor"><div className="af">Attīstības<br/>fabrika</div></div>}
        {sponsorIndex === 2 && <div key="youth" className="sponsor"><div className="youth"><b>VENTSPILS</b>JAUNIEŠU<br/>PORTĀLS</div></div>}
    </div>}

    {scene === "intro" && <div className="full-scene" style={{background:"linear-gradient(115deg,rgba(5,7,10,.97),rgba(92,10,24,.88),rgba(5,7,10,.97))"}}><div><div className="scene-brand">VENTSPILS ARENA PRESENTS</div><div className="scene-title">{m.home}<span style={{color:"#e6293f",padding:"0 24px"}}>VS</span>{m.away}</div><div style={{letterSpacing:".2em",fontSize:12,fontWeight:800}}>{m.tournament} · {m.round}</div></div></div>}
    {scene === "replay" && <div className="full-scene" style={{background:"transparent",pointerEvents:"none"}}><div style={{position:"absolute",inset:0,background:"linear-gradient(110deg,transparent,rgba(190,0,30,.78),transparent)",animation:"sweep .65s ease-out"}}/><div style={{position:"relative",background:"#e6293f",padding:"16px 70px",fontSize:clampFont(),fontWeight:900,letterSpacing:".12em",animation:"flash 2.2s ease-out forwards"}}>MATCH EVENT</div><div style={{position:"absolute",bottom:65,left:70,fontSize:18,fontWeight:900,textShadow:"0 2px 8px #000"}}>{m.lastEvent || "VENTSPILS ARENA · MATCH EVENT"}</div></div>}
    {(scene === "halftime" || scene === "fulltime") && <div className="full-scene"><div className="scene-box"><div className="scene-brand">VENTSPILS ARENA</div><div className="scene-title">{scene === "halftime" ? "HALF-TIME" : "FULL TIME"}</div><div className="scene-score">{m.home} <span style={{color:"#e6293f"}}>{m.homeScore} : {m.awayScore}</span> {m.away}</div></div></div>}
    {scene === "starting" && <div className="full-scene" style={{background:"radial-gradient(ellipse at center,rgba(145,0,25,.5),rgba(5,7,10,.98) 70%)"}}><div><div className="scene-brand">VENTSPILS ARENA</div><div className="scene-title">STARTING SOON</div><div style={{letterSpacing:".2em",fontSize:12}}>{m.tournament}</div></div></div>}
    {scene === "standings" && <div className="full-scene"><div className="scene-box"><div className="scene-brand">VENTSPILS ARENA</div><div className="scene-title">TOURNAMENT STANDINGS</div><div>{m.tournament}</div></div></div>}
  </main>;
}

function clampFont() { return "clamp(28px,4vw,48px)"; }
