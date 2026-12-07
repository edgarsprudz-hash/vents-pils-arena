"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
type Scene = "live" | "intro" | "replay" | "halftime" | "fulltime" | "starting" | "standings";
type MatchState = { home:string; away:string; homeScore:number; awayScore:number; clock:number; running:boolean; scene:Scene; tournament:string; round:string; lastEvent:string };
const KEY="va-fc-control-state-v1";
const fallback:MatchState={home:"PLAYER 1",away:"PLAYER 2",homeScore:0,awayScore:0,clock:0,running:false,scene:"live",tournament:"EA FC CUP VENTSPILS",round:"FINAL",lastEvent:""};
const time=(s:number)=>`${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;
export default function FCOverlayPage(){
 const [m,setM]=useState<MatchState>(fallback);
 useEffect(()=>{
  const client=supabase;
  if(!client)return;
  const channel=client.channel("va-fc-control",{config:{broadcast:{self:false}}})
   .on("broadcast",{event:"match-state"},({payload})=>{if(payload?.state)setM({...fallback,...payload.state});})
   .subscribe();
  return()=>{void client.removeChannel(channel);};
 },[]);
 const [flash,setFlash]=useState(false);
 useEffect(()=>{if(m.scene!=="replay")return;setFlash(true);const id=window.setTimeout(()=>setFlash(false),2200);return()=>window.clearTimeout(id);},[m.scene,m.lastEvent]);
 const [clock,setClock]=useState(m.clock);
 useEffect(()=>{setClock(m.clock);if(!m.running)return;const id=window.setInterval(()=>setClock(v=>v+1),1000);return()=>window.clearInterval(id);},[m.clock,m.running]);
 const scene=m.scene;
 return <main style={{width:"100vw",height:"100vh",overflow:"hidden",background:"transparent",color:"#fff",fontFamily:"Arial,Helvetica,sans-serif",position:"relative"}}>
 <style>{`*{box-sizing:border-box}@keyframes vaIn{0%{opacity:0;transform:translateX(-4%)}100%{opacity:1;transform:translateX(0)}}@keyframes vaFlash{0%{opacity:0;transform:scale(1.08)}18%{opacity:1;transform:scale(1)}78%{opacity:1}100%{opacity:0}}@keyframes vaSweep{0%{transform:translateX(-120%)}100%{transform:translateX(120%)}}`}</style>
 {scene==="live"&&<div style={{position:"absolute",top:34,left:40,right:40,display:"flex",justifyContent:"center",animation:"vaIn .35s ease-out"}}>
  <div style={{display:"grid",gridTemplateColumns:"minmax(190px,1fr) 150px minmax(190px,1fr)",alignItems:"center",minWidth:580,maxWidth:1050,width:"75%",background:"linear-gradient(100deg,rgba(8,8,12,.96),rgba(22,22,28,.96),rgba(8,8,12,.96))",borderTop:"3px solid #ed1b35",boxShadow:"0 10px 40px #0008",padding:"13px 22px",clipPath:"polygon(0 0,100% 0,98% 100%,2% 100%)"}}>
   <div style={{fontWeight:900,fontSize:23,letterSpacing:".04em",textAlign:"right",paddingRight:18}}>{m.home}</div>
   <div style={{textAlign:"center",background:"#ed1b35",padding:"7px 8px",fontSize:29,fontWeight:1000,fontVariantNumeric:"tabular-nums"}}>{m.homeScore} : {m.awayScore}<div style={{fontSize:12,marginTop:3,letterSpacing:".08em"}}>{time(clock)}</div></div>
   <div style={{fontWeight:900,fontSize:23,letterSpacing:".04em",textAlign:"left",paddingLeft:18}}>{m.away}</div>
  </div>
  <div style={{position:"absolute",top:83,fontSize:11,fontWeight:900,letterSpacing:".3em",color:"#fff9"}}>{m.tournament} · {m.round}</div>
 </div>}
 {scene==="intro"&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",background:"linear-gradient(110deg,rgba(5,5,8,.95),rgba(110,0,20,.82),rgba(5,5,8,.95))",textAlign:"center",animation:"vaIn .4s ease-out"}}><div><div style={{color:"#ef233c",fontWeight:900,letterSpacing:".35em",fontSize:18}}>VENTSPILS ARENA PRESENTS</div><div style={{fontSize:62,fontWeight:1000,margin:"30px 0"}}>{m.home}<span style={{color:"#ef233c",padding:"0 30px"}}>VS</span>{m.away}</div><div style={{letterSpacing:".3em",fontWeight:900}}>{m.tournament} · {m.round}</div></div></div>}
 {scene==="replay"&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",pointerEvents:"none"}}><div style={{position:"absolute",inset:0,background:"linear-gradient(110deg,transparent 0%,rgba(190,0,30,.82) 48%,transparent 100%)",animation:"vaSweep .65s ease-out"}}/><div style={{background:"#ed1b35",padding:"18px 90px",fontSize:54,fontWeight:1000,fontStyle:"italic",letterSpacing:".12em",boxShadow:"0 12px 55px #0009",animation:"vaFlash 2.2s ease-out forwards",transform:"skewX(-9deg)"}}>MATCH EVENT</div><div style={{position:"absolute",bottom:65,left:70,fontSize:20,fontWeight:900,letterSpacing:".12em",textShadow:"0 2px 8px #000"}}>{m.lastEvent||"VENTSPILS ARENA · MATCH EVENT"}</div></div>}
 {scene==="halftime"&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",background:"rgba(5,5,8,.88)"}}><div style={{textAlign:"center",borderTop:"4px solid #ed1b35",padding:"35px 90px",background:"#141419"}}><div style={{fontSize:18,color:"#ed1b35",fontWeight:1000,letterSpacing:".3em"}}>VENTSPILS ARENA</div><div style={{fontSize:58,fontWeight:1000,margin:"20px 0"}}>HALF-TIME</div><div style={{fontSize:42,fontWeight:900}}>{m.home} <span style={{color:"#ed1b35"}}>{m.homeScore} : {m.awayScore}</span> {m.away}</div></div></div>}
 {scene==="fulltime"&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",background:"rgba(5,5,8,.92)"}}><div style={{textAlign:"center",borderTop:"4px solid #ed1b35",padding:"35px 90px",background:"#141419"}}><div style={{fontSize:18,color:"#ed1b35",fontWeight:1000,letterSpacing:".3em"}}>VENTSPILS ARENA</div><div style={{fontSize:58,fontWeight:1000,margin:"20px 0"}}>FULL TIME</div><div style={{fontSize:42,fontWeight:900}}>{m.home} <span style={{color:"#ed1b35"}}>{m.homeScore} : {m.awayScore}</span> {m.away}</div></div></div>}
 {scene==="starting"&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",background:"radial-gradient(ellipse at center,rgba(145,0,25,.5),rgba(5,5,8,.98) 70%)"}}><div style={{textAlign:"center"}}><div style={{fontSize:20,letterSpacing:".4em",color:"#ef233c",fontWeight:1000}}>VENTSPILS ARENA</div><div style={{fontSize:70,fontWeight:1000,margin:"20px 0"}}>STARTING SOON</div><div style={{letterSpacing:".25em"}}>{m.tournament}</div></div></div>}
 {scene==="standings"&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",background:"rgba(5,5,8,.94)"}}><div style={{textAlign:"center",background:"#141419",borderTop:"4px solid #ed1b35",padding:"35px 80px"}}><div style={{color:"#ef233c",fontWeight:1000,letterSpacing:".3em"}}>VENTSPILS ARENA</div><div style={{fontSize:54,fontWeight:1000,marginTop:18}}>TOURNAMENT STANDINGS</div><div style={{marginTop:20,fontSize:20}}>{m.tournament}</div></div></div>}
 </main>;
}
