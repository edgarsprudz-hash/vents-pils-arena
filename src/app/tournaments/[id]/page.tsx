"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { getTournamentStatus } from "../../../lib/tournament-status";

type Tournament = { id:string; title:string; game:string; description:string; event_date:string|null; registration_end?:string|null; location:string; status:string; format:string; platform?:string|null; game_version?:string|null; entry_fee_online?:number|null; entry_fee_onsite?:number|null; club_selection?:string|null };
type Player = { nickname:string; steam:string; steamId64?:string; clashRoyaleTag?:string };
type SavedTeam = { id:string; name:string };
type DirectoryPlayer = { id:string; nickname:string; display_name:string|null; steam_id?:string|null };
type Team = { id:string; team_name:string; captain_name:string; roster:Player[]; created_at:string; status:string };
type PublicMatch = { id:string; round_number:number; match_number:number; bracket_type:string; group_number:number|null; map_name:string|null; cybershoke_url:string|null; team_a:string|null; team_b:string|null; winner_team:string|null; status:string; score_a:number|null; score_b:number|null };

export default function TournamentDetailsPage(){
  const params=useParams<{id:string}>(); const router=useRouter();
  const [item,setItem]=useState<Tournament|null>(null); const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false); const [registered,setRegistered]=useState(false);
  const [message,setMessage]=useState(""); const [signedIn,setSignedIn]=useState(false);
  const [dbReady,setDbReady]=useState(true); const [showForm,setShowForm]=useState(false);
  const [teamName,setTeamName]=useState(""); const [captain,setCaptain]=useState("");
  const [players,setPlayers]=useState<Player[]>([{nickname:"",steam:"",clashRoyaleTag:""}]);
  const [teams,setTeams]=useState<Team[]>([]);
  const [savedTeams,setSavedTeams]=useState<SavedTeam[]>([]);
  const [selectedTeamId,setSelectedTeamId]=useState("");
  const [profileSteamId,setProfileSteamId]=useState("");
  const [fcName,setFcName]=useState(""); const [fcSurname,setFcSurname]=useState(""); const [fcPhone,setFcPhone]=useState(""); const [fcEmail,setFcEmail]=useState(""); const [fcClub,setFcClub]=useState("");
  const [bracket,setBracket]=useState<PublicMatch[]>([]);
  const [clock,setClock]=useState(Date.now());
  useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(timer);},[]);

  async function loadTeams(id:string){
    if(!supabase)return;
    const {data,error}=await supabase.from("tournament_registrations")
      .select("id,team_name,captain_name,roster,created_at,status").eq("tournament_id",id).in("status",["PENDING","REGISTERED"]).order("created_at");
    if(!error)setTeams((data||[]) as Team[]);
  }
  useEffect(()=>{ let active=true; async function load(){
    if(!supabase){setMessage("Registration service is not configured.");setLoading(false);return;}
    const [{data,error},{data:{session}}]=await Promise.all([
      supabase.from("tournaments").select("id,title,game,description,event_date,registration_end,location,status,format,platform,game_version,entry_fee_online,entry_fee_onsite,club_selection").eq("id",params.id).maybeSingle(),
      supabase.auth.getSession()
    ]);
    if(!active)return;
    if(error||!data){setMessage(error?.message||"Tournament not found.");setLoading(false);return;}
    setItem(data);setSignedIn(!!session);
    if(session){
      const {data:ownProfile}=await supabase.from("profiles").select("steam_id").eq("id",session.user.id).maybeSingle();
      if(active)setProfileSteamId(ownProfile?.steam_id||"");
      const {data:ownedTeams}=await supabase.from("arena_teams").select("id,name").eq("owner_id",session.user.id).order("created_at");
      if(active)setSavedTeams((ownedTeams||[]) as SavedTeam[]);
      const {data:reg,error:regError}=await supabase.from("tournament_registrations").select("id,status").eq("tournament_id",params.id).eq("user_id",session.user.id).in("status",["PENDING","REGISTERED"]).maybeSingle();
      if(!active)return;
      if(regError){setDbReady(false);setMessage("The team registration database migration must be installed.");}
      else setRegistered(!!reg);
    }
    const {data:matches}=await supabase.from("tournament_matches").select("id,round_number,match_number,bracket_type,group_number,map_name,cybershoke_url,team_a,team_b,winner_team,status,score_a,score_b").eq("tournament_id",params.id).order("round_number").order("match_number");if(active)setBracket((matches||[]) as PublicMatch[]);await loadTeams(params.id); if(active)setLoading(false);
  } load(); return()=>{active=false;}; },[params.id]);

  function updatePlayer(i:number,key:keyof Player,value:string){
    setPlayers(old=>old.map((p,n)=>n===i?{...p,[key]:value}:p));
  }
  async function selectSavedTeam(teamId:string){
    setSelectedTeamId(teamId);
    if(!teamId){setTeamName("");setCaptain("");setPlayers([{nickname:"",steam:"",clashRoyaleTag:""}]);return;}
    if(!supabase)return;
    const saved=savedTeams.find(team=>team.id===teamId);if(!saved)return;
    const {data:{session}}=await supabase.auth.getSession();if(!session)return;
    const {data:members,error}=await supabase.from("arena_team_members").select("user_id,role,status").eq("team_id",teamId).eq("status","ACTIVE");
    if(error){setMessage(error.message);return;}
    const ids=(members||[]).map((member:any)=>member.user_id);
    const {data:directory,error:directoryError}=await supabase.from("player_directory").select("id,nickname,display_name,steam_id").in("id",ids);
    if(directoryError){setMessage(directoryError.message);return;}
    const byId:Record<string,DirectoryPlayer>={};(directory||[]).forEach((player:DirectoryPlayer)=>{byId[player.id]=player;});
    const ordered=[...(members||[])].sort((a:any,b:any)=>a.role==="CAPTAIN"?-1:b.role==="CAPTAIN"?1:0);
    const roster=ordered.map((member:any)=>({nickname:byId[member.user_id]?.nickname||"",steam:(()=>{const value=byId[member.user_id]?.steam_id||"";if(!value)return "";if(/^https?:\/\//i.test(value))return value;if(/^\d{17}$/.test(value))return "https://steamcommunity.com/profiles/"+value;return "https://steamcommunity.com/id/"+value;})()})).filter(player=>player.nickname);
    const limit=Math.min(5,Math.max(1,Number.parseInt(item?.format||"",10)||5));
    if(roster.length>limit){setMessage("This saved team has more players than this tournament allows.");return;}
    setTeamName(saved.name);setCaptain(byId[session.user.id]?.nickname||"");setPlayers(roster.length?roster:[{nickname:"",steam:""}]);setMessage("");
  }

  async function submitRegistration(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(!supabase||!item)return;
    if(item.game==="EA SPORTS FC" && (fcName.trim().length<2 || fcSurname.trim().length<2 || fcPhone.trim().length<5 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fcEmail.trim()) || (item.club_selection!=="FIXED" && !fcClub.trim()))){setMessage("Complete your contact details and club choice.");return;}
    const {data:{session}}=await supabase.auth.getSession();
    if(!session){router.push("/login");return;}
    const isCS2=item.game==="CS2"; const isFC=item.game==="EA SPORTS FC"; const isClash=item.game==="Clash Royale";
    const clean=players.map(p=>({nickname:p.nickname.trim(),steam:p.steam.trim(),clashRoyaleTag:(p.clashRoyaleTag||"").trim().toUpperCase()}));
    if(clean.some(p=>!p.nickname)){setMessage("Enter a nickname for every player.");return;}
    if(isCS2){
      const invalidSteam=clean.some(p=>{
        if(!p.steam)return true;
        try{const url=new URL(p.steam);return url.protocol!=="https:" || !["steamcommunity.com","www.steamcommunity.com"].includes(url.hostname.toLowerCase()) || !/^\/(id|profiles)\/[^/]+\/?$/i.test(url.pathname);}
        catch{return true;}
      });
      if(invalidSteam){setMessage("A valid Steam profile link is required for every CS2 player.");return;}
      if(!profileSteamId){setMessage("Link your Steam account in your personal cabinet before registering a CS2 team.");return;}
    } else if(isClash && (clean.length!==1 || !/^#[A-Z0-9]{3,15}$/.test(clean[0].clashRoyaleTag))){
      setMessage("Enter the player's Clash Royale tag in the format #ABC123.");return;
    }
    setBusy(true);setMessage("");
    let resolvedRoster:any[];
    if(isCS2){
      const verified=await Promise.all(clean.map(async player=>{
        const response=await fetch("/api/steam/profile?profileUrl="+encodeURIComponent(player.steam),{cache:"no-store"});
        if(!response.ok)return null;
        const data=await response.json();
        return {...player,steam:"https://steamcommunity.com/profiles/"+data.steamId64+"/",steamId64:data.steamId64 as string};
      }));
      if(verified.some(player=>!player?.steamId64)){
        setMessage("One or more Steam profile links could not be verified. Check that every link is public and correct.");
        setBusy(false);return;
      }
      const captainPlayer=verified.find(player=>player?.nickname.toLowerCase()===captain.trim().toLowerCase());
      if(!captainPlayer || captainPlayer.steamId64!==profileSteamId){
        setMessage("The captain's Steam profile link must match the Steam account linked to your VENTSPILS ARENA account.");
        setBusy(false);return;
      }
      resolvedRoster=verified;
    } else if(isFC) {
      resolvedRoster=clean.map(({nickname})=>({nickname}));
    } else {
      resolvedRoster=clean.map(({nickname,clashRoyaleTag})=>({nickname,clashRoyaleTag}));
    }
    const {error}=await supabase.from("tournament_registrations").insert({
      tournament_id:item.id,user_id:session.user.id,status:"PENDING",
      team_name:isCS2?teamName.trim():clean[0].nickname,captain_name:isCS2?captain.trim():clean[0].nickname,roster:resolvedRoster,arena_team_id:isCS2?(selectedTeamId||null):null,
      contact_name:isFC?fcName.trim():null,contact_surname:isFC?fcSurname.trim():null,contact_phone:isFC?fcPhone.trim():null,contact_email:isFC?fcEmail.trim():null,player_platform:null,selected_club:isFC?fcClub.trim():null,entry_fee:isFC?(item.entry_fee_online??5):null,payment_status:"UNPAID"
    });
    if(error){setMessage(error.code==="23505"?"Your account already has a registration for this tournament.":error.message);}
    else{setRegistered(true);setShowForm(false);setMessage("Team registration submitted successfully.");await loadTeams(item.id);void fetch("/api/email/registration-confirmation",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,"Content-Type":"application/json"},body:JSON.stringify({tournamentId:item.id})}).catch(error=>console.error("Registration email request failed:",error));}
    setBusy(false);
  }
  async function cancel(){
    if(!supabase||!item)return;setBusy(true);setMessage("");
    const {data:{session}}=await supabase.auth.getSession();
    if(!session){router.push("/login");return;}
    const {error}=await supabase.from("tournament_registrations").update({status:"CANCELLED"}).eq("tournament_id",item.id).eq("user_id",session.user.id);
    if(error)setMessage(error.message);else{setRegistered(false);setMessage("Registration cancelled.");await loadTeams(item.id);}
    setBusy(false);
  }
  if(loading)return <main className="tournament-detail"><div className="tournament-detail-shell"><p className="detail-loading">LOADING TOURNAMENT...</p></div></main>;
  if(!item)return <main className="tournament-detail"><div className="tournament-detail-shell"><Link className="detail-back" href="/tournaments">← ALL TOURNAMENTS</Link><h1>NOT FOUND<span>.</span></h1><p className="detail-message">{message}</p></div></main>;
  const currentStatus=getTournamentStatus(item,clock); const open=currentStatus==="REGISTRATION";
  const remaining=item.event_date?Math.max(0,new Date(item.event_date).getTime()-clock):null;
  const countdown=remaining===null?"START TIME TO BE ANNOUNCED":`${Math.floor(remaining/86400000)}D ${String(Math.floor(remaining/3600000)%24).padStart(2,"0")}H ${String(Math.floor(remaining/60000)%60).padStart(2,"0")}M ${String(Math.floor(remaining/1000)%60).padStart(2,"0")}S`;
  const isCS2=item.game==="CS2"; const isFC=item.game==="EA SPORTS FC"; const isClash=item.game==="Clash Royale";
  const maxPlayers = isCS2 ? Math.min(5, Math.max(1, Number.parseInt(item.format, 10) || 5)) : 1;
  const date=item.event_date?new Date(item.event_date).toLocaleString("en-GB",{dateStyle:"long",timeStyle:"short"}):"TO BE ANNOUNCED";
  return <main className="tournament-detail"><div className="tournament-detail-shell">
    <div className="detail-topline"><Link className="detail-back" href="/tournaments">← ALL TOURNAMENTS</Link><span>VENTSPILS ARENA <b>/</b> TOURNAMENTS</span></div>
    <section className="detail-hero"><div className="detail-copy"><div className="detail-kicker"><i/> {item.game} <b>•</b> {currentStatus.replace("_"," ")}</div><h1>{item.title}<span>.</span></h1><p>{item.description||"Official tournament hosted by VENTSPILS ARENA. Compete for the title."}</p></div><div className="detail-stamp"><strong>VA</strong><small>OFFICIAL EVENT</small></div></section>
    <section className="detail-content"><div className="detail-info"><div className="detail-section-label">EVENT INFORMATION <i/></div><div className="detail-facts">
      <div><small>DATE & TIME</small><strong>{date}</strong></div><div><small>LOCATION</small><strong>{item.location||"TO BE ANNOUNCED"}</strong></div><div><small>FORMAT</small><strong>{item.format||"TO BE ANNOUNCED"}</strong></div><div><small>GAME</small><strong>{item.game}</strong></div>{item.game==="EA SPORTS FC"&&<><div><small>VERSION</small><strong>{item.game_version||"EA SPORTS FC 26"}</strong></div><div><small>ONLINE REGISTRATION</small><strong>€{item.entry_fee_online??5}</strong></div><div><small>ON-SITE ENTRY</small><strong>€{item.entry_fee_onsite??10}</strong></div><div><small>CLUB RULE</small><strong>{item.club_selection==="MIRRORED"?"Same club for both players":item.club_selection==="FIXED"?"Organizer assigns clubs":"Free club choice"}</strong></div></>}
    </div></div><aside className="detail-register"><small>YOUR NEXT CHALLENGE</small><h2>{registered?"YOU'RE IN":open?"JOIN THE ARENA":currentStatus==="UPCOMING"?"TOURNAMENT UPCOMING":"REGISTRATION CLOSED"}<span>.</span></h2>
      <p>{registered?"Your team registration is awaiting administrator approval.":open?"Register your team and submit your player roster.":currentStatus==="UPCOMING"?"Registration is closed. The tournament has not started yet.":"Registration is not currently available for this event."}</p>
      {currentStatus==="UPCOMING"&&<div className="detail-success" aria-live="off"><span>TOURNAMENT STARTS IN</span>{" "}<strong>{countdown}</strong></div>}
      {open&&(registered?<button className="detail-action detail-cancel" disabled={busy||!dbReady} onClick={cancel}>{busy?"PLEASE WAIT...":"CANCEL REGISTRATION"}</button>:signedIn?<button className="detail-action" disabled={busy||!dbReady} onClick={()=>setShowForm(true)}>REGISTER YOUR TEAM ↗</button>:<Link className="detail-action" href="/login">SIGN IN TO REGISTER ↗</Link>)}
      {registered&&<div className="detail-success">◷ AWAITING APPROVAL</div>}{message&&<p className="detail-message" role="status">{message}</p>}
      {!dbReady&&<span className="detail-note">DATABASE SETUP REQUIRED</span>}
    </aside></section>
    <section className="team-roster-section"><div className="detail-section-label">COMPETING TEAMS <i/></div><div className="team-roster-heading"><h2>REGISTERED <em>TEAMS.</em></h2><span>{teams.length.toString().padStart(2,"0")} TEAMS</span></div>
      {teams.length===0?<p className="team-empty">No teams have registered yet. Be the first to join the competition.</p>:<div className="team-grid">{teams.map((team,index)=><article className="team-card" key={team.id}><div className="team-card-top"><span>TEAM / {(index+1).toString().padStart(2,"0")}</span><b>{team.roster?.length||0} PLAYERS</b></div><div className={"team-status-badge "+(team.status==="REGISTERED"?"team-status-approved":"team-status-pending")}>{team.status==="REGISTERED"?"CONFIRMED":"AWAITING APPROVAL"}</div><h3>{team.team_name||"Unnamed team"}</h3><p className="team-captain">CAPTAIN · {team.captain_name||"—"}</p><div className="team-player-list">{(team.roster||[]).map((p,i)=><div key={i}><span>{String(i+1).padStart(2,"0")}</span><strong>{p.nickname}</strong>{p.steam&&<a href={p.steam.startsWith("http")?p.steam:"https://steamcommunity.com/profiles/"+p.steam} target="_blank" rel="noreferrer">STEAM ↗</a>}{p.clashRoyaleTag&&<span className="team-player-tag">{p.clashRoyaleTag}</span>}</div>)}</div></article>)}</div>}
    </section>
    {bracket.some(m=>m.bracket_type==="GROUP")&&<section className="public-bracket-section public-group-stage" id="official-groups"><div className="detail-section-label">GROUP STAGE <i/></div><div className="team-roster-heading"><h2>GROUP <em>STAGE.</em></h2><span>{new Set(bracket.filter(m=>m.bracket_type==="GROUP").map(m=>m.group_number||1)).size} GROUPS</span></div><p className="public-bracket-intro">All group fixtures, scores and assigned maps are shown below. Each team plays three matches.</p><div className="public-groups-grid">{Array.from(new Set(bracket.filter(m=>m.bracket_type==="GROUP").map(m=>m.group_number||1))).sort((a,b)=>a-b).map(groupNo=><section className="public-group-card" key={groupNo}><h3>GROUP {String.fromCharCode(64+groupNo)}</h3>{bracket.filter(m=>m.bracket_type==="GROUP"&&(m.group_number||1)===groupNo).sort((a,b)=>a.match_number-b.match_number).map(match=><article className="public-bracket-match" key={match.id}><div className="public-bracket-match-top"><span>MATCH {match.match_number}</span><b className={match.status==="LIVE"?"public-match-live":""}>{match.status==="LIVE"?"● LIVE":match.status==="COMPLETED"?"COMPLETED":"UPCOMING"}</b></div><div className="public-match-meta"><span>{item.game==="EA SPORTS FC"?"FIELD / STATION":"MAP"} / {match.map_name||"NOT ASSIGNED"}</span>{match.cybershoke_url&&<a href={match.cybershoke_url} target="_blank" rel="noreferrer">MATCH ROOM ↗</a>}</div>{[match.team_a,match.team_b].map((team,index)=>{const winnerIndex=match.status==="COMPLETED"&&match.score_a!==null&&match.score_b!==null?(match.score_a===match.score_b?-1:(match.score_a>match.score_b?0:1)):(match.winner_team&&match.team_a!==match.team_b?(match.winner_team===match.team_a?0:match.winner_team===match.team_b?1:-1):-1);const isWinner=Boolean(team)&&index===winnerIndex;return <div className={"public-bracket-team "+(isWinner?"public-bracket-winner":"")} key={index}><span>{team||"TBD"}</span>{team&&<strong className="public-bracket-score">{index===0?match.score_a??"—":match.score_b??"—"}</strong>}{isWinner&&<b>WINNER</b>}</div>})}</article>)}</section>)}</div></section>}{bracket.some(m=>m.bracket_type!=="GROUP")&&<section className="public-bracket-section" id="official-bracket"><div className="detail-section-label">OFFICIAL PLAYOFFS <i/></div><div className="team-roster-heading"><h2>TOURNAMENT <em>BRACKET.</em></h2><span>PLAYOFFS</span></div><p className="public-bracket-intro">Follow every matchup, see completed results and track which teams advance to the final.</p><div className="public-bracket-board">{Array.from(new Set(bracket.filter(m=>m.bracket_type!=="GROUP").map(m=>m.round_number))).sort((a,b)=>a-b).map(round=>{const games=bracket.filter(m=>m.bracket_type!=="GROUP");const rounds=[...new Set(games.map(m=>m.round_number))].sort((a,b)=>a-b);const firstRound=rounds[0];const maxRound=rounds[rounds.length-1];const firstRoundGames=games.filter(m=>m.round_number===firstRound).sort((a,b)=>a.match_number-b.match_number);const totalSlots=Math.pow(2,maxRound);const roundGames=games.filter(m=>m.round_number===round).sort((a,b)=>a.match_number-b.match_number);const isPreliminary=round===firstRound&&firstRoundGames.length===2&&maxRound>=3;const slotsPerMatch=Math.pow(2,round);return <section className="public-bracket-round" key={round} style={{gridTemplateRows:"repeat("+totalSlots+",minmax(0,1fr))"}}><h3>{isPreliminary?"PRELIMINARY":round===maxRound?"FINAL":round===maxRound-1?"SEMI-FINALS":round===maxRound-2?"QUARTER-FINALS":"ROUND "+round}</h3>{roundGames.map((match,matchIndex)=>{const visualIndex=isPreliminary?(matchIndex===0?0:Math.pow(2,maxRound-2)-1):matchIndex;const rowStart=visualIndex*slotsPerMatch+1;return <article className="public-bracket-match" key={match.id} style={{gridRowStart:rowStart,gridRowEnd:"span "+slotsPerMatch}}><div className="public-bracket-match-top"><span>MATCH {match.match_number}</span><b className={match.status==="LIVE"?"public-match-live":""}>{match.status==="LIVE"?"● LIVE":match.status==="COMPLETED"?"COMPLETED":"UPCOMING"}</b></div><div className="public-match-meta"><span>{item.game==="EA SPORTS FC"?"FIELD / STATION":"MAP"} / {match.map_name||"NOT ASSIGNED"}</span>{match.cybershoke_url&&<a href={match.cybershoke_url} target="_blank" rel="noreferrer">MATCH ROOM ↗</a>}</div>{[match.team_a,match.team_b].map((team,index)=>{const winnerIndex=match.status==="COMPLETED"&&match.score_a!==null&&match.score_b!==null?(match.score_a===match.score_b?-1:(match.score_a>match.score_b?0:1)):(match.winner_team&&match.team_a!==match.team_b?(match.winner_team===match.team_a?0:match.winner_team===match.team_b?1:-1):-1);const isWinner=Boolean(team)&&index===winnerIndex;return <div className={"public-bracket-team "+(isWinner?"public-bracket-winner":"")} key={index}><span>{team||"WAITING FOR QUALIFIER"}</span>{team&&<strong className="public-bracket-score">{index===0?match.score_a??"—":match.score_b??"—"}</strong>}{isWinner&&<b>WINNER</b>}</div>})}</article>})}</section>})}</div></section>}
    <div className="detail-bottom"><span>VENTSPILS ARENA <b>•</b> COMPETE • CONNECT • CONQUER</span><span>LATVIA / 2026</span></div>
    {showForm&&<div className="team-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowForm(false);}}><section className="team-modal" role="dialog" aria-modal="true" aria-labelledby="team-form-title"><button className="team-modal-close" onClick={()=>setShowForm(false)} aria-label="Close">×</button><span className="detail-section-label">VENTSPILS ARENA / ENTRY FORM</span><h2 id="team-form-title">{isCS2?<>TEAM <em>REGISTRATION.</em></>:<>PLAYER <em>REGISTRATION.</em></>}</h2><p className="team-modal-intro">{isCS2?`This is a ${item.format} CS2 tournament. You can register up to ${maxPlayers} players.`:isFC?`Individual 1v1 OFFLINE tournament. Online registration: €${item.entry_fee_online??5}. On-site entry: €${item.entry_fee_onsite??10}. Online registration fee is recorded with your entry; payment is confirmed by the organizer.`:"Clash Royale tournaments are played 1v1. Register one player and provide their in-game tag."} Your entry will appear here after submission.</p>
      <form onSubmit={submitRegistration} className="team-registration-form">{isCS2&&<label>USE A SAVED TEAM (OPTIONAL)<select value={selectedTeamId} onChange={e=>void selectSavedTeam(e.target.value)}><option value="">CREATE A NEW TOURNAMENT ROSTER</option>{savedTeams.map(team=><option key={team.id} value={team.id}>{team.name}</option>)}</select></label>}{isFC&&<><label>FIRST NAME<input required minLength={2} maxLength={60} value={fcName} onChange={e=>setFcName(e.target.value)} placeholder="First name"/></label><label>SURNAME<input required minLength={2} maxLength={60} value={fcSurname} onChange={e=>setFcSurname(e.target.value)} placeholder="Surname"/></label><label>PHONE NUMBER<input required type="tel" minLength={5} maxLength={30} value={fcPhone} onChange={e=>setFcPhone(e.target.value)} placeholder="+371 ..."/></label><label>EMAIL<input required type="email" maxLength={120} value={fcEmail} onChange={e=>setFcEmail(e.target.value)} placeholder="name@example.com"/></label>{item.club_selection!=="FIXED"&&<label>YOUR CLUB<input required maxLength={50} value={fcClub} onChange={e=>setFcClub(e.target.value)} placeholder="e.g. Real Madrid"/></label>}</>}{isCS2&&<><label>TEAM NAME<input required minLength={2} maxLength={40} disabled={!!selectedTeamId} value={teamName} onChange={e=>setTeamName(e.target.value)} placeholder="Enter team name"/></label><label>CAPTAIN NAME<input required maxLength={40} disabled={!!selectedTeamId} value={captain} onChange={e=>setCaptain(e.target.value)} placeholder="In-game nickname"/></label></>}<div className="team-form-label">PLAYER ROSTER <span>{players.length}/${maxPlayers}</span></div>
      {players.map((p,i)=><div className="team-player-fields" key={i}><label><span>PLAYER {i+1} NICKNAME</span><input required disabled={!!selectedTeamId} value={p.nickname} onChange={e=>updatePlayer(i,"nickname",e.target.value)} placeholder="In-game nickname"/></label>{isCS2?<label><span>STEAM PROFILE URL <b>* REQUIRED</b></span><input required type="url" disabled={!!selectedTeamId} value={p.steam} onChange={e=>updatePlayer(i,"steam",e.target.value)} placeholder="https://steamcommunity.com/id/username"/></label>:isClash?<label><span>CLASH ROYALE PLAYER TAG <b>* REQUIRED</b></span><input required value={p.clashRoyaleTag||""} onChange={e=>updatePlayer(i,"clashRoyaleTag",e.target.value)} placeholder="#ABC123" maxLength={16}/></label>:null}{players.length>1&&<button type="button" className="remove-player" onClick={()=>setPlayers(old=>old.filter((_,n)=>n!==i))}>REMOVE</button>}</div>)}
      {!selectedTeamId&&players.length<maxPlayers&&<button type="button" className="add-player" onClick={()=>setPlayers(old=>old.length<maxPlayers?[...old,{nickname:"",steam:"",clashRoyaleTag:""}]:old)}>+ ADD PLAYER</button>}
      {message&&<p className="detail-message" role="status">{message}</p>}<button className="detail-action" type="submit" disabled={busy}>{busy?"SUBMITTING...":isCS2?"SUBMIT TEAM REGISTRATION ↗":"SUBMIT PLAYER REGISTRATION ↗"}</button></form>
    </section></div>}
  </div></main>;
}
