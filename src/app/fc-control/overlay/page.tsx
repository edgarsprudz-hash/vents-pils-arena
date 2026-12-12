"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Scene = "live" | "intro" | "replay" | "halftime" | "fulltime" | "starting" | "standings" | "sponsors";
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
const eventTitle = (event: string) => {
  const value = event.toUpperCase();
  if (value.includes("OWN GOAL")) return "OWN GOAL";
  if (value.includes("GOAL")) return "GOAL!";
  if (value.includes("RED CARD")) return "RED CARD";
  if (value.includes("YELLOW CARD")) return "YELLOW CARD";
  if (value.includes("PENALTY")) return "PENALTY";
  if (value.includes("SUBSTITUTION")) return "SUBSTITUTION";
  return "MATCH MOMENT";
};
const eventTeam = (event: string) => {
  const parts = event.split(" · ");
  return parts.length > 1 ? parts[1] : "";
};

export default function FCOverlayPage() {
  const [m, setM] = useState<MatchState>(fallback);
  const [sponsorIndex, setSponsorIndex] = useState(0);
  const [eventVisible, setEventVisible] = useState(false);
  useEffect(() => {
    if (!m.lastEvent) return;
    setEventVisible(true);
    const id = window.setTimeout(() => setEventVisible(false), 2800);
    return () => window.clearTimeout(id);
  }, [m.lastEvent]);
  useEffect(() => {
    // During replay, rotate the three partners quickly; during live play keep the calmer interval.
    const id = window.setInterval(() => setSponsorIndex(v => (v + 1) % 3), m.scene === "replay" ? 3500 : 25000);
    return () => window.clearInterval(id);
  }, [m.scene]);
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
  const title = eventTitle(m.lastEvent);
  const team = eventTeam(m.lastEvent);

  return <main className={`overlay-root scene-${scene}`}>
    <style>{`
      body:has(.overlay-root) [aria-label="Language selector"],body:has(.overlay-root) .va-ai-root{display:none!important}
      *{box-sizing:border-box}
      .overlay-root{width:100vw;height:100vh;overflow:hidden;background:transparent;color:#fff;font-family:Arial,Helvetica,sans-serif;position:relative}
      .hud{position:absolute;top:34px;left:50%;transform:translateX(-50%);width:min(980px,92vw);filter:drop-shadow(0 10px 24px rgba(0,0,0,.4))}
      .scorebar{height:88px;display:grid;grid-template-columns:minmax(0,1fr) 190px minmax(0,1fr);align-items:stretch;background:rgba(8,10,14,.96);border:1px solid rgba(255,255,255,.16);border-top:4px solid #e6293f}
      .team{display:flex;align-items:center;gap:14px;padding:0 24px;min-width:0}
      .team.home{justify-content:flex-end;text-align:right}.team.away{justify-content:flex-start;text-align:left}
      .team-name{font-size:clamp(14px,1.8vw,22px);font-weight:900;letter-spacing:.055em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .score{display:flex;align-items:center;justify-content:center;gap:14px;background:#171a20;border-left:1px solid #ffffff20;border-right:1px solid #ffffff20;font-size:46px;font-weight:900;letter-spacing:-.06em;font-variant-numeric:tabular-nums}
      .score .colon{font-size:30px;color:#e6293f;transform:translateY(-2px)}
      .time-row{display:flex;justify-content:center;align-items:center;gap:9px;margin-top:8px}
      .clock{background:#e6293f;color:#fff;padding:7px 14px;font-size:16px;font-weight:900;letter-spacing:.08em;font-variant-numeric:tabular-nums;min-width:78px;text-align:center}
      .live-tag{font-size:9px;font-weight:900;letter-spacing:.2em;color:#fff;background:#15191f;padding:8px 11px;border:1px solid #ffffff24}
      .red-cards{display:flex;gap:4px;align-items:center}.red-card{display:block;width:9px;height:13px;background:#e6293f;border-radius:1px;box-shadow:0 0 8px #e6293f66}
      .meta{display:flex;justify-content:center;gap:9px;margin-top:9px;color:#eee;font-size:10px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;text-shadow:0 2px 6px #000}
      .sponsors{position:absolute;right:34px;bottom:30px;z-index:20;width:235px;min-height:88px;display:flex;align-items:center;justify-content:center;background:rgba(9,11,14,.92);border:1px solid rgba(255,255,255,.2);border-right:4px solid #e6293f;padding:12px 16px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,.4)}
      .sponsor{width:100%;display:flex;align-items:center;justify-content:center;color:#fff;text-align:center;animation:sponsorIn .65s cubic-bezier(.2,.8,.2,1) both}
      .sponsor-name{font-family:Georgia,serif;font-weight:900;font-size:18px;letter-spacing:.07em;line-height:1}
      .sponsor-name small{display:block;font-family:Arial,sans-serif;font-size:8px;font-style:italic;letter-spacing:.08em;margin-top:5px}
      .af{font-size:21px;font-weight:800;color:#ff604c;letter-spacing:-.04em;line-height:1}
      .af:before{content:"";display:inline-block;width:13px;height:13px;border-top:2px solid #ff604c;border-right:2px solid #ff604c;transform:rotate(45deg);margin-right:8px}
      .youth{font-size:15px;font-weight:900;letter-spacing:.08em;line-height:1.15}.youth b{display:block;font-size:9px;color:#f1b58b;letter-spacing:.16em;margin-bottom:3px}
      .full-scene{position:absolute;inset:0;display:grid;place-items:center;text-align:center;overflow:hidden;background:#080a0e}
      .scene-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(151,8,34,.45),transparent 58%),linear-gradient(115deg,#07090d 0%,#151019 48%,#07090d 100%)}
      .scene-bg:before,.scene-bg:after{content:"";position:absolute;top:-30%;height:160%;width:18%;background:linear-gradient(90deg,transparent,rgba(235,35,62,.13),transparent);transform:rotate(24deg);animation:none!important;opacity:.55}
      .scene-bg:before{left:12%}.scene-bg:after{right:12%}
      .scene-content{position:relative;z-index:2;width:min(1500px,92vw);padding:50px 5vw}
      /* Soft scene changes: restrained fade, no large wipes or dramatic movement. Replay styles stay independent. */
      .scene-starting .full-scene,.scene-intro .full-scene,.scene-halftime .full-scene,.scene-fulltime .full-scene,.scene-standings .full-scene,.scene-sponsors .full-scene{animation:softSceneIn .34s ease-out both}
      .scene-starting .scene-content,.scene-intro .scene-content{animation:softContentIn .38s ease-out both}
      .scene-halftime .scene-panel,.scene-fulltime .scene-panel,.scene-standings .scene-panel{animation:softPanelIn .36s ease-out both}
      .scene-sponsors .venue-sponsors{animation:venueSponsorsIn .36s ease-out both}
      .scene-live .hud,.scene-live .sponsors{animation:softSceneIn .32s ease-out both}
      @keyframes softSceneIn{from{opacity:0}to{opacity:1}}
      @keyframes softContentIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
      @keyframes softPanelIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
      @keyframes venueSponsorsIn{from{opacity:0;transform:translate(-50%,5px)}to{opacity:1;transform:translate(-50%,0)}}
      .brandline{display:flex;align-items:center;justify-content:center;gap:15px;color:#f0445b;font-size:13px;font-weight:900;letter-spacing:.34em;text-transform:uppercase}
      .brandline:before,.brandline:after{content:"";height:1px;width:min(12vw,140px);background:linear-gradient(90deg,transparent,#e6293f)}
      .brandline:after{transform:rotate(180deg)}
      .scene-title{font-size:clamp(54px,9vw,132px);font-weight:1000;line-height:.92;letter-spacing:-.055em;text-transform:uppercase;margin:26px 0 22px;text-shadow:0 12px 45px #000b}
      .scene-subtitle{font-size:clamp(13px,1.6vw,20px);font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:#c7c7ce}
      .scene-rule{height:4px;width:min(560px,65vw);margin:30px auto;background:linear-gradient(90deg,transparent,#e6293f,#fff,#e6293f,transparent);box-shadow:0 0 22px #e6293f88}
      .versus{display:flex;align-items:center;justify-content:center;gap:clamp(20px,5vw,90px);margin:38px auto 28px}
      .versus-team{max-width:38vw;font-size:clamp(26px,4.6vw,68px);font-weight:1000;letter-spacing:-.035em;text-transform:uppercase;overflow-wrap:anywhere}
      .versus-mark{font-size:clamp(22px,3vw,42px);font-weight:1000;color:#e6293f;font-style:italic}
      .event-kicker{font-size:13px;font-weight:900;letter-spacing:.34em;color:#f2a1ab;text-transform:uppercase}
      .event-title{font-size:clamp(72px,14vw,190px);line-height:.86;font-weight:1000;letter-spacing:-.065em;text-transform:uppercase;margin:22px 0;text-shadow:0 8px 55px #000c;animation:eventPop .65s cubic-bezier(.16,1,.3,1) both}
      .event-title.goal{color:#fff;text-shadow:0 0 24px #e6293f88,0 12px 60px #000}
      .event-title.card{color:#ff465d}
      .event-team{font-size:clamp(20px,3vw,38px);font-weight:900;letter-spacing:.08em;text-transform:uppercase}
      .event-score{display:inline-flex;align-items:center;gap:22px;margin-top:34px;padding:15px 34px;background:rgba(5,7,10,.72);border:1px solid #ffffff28;border-bottom:3px solid #e6293f;font-size:clamp(32px,5vw,62px);font-weight:1000;font-variant-numeric:tabular-nums}
      .event-score span:nth-child(2){color:#e6293f}
      .event-footer{margin-top:24px;color:#a9a9b2;font-size:11px;font-weight:800;letter-spacing:.25em;text-transform:uppercase}
      .event-flash{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 28%,rgba(255,255,255,.16) 49%,rgba(230,41,63,.32) 51%,transparent 72%);transform:translateX(-120%);animation:flashSweep 1.1s .1s ease-out both}
      .event-overlay{position:absolute;inset:0;z-index:40;display:grid;place-items:center;overflow:hidden;text-align:center;pointer-events:none;background:#080a0e;animation:eventBackdrop .45s ease-out both}
      .event-overlay:before{content:"";position:absolute;inset:-20%;background:linear-gradient(112deg,transparent 35%,rgba(230,41,63,.32) 49%,rgba(255,255,255,.22) 51%,transparent 62%);transform:translateX(-100%);animation:eventSlash .95s .05s cubic-bezier(.2,.8,.2,1) both}
      .event-overlay:after{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:#e6293f;box-shadow:0 0 35px #e6293f;transform:scaleX(0);transform-origin:left;animation:eventLine .55s .12s ease-out forwards}
      .event-card{position:relative;z-index:2;width:min(1500px,92vw);padding:50px 5vw;background:transparent;border:0;box-shadow:none;animation:sceneIn .7s cubic-bezier(.16,1,.3,1) both}
      .event-kicker{font-size:clamp(10px,1vw,14px);font-weight:900;letter-spacing:.34em;color:#f2a1ab;text-transform:uppercase}
      .event-title{font-size:clamp(72px,14vw,190px);line-height:.86;font-weight:1000;letter-spacing:-.065em;text-transform:uppercase;margin:22px 0;text-shadow:0 8px 55px #000c;animation:eventPop .65s cubic-bezier(.16,1,.3,1) both}
      .event-title.goal{color:#fff;text-shadow:0 0 24px #e6293fbb,0 12px 60px #000}
      .event-title.card{color:#ff465d}
      .event-team{font-size:clamp(20px,3vw,38px);font-weight:900;letter-spacing:.08em;text-transform:uppercase}
      .event-score{display:inline-flex;align-items:center;gap:22px;margin-top:30px;padding:13px 32px;background:rgba(5,7,10,.72);border:1px solid #ffffff28;border-bottom:3px solid #e6293f;font-size:clamp(32px,5vw,62px);font-weight:1000;font-variant-numeric:tabular-nums}
      .event-score span:nth-child(2){color:#e6293f}
      .event-footer{margin-top:20px;color:#a9a9b2;font-size:11px;font-weight:800;letter-spacing:.25em;text-transform:uppercase}
      .event-overlay.is-goal .event-card{border-top-color:#e6293f}
      .event-overlay.is-card .event-card{border-top-color:#ffca28}
      .event-overlay.is-card:before{background:linear-gradient(112deg,transparent 35%,rgba(255,190,40,.28) 49%,rgba(255,255,255,.2) 51%,transparent 62%)}
      @keyframes eventBackdrop{from{opacity:0}to{opacity:1}}
      @keyframes eventSlash{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
      @keyframes eventLine{to{transform:scaleX(1)}}
      @keyframes eventCardIn{0%{opacity:0;transform:translateY(42px) scale(.9);filter:blur(9px)}72%{opacity:1;transform:translateY(-4px) scale(1.015);filter:blur(0)}100%{opacity:1;transform:translateY(0) scale(1)}}
      .scene-sponsors .full-scene{background:transparent!important;display:block;pointer-events:none}
      .venue-sponsors{position:absolute;left:50%;top:auto;bottom:clamp(18px,4vh,44px);transform:translateX(-50%);width:min(1080px,90vw);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(10px,1.5vw,22px);align-items:stretch}
      .venue-sponsor{min-width:0;min-height:96px;padding:12px clamp(10px,1.4vw,20px);display:flex;align-items:center;justify-content:center;text-align:center;background:rgba(7,9,13,.84);border:1px solid rgba(255,255,255,.25);border-bottom:3px solid #e6293f;box-shadow:0 12px 35px rgba(0,0,0,.32);backdrop-filter:blur(8px);overflow:hidden}
      .venue-sponsor .sponsor-name{font-size:clamp(13px,1.55vw,21px);overflow-wrap:anywhere}
      .venue-sponsor .af{font-size:clamp(16px,1.8vw,24px)}
      .venue-sponsor .youth{font-size:clamp(12px,1.35vw,17px)}
      @media(max-width:700px){.venue-sponsors{width:min(360px,88vw);grid-template-columns:1fr;gap:8px}.venue-sponsor{min-height:62px;padding:9px 12px}.venue-sponsor .sponsor-name{font-size:16px}.venue-sponsor .af{font-size:18px}.venue-sponsor .youth{font-size:13px}}
      .scene-replay .full-scene{background:transparent!important;display:block;pointer-events:none}
      /* Venue camera gets its own replay-style reveal; replay itself remains untouched. */
      .camera-transition{position:absolute;inset:0;z-index:50;pointer-events:none;overflow:hidden;background:transparent}
      .camera-wipe-main{position:absolute;inset:-4%;background:linear-gradient(112deg,#080a0e 0%,#17121a 52%,#090b10 100%);transform:translateX(-110%);animation:cameraWipeMain 1.42s cubic-bezier(.76,0,.24,1) both}
      .camera-wipe-main:before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 0%,rgba(230,41,63,.12) 42%,rgba(230,41,63,.48) 50%,transparent 58%),repeating-linear-gradient(90deg,transparent 0 8%,rgba(255,255,255,.025) 8.1% 8.25%);transform:skewX(-13deg) scale(1.2)}
      .camera-wipe-accent{position:absolute;inset:-5%;background:linear-gradient(105deg,#e6293f,#9e1028);clip-path:polygon(0 0,18% 0,100% 100%,82% 100%);transform:translateX(-120%);animation:cameraWipeAccent 1.42s cubic-bezier(.76,0,.24,1) both}
      .camera-wipe-accent:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-25deg) translateX(-100%);animation:cameraWipeShine .65s .2s ease-out both}
      .camera-transition-title{position:absolute;left:50%;top:50%;z-index:3;transform:translate(-50%,-50%) skewX(-8deg);font-size:clamp(54px,9vw,132px);font-weight:1000;font-style:italic;letter-spacing:-.06em;color:#fff;text-shadow:0 10px 40px #000b;opacity:0;animation:cameraTitle .95s .18s ease both}
      .camera-transition-title:before{content:"";display:inline-block;width:clamp(9px,1.3vw,18px);height:.72em;background:#e6293f;margin-right:.22em;transform:skewX(-12deg)}
      @keyframes cameraWipeMain{0%{transform:translateX(-110%)}24%{transform:translateX(0)}66%{transform:translateX(0)}100%{transform:translateX(110%)}}
      @keyframes cameraWipeAccent{0%,12%{transform:translateX(-120%)}34%{transform:translateX(0)}61%{transform:translateX(0)}100%{transform:translateX(120%)}}
      @keyframes cameraWipeShine{0%{transform:skewX(-25deg) translateX(-120%)}100%{transform:skewX(-25deg) translateX(220%)}}
      @keyframes cameraTitle{0%,18%{opacity:0;transform:translate(-50%,-50%) skewX(-8deg) scale(.8)}34%,64%{opacity:1;transform:translate(-50%,-50%) skewX(-8deg) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) skewX(-8deg) scale(1.08)}}
      .scene-replay .scene-bg{display:none!important}
      .replay-transition{position:absolute;inset:0;z-index:50;pointer-events:none;overflow:hidden;background:transparent}
      .replay-wipe-main{position:absolute;inset:-4%;background:linear-gradient(112deg,#080a0e 0%,#17121a 52%,#090b10 100%);clip-path:polygon(0 0,100% 0,100% 100%,0 100%);transform:translateX(-110%);animation:eslWipeMain 1.42s cubic-bezier(.76,0,.24,1) both}
      .replay-wipe-main:before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 0%,rgba(230,41,63,.12) 42%,rgba(230,41,63,.48) 50%,transparent 58%),repeating-linear-gradient(90deg,transparent 0 8%,rgba(255,255,255,.025) 8.1% 8.25%);transform:skewX(-13deg) scale(1.2)}
      .replay-wipe-accent{position:absolute;inset:-5%;background:linear-gradient(105deg,#e6293f,#9e1028);clip-path:polygon(0 0,18% 0,100% 100%,82% 100%);transform:translateX(-120%);animation:eslWipeAccent 1.42s cubic-bezier(.76,0,.24,1) both}
      .replay-wipe-accent:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-25deg) translateX(-100%);animation:eslWipeShine .65s .2s ease-out both}
      .replay-transition-title{position:absolute;left:50%;top:50%;z-index:3;transform:translate(-50%,-50%) skewX(-8deg);font-size:clamp(54px,9vw,132px);font-weight:1000;font-style:italic;letter-spacing:-.06em;color:#fff;text-shadow:0 10px 40px #000b;opacity:0;animation:eslReplayTitle .95s .18s ease both}
      .replay-transition-title:before{content:"";display:inline-block;width:clamp(9px,1.3vw,18px);height:.72em;background:#e6293f;margin-right:.22em;transform:skewX(-12deg)}
      .scene-replay .replay-badge{top:30px;left:34px}
      @keyframes eslWipeMain{0%{transform:translateX(-110%)}24%{transform:translateX(0)}66%{transform:translateX(0)}100%{transform:translateX(110%)}}
      @keyframes eslWipeAccent{0%,12%{transform:translateX(-120%)}34%{transform:translateX(0)}61%{transform:translateX(0)}100%{transform:translateX(120%)}}
      @keyframes eslWipeShine{0%{transform:skewX(-25deg) translateX(-120%)}100%{transform:skewX(-25deg) translateX(220%)}}
      @keyframes eslReplayTitle{0%,18%{opacity:0;transform:translate(-50%,-50%) skewX(-8deg) scale(.8)}34%,64%{opacity:1;transform:translate(-50%,-50%) skewX(-8deg) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) skewX(-8deg) scale(1.08)}}
      @keyframes replayFullCover{0%{opacity:0}18%{opacity:1}58%{opacity:1}100%{opacity:0}}
      .replay-badge{position:absolute;top:34px;left:38px;z-index:8;display:flex;align-items:center;gap:12px;padding:13px 20px;background:linear-gradient(110deg,#15171d 0%,#252832 72%,#e6293f 72%,#e6293f 100%);border:1px solid rgba(255,255,255,.28);border-left:4px solid #e6293f;box-shadow:0 8px 26px #0007;font-size:17px;font-weight:1000;letter-spacing:.2em;color:#fff;animation:badgeIn .55s .12s cubic-bezier(.16,1,.3,1) both}
      .replay-badge:before{content:"";width:8px;height:8px;border-radius:50%;background:#e6293f;box-shadow:0 0 12px #e6293f;animation:replayPulse 1.1s infinite}
      .replay-badge:after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:2px;background:#fff;transform:scaleX(.0);transform-origin:left;animation:badgeUnderline .5s .35s ease-out forwards}
      .replay-sponsor{position:absolute;right:38px;bottom:34px;z-index:7;min-width:250px;min-height:88px;padding:16px 22px;display:flex;align-items:center;justify-content:center;background:rgba(7,9,13,.94);border:1px solid #ffffff35;border-right:5px solid #e6293f;box-shadow:0 16px 45px #0009;animation:sponsorIn .55s cubic-bezier(.16,1,.3,1) both}
      .replay-sponsor-label{position:absolute;left:12px;top:-9px;padding:4px 8px;background:#e6293f;color:#fff;font-size:8px;font-weight:900;letter-spacing:.2em}
      @keyframes badgeUnderline{to{transform:scaleX(1)}}
      @keyframes badgeIn{from{opacity:0;transform:translate(-18px,-10px)}to{opacity:1;transform:translate(0,0)}}
      @keyframes replayPulse{0%,100%{opacity:1}50%{opacity:.35}}
      .scene-panel{position:relative;z-index:2;width:min(1100px,90vw);padding:42px 5vw;background:linear-gradient(135deg,rgba(18,21,28,.96),rgba(8,10,14,.94));border:1px solid #ffffff24;border-top:4px solid #e6293f;box-shadow:0 30px 100px #0009}
      .break-title{font-size:clamp(58px,9vw,118px);font-weight:1000;letter-spacing:-.06em;line-height:.95;margin:22px 0}
      .break-score{display:flex;align-items:center;justify-content:center;gap:22px;font-size:clamp(24px,4vw,48px);font-weight:900;margin-top:25px;flex-wrap:wrap}
      .break-score strong{font-size:1.45em;color:#fff}
      .break-score em{font-style:normal;color:#e6293f}
      .standings-label{display:inline-block;margin-top:18px;padding:11px 22px;border:1px solid #e6293f;color:#fff;font-size:14px;font-weight:900;letter-spacing:.22em}
      @keyframes dropIn{from{opacity:0;transform:translate(-50%,-20px)}to{opacity:1;transform:translate(-50%,0)}}
      @keyframes sponsorIn{from{opacity:0;transform:translateX(24px);filter:blur(4px)}to{opacity:1;transform:translateX(0);filter:blur(0)}}
      @keyframes sceneIn{from{opacity:0;transform:translateY(28px) scale(.97);filter:blur(7px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
      @keyframes eventPop{0%{opacity:0;transform:scale(.72) translateY(28px);filter:blur(8px)}70%{transform:scale(1.035)}100%{opacity:1;transform:scale(1);filter:blur(0)}}
      @keyframes lightSweep{0%,100%{opacity:.3;transform:translateX(-20px) rotate(24deg)}50%{opacity:1;transform:translateX(35px) rotate(24deg)}}
      @keyframes flashSweep{0%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
      @media(max-width:700px){.hud{top:18px;width:96vw}.scorebar{height:66px;grid-template-columns:minmax(0,1fr) 104px minmax(0,1fr)}.team{padding:0 8px;gap:6px}.team-name{font-size:11px}.score{font-size:31px;gap:7px}.score .colon{font-size:22px}.clock{font-size:13px}.meta{font-size:7px}.sponsors{right:12px;bottom:14px;width:165px;min-height:68px;padding:8px}.sponsor-name{font-size:13px}.af{font-size:15px}.youth{font-size:10px}.scene-content{padding:28px 4vw}.versus{gap:14px}.versus-team{font-size:clamp(19px,5vw,32px)}.event-title{font-size:clamp(58px,16vw,100px)}.scene-panel{padding:30px 5vw}.break-score{gap:10px}}
      @media(prefers-reduced-motion:reduce){.overlay-root *{animation-duration:.01ms!important;animation-iteration-count:1!important}}
    `}</style>

    {scene === "live" && <>
      <div className="hud">
        <div className="scorebar">
          <div className="team home"><div className="red-cards">{redCards(m.redHomeCards || 0)}</div><div className="team-name">{m.home}</div></div>
          <div className="score"><span>{m.homeScore}</span><span className="colon">:</span><span>{m.awayScore}</span></div>
          <div className="team away"><div className="team-name">{m.away}</div><div className="red-cards">{redCards(m.redAwayCards || 0)}</div></div>
        </div>
        <div className="time-row"><span className="live-tag">{m.running ? "LIVE" : "PAUSED"}</span><span className="clock">{time(clock)}</span></div>
        <div className="meta"><span>{m.tournament}</span><span>•</span><span>{m.round}</span></div>
      </div>
      <div className="sponsors" aria-label="Broadcast partner">
        {sponsorIndex === 0 && <div key="mancave" className="sponsor"><div className="sponsor-name">THE MAN CAVE<small>BARBERSHOP · EST. MMXXI</small></div></div>}
        {sponsorIndex === 1 && <div key="attistibas" className="sponsor"><div className="af">Attīstības<br/>fabrika</div></div>}
        {sponsorIndex === 2 && <div key="youth" className="sponsor"><div className="youth"><b>VENTSPILS</b>JAUNIEŠU<br/>PORTĀLS</div></div>}
      </div>
      {eventVisible && <section key={m.lastEvent} className={`event-overlay ${title.includes("CARD") ? "is-card" : "is-goal"}`}>
        <div className="scene-bg"/>
        <div className="event-card">
          <div className="event-kicker">VENTSPILS ARENA · MATCH EVENT</div>
          <div className={`event-title ${title.includes("CARD") ? "card" : title.includes("GOAL") ? "goal" : ""}`}>{title}</div>
          {team && <div className="event-team">{team}</div>}
          <div className="event-score"><span>{m.homeScore}</span><span>:</span><span>{m.awayScore}</span></div>
          <div className="event-footer">{m.tournament} · {m.round} · {time(clock)}</div>
        </div>
      </section>}
    </>}

    {scene === "starting" && <section className="full-scene"><div className="scene-bg"/><div className="scene-content"><div className="brandline">VENTSPILS ARENA BROADCAST</div><div className="scene-title">WE ARE<br/><span style={{color:"#e6293f"}}>STARTING</span></div><div className="scene-subtitle">{m.tournament} · {m.round}</div><div className="scene-rule"/><div className="scene-subtitle">THE MATCH BEGINS SOON</div></div></section>}

    {scene === "intro" && <section className="full-scene"><div className="scene-bg"/><div className="scene-content"><div className="brandline">THE MATCHUP</div><div className="scene-subtitle" style={{marginTop:30}}>{m.tournament} · {m.round}</div><div className="versus"><div className="versus-team">{m.home}</div><div className="versus-mark">VS</div><div className="versus-team">{m.away}</div></div><div className="scene-rule"/><div className="scene-subtitle">VENTSPILS ARENA · EA SPORTS FC 26</div></div></section>}

    {scene === "sponsors" && <section className="full-scene">
      <div className="camera-transition">
        <div className="camera-wipe-main"/>
        <div className="camera-wipe-accent"/>
        <div className="camera-transition-title">LIVE CAM</div>
      </div>
      <div className="venue-sponsors" aria-label="VENTSPILS ARENA sponsors">
        <div className="venue-sponsor"><div className="sponsor-name">THE MAN CAVE<small>BARBERSHOP · EST. MMXXI</small></div></div>
        <div className="venue-sponsor"><div className="af">Attīstības<br/>fabrika</div></div>
        <div className="venue-sponsor"><div className="youth"><b>VENTSPILS</b>JAUNIEŠU<br/>PORTĀLS</div></div>
      </div>
    </section>}

    {scene === "replay" && <section className="full-scene">
      <div className="replay-transition">
        <div className="replay-wipe-main"/>
        <div className="replay-wipe-accent"/>
        <div className="replay-transition-title">REPLAY</div>
      </div>
      <div className="replay-badge">REPLAY</div>
    </section>}

    {(scene === "halftime" || scene === "fulltime") && <section className="full-scene"><div className="scene-bg"/><div className="scene-panel"><div className="brandline">VENTSPILS ARENA</div><div className="break-title">{scene === "halftime" ? "HALF-TIME" : "FULL TIME"}</div><div className="break-score"><span>{m.home}</span><strong>{m.homeScore} <em>:</em> {m.awayScore}</strong><span>{m.away}</span></div><div className="scene-rule"/><div className="scene-subtitle">{m.tournament} · {m.round}</div></div></section>}

    {scene === "standings" && <section className="full-scene"><div className="scene-bg"/><div className="scene-panel"><div className="brandline">VENTSPILS ARENA · TOURNAMENT MODE</div><div className="break-title">TOURNAMENT<br/><span style={{color:"#e6293f"}}>UPDATE</span></div><div className="scene-subtitle">{m.tournament}</div><div className="standings-label">GROUPS · PLAYOFFS · FINAL</div></div></section>}
  </main>;
}
