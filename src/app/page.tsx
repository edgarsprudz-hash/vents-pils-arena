"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AuthNav from "./components/AuthNav";
import { supabase } from "../lib/supabase";
import { getTournamentStatus } from "../lib/tournament-status";
import { useLanguage, translations } from "./components/LanguageProvider";

type Tournament={id:string;title:string;game:string;event_date:string|null;registration_end?:string|null;location:string;status:string;format:string|null};
export default function Home(){
  const {language}=useLanguage(); const t=translations[language];
  const [events,setEvents]=useState<Tournament[]>([]);
  const [loading,setLoading]=useState(true);
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
  useEffect(()=>{
    let active=true;
    async function load(){
      if(!supabase){setLoading(false);return;}
      const {data}=await supabase.from("tournaments").select("id,title,game,event_date,registration_end,location,status,format").in("status",["REGISTRATION","UPCOMING","LIVE"]).order("event_date",{ascending:true}).limit(6);
      if(active)setEvents((data||[]) as Tournament[]);
      if(active)setLoading(false);
    }
    load();return()=>{active=false;};
  },[]);
  return <main>
    <header><b>V <span>VENTSPILS ARENA</span></b><nav>{t.nav.map((label,i)=><Link key={label} href={["/tournaments","/teams","/rankings","/news","/rules","/complaints"][i]}>{label}</Link>)}</nav><AuthNav /></header>
    <section className="hero"><small>{t.heroEyebrow}</small><h1>{t.heroTitle[0]}<br/><em>{t.heroTitle[1]}</em>{t.heroTitle[2] && <><br/>{t.heroTitle[2]}</> }</h1><p>{t.heroText}</p><Link className="button" href="/tournaments">{t.explore}</Link><label>COMPETE　•　CONNECT　•　CONQUER</label></section>
    <section className="upcoming-section">
      <div className="upcoming-heading"><div><small>{t.calendar}</small><h2>{t.upcoming} <em>{t.tournaments}</em></h2><p>{t.calendarText}</p></div><Link href="/tournaments">{t.all}</Link></div>
      {loading?<div className="upcoming-empty">{t.loading}</div>:events.length===0?<div className="upcoming-empty"><span>01 / CALENDAR</span><div><h3>{t.none}</h3><p>{t.newEvents}</p></div><Link href="/tournaments">{t.view}</Link></div>:
        <div className="upcoming-list">{events.map((event,index)=><Link className="upcoming-card" href={"/tournaments/"+event.id} key={event.id}>
          <div className="upcoming-number">{String(index+1).padStart(2,"0")}</div>
          <div className="upcoming-date"><strong>{event.event_date?new Date(event.event_date).toLocaleDateString(language==="ru"?"ru-RU":language==="lv"?"lv-LV":"en-GB",{day:"2-digit"}):"TBA"}</strong><span>{event.event_date?new Date(event.event_date).toLocaleDateString(language==="ru"?"ru-RU":language==="lv"?"lv-LV":"en-GB",{month:"short",year:"numeric"}).toUpperCase():"DATE TBA"}</span></div>
          <div className="upcoming-name"><h3>{event.title}</h3><p>{event.game} <b>·</b> {event.location||"LOCATION TBA"} <b>·</b> {event.format||"FORMAT TBA"}</p></div>
          <span className={"upcoming-status "+(getTournamentStatus(event,now)==="LIVE"?"is-live":"")}>{getTournamentStatus(event)==="LIVE"?"LIVE":getTournamentStatus(event,now)==="UPCOMING"?(language==="ru"?"СКОРО":language==="lv"?"DRĪZ":"UPCOMING"):language==="ru"?"РЕГИСТРАЦИЯ ОТКРЫТА":language==="lv"?"REĢISTRĀCIJA ATVĒRTA":"REGISTRATION OPEN"}</span><span className="upcoming-arrow">↗</span>
        </Link>)}</div>}
    </section>
    <section className="community-section">
      <div className="community-copy"><small>{t.stay}</small><h2>{t.follow}<br/><em>{t.arena}</em></h2><p>{t.communityText}</p></div>
      <div className="community-links">
        <a className="community-link" href="https://www.instagram.com/ventspilscs/" target="_blank" rel="noopener noreferrer"><span>01 / {t.social}</span><strong>INSTAGRAM</strong><small>@VENTSPILSCS · {t.openProfile}</small></a>
        <a className="community-link" href="https://discord.gg/B8AebRKUJJ" target="_blank" rel="noopener noreferrer"><span>02 / {t.community}</span><strong>DISCORD</strong><small>{t.join}</small></a>
        <Link className="community-link" href="/support"><span>03 / SUPPORT ↗</span><strong>{t.support}</strong><small>{t.openSupport}</small></Link><Link className="community-link" href="/complaints"><span>04 / PLAYER SERVICES ↗</span><strong>{t.complaint}</strong><small>{t.track}</small></Link>
      </div>
    </section>
    <footer className="site-footer">
      <div className="site-footer-main">
        <Link href="/" className="footer-brand" aria-label="VENTSPILS ARENA home"><span className="footer-brand-wordmark"><b>VENTSPILS</b><strong>ARENA</strong></span></Link>
        <div className="footer-column"><h3>{t.footerAbout}</h3><Link href="/about">{t.footerAboutUs}</Link><a href="mailto:vcupsupport@gmail.com?subject=Partnership%20with%20VENTSPILS%20ARENA">{t.footerPartners}</a></div>
        <div className="footer-column"><h3>{t.footerLegal}</h3><Link href="/privacy">{t.footerPrivacy}</Link><Link href="/cookies">{t.footerCookies}</Link><Link href="/copyright">{t.footerCopyright}</Link><Link href="/terms">{t.footerTerms}</Link></div>
      </div>
      <div className="site-footer-bottom"><span>© 2026 VENTSPILS ARENA</span><span>VENTSPILS, LATVIA</span></div>
    </footer>
  </main>;
}
