"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import "./smm.css";
import PublishingOffice from "./PublishingOffice";

type Media = { id:string; caption?:string; media_type:"IMAGE"|"VIDEO"|"CAROUSEL_ALBUM"; media_url?:string; permalink?:string; thumbnail_url?:string; timestamp?:string };
type ApiData = { connected:boolean; profile?:{id:string;username:string}; media?:Media[]; error?:string };
type AnalyticsPost = {id:string;caption:string;mediaType:string;permalink:string|null;timestamp:string|null;reach:number|null;views:number|null;likes:number|null;comments:number|null;saves:number|null;shares:number|null;interactions:number};
type AnalyticsData = {connected:boolean;username:string;periodDays:number;generatedAt:string;metrics:{followers:number|null;reach:number|null;views:number|null;profileViews:number|null;engagedAccounts:number|null;interactions:number|null};series:{reach:{value:number;end_time?:string}[];views:{value:number;end_time?:string}[];interactions:{value:number;end_time?:string}[];followers:{value:number;end_time?:string}[]};bestPosts:AnalyticsPost[];coverage:{accountMetrics:string[];mediaPostsWithInsights:number};error?:string};
type Tab = "content"|"publish"|"comments"|"analytics";
type LocaleBoard = {
  ideas: {title:string;description:string}[];
  prompts: {title:string;prompt:string}[];
  improvements: {title:string;description:string}[];
  plan: {title:string;description:string;status:string}[];
};
type DailyContent = {ru:LocaleBoard;en:LocaleBoard};

const copy = {
 en:{loading:"SECURE SIGN IN",denied:"ACCESS RESTRICTED",deniedText:"This workspace is private. Sign in with the VENTSPILS ARENA owner account.",login:"SIGN IN",logout:"SIGN OUT",eyebrow:"SOCIAL MEDIA OPERATIONS",subtitle:"Your social command centre.",content:"CONTENT",publish:"PUBLISH",comments:"COMMENTS",analytics:"ANALYTICS",connected:"ACCOUNT CONNECTED",offline:"CONNECTION ISSUE",posts:"RECENT POSTS",photos:"PHOTOS",reels:"REELS / VIDEO",refresh:"SYNC NOW",all:"ALL CONTENT",images:"PHOTOS",videos:"REELS",open:"VIEW ON INSTAGRAM",empty:"No content found.",soon:"COMING NEXT",soonText:"This module is being prepared. Your Instagram connection is active; publishing and moderation will be enabled after the next integration stage.",install:"INSTALL APP",installText:"Add VENTSPILS ARENA SMM to your phone home screen for one-tap access.",installHelp:"On iPhone: open this page in Safari → Share → Add to Home Screen. On Android: open the browser menu → Install app.",hide:"DISMISS",workspace:"PRIVATE WORKSPACE",sync:"LAST 12 POSTS FROM INSTAGRAM",account:"CONNECTED INSTAGRAM",id:"ACCOUNT ID",count:"ITEMS LOADED",library:"CONTENT LIBRARY",updated:"LIVE DATA FROM META",retry:"TRY AGAIN",digital:"DIGITAL OPERATIONS",private:"PRIVATE ACCESS",studio:"SOCIAL STUDIO.",module:"MODULE"},
 ru:{loading:"ЗАЩИЩЁННЫЙ ВХОД",denied:"ДОСТУП ЗАКРЫТ",deniedText:"Это приватное рабочее пространство. Войди через аккаунт владельца VENTSPILS ARENA.",login:"ВОЙТИ",logout:"ВЫЙТИ",eyebrow:"УПРАВЛЕНИЕ СОЦСЕТЯМИ",subtitle:"Единый центр управления социальными сетями.",content:"КОНТЕНТ",publish:"ПУБЛИКАЦИЯ",comments:"КОММЕНТАРИИ",analytics:"АНАЛИТИКА",connected:"АККАУНТ ПОДКЛЮЧЁН",offline:"ПРОБЛЕМА ПОДКЛЮЧЕНИЯ",posts:"ПОСЛЕДНИЕ ПУБЛИКАЦИИ",photos:"ФОТО",reels:"REELS / ВИДЕО",refresh:"СИНХРОНИЗИРОВАТЬ",all:"ВЕСЬ КОНТЕНТ",images:"ФОТО",videos:"REELS",open:"ОТКРЫТЬ В INSTAGRAM",empty:"Публикаций нет.",soon:"СКОРО",soonText:"Этот модуль готовится. Подключение Instagram уже работает; публикация и модерация появятся на следующем этапе интеграции.",install:"УСТАНОВИТЬ ПРИЛОЖЕНИЕ",installText:"Добавь VENTSPILS ARENA SMM на главный экран телефона для быстрого доступа.",installHelp:"iPhone: открой страницу в Safari → Поделиться → На экран Домой. Android: меню браузера → Установить приложение.",hide:"ЗАКРЫТЬ",workspace:"ЗАКРЫТОЕ ПРОСТРАНСТВО",sync:"ПОСЛЕДНИЕ 12 ПУБЛИКАЦИЙ INSTAGRAM",account:"ПОДКЛЮЧЁННЫЙ INSTAGRAM",id:"ID АККАУНТА",count:"ЗАГРУЖЕНО",library:"БИБЛИОТЕКА КОНТЕНТА",updated:"АКТУАЛЬНЫЕ ДАННЫЕ META",retry:"ПОВТОРИТЬ",digital:"ЦИФРОВЫЕ ОПЕРАЦИИ",private:"ЗАКРЫТЫЙ ДОСТУП",studio:"СОЦИАЛЬНАЯ СТУДИЯ.",module:"МОДУЛЬ"}
};

export default function SmmPage(){
 const router=useRouter();
 const [language,setLanguage]=useState<"en"|"ru">("en");
 const t=copy[language];
 const [loading,setLoading]=useState(true),[denied,setDenied]=useState(false),[data,setData]=useState<ApiData|null>(null),[busy,setBusy]=useState(false),[filter,setFilter]=useState<"ALL"|"IMAGE"|"VIDEO">("ALL"),[tab,setTab]=useState<Tab>("content"),[install,setInstall]=useState(false);
 const [accessToken,setAccessToken]=useState("");
 const [dailyContent,setDailyContent]=useState<DailyContent|null>(null);
 const [dailyUpdatedAt,setDailyUpdatedAt]=useState<string|null>(null);
 const [dailyLoading,setDailyLoading]=useState(false);
 const [dailyError,setDailyError]=useState<string|null>(null); const [analytics,setAnalytics]=useState<AnalyticsData|null>(null),[analyticsLoading,setAnalyticsLoading]=useState(false),[analyticsError,setAnalyticsError]=useState<string|null>(null);

 useEffect(()=>{const saved=localStorage.getItem("va-smm-language");if(saved==="ru"||saved==="en")setLanguage(saved);},[]);
 useEffect(()=>{document.documentElement.lang=language;localStorage.setItem("va-smm-language",language);},[language]);
 useEffect(()=>{let active=true;(async()=>{if(!supabase){setDenied(true);setLoading(false);return;}const {data:{session}}=await supabase.auth.getSession();if(!session){router.replace("/login?next=/smm");return;}if(!active)return;setAccessToken(session.access_token);const {data:profile}=await supabase.from("profiles").select("role").eq("id",session.user.id).maybeSingle();if(!active)return;if(profile?.role!=="SUPER_ADMIN"){setDenied(true);setLoading(false);return;}await loadInstagram();await loadDaily(session.access_token);})();return()=>{active=false}},[router]);
 useEffect(()=>{if(typeof window!=="undefined"&&!window.matchMedia("(display-mode: standalone)").matches)setInstall(true)},[]); useEffect(()=>{if(tab==="analytics"&&accessToken&&!analytics&&!analyticsLoading)void loadAnalytics()},[tab,accessToken]);

 async function loadInstagram(){setBusy(true);try{const session=await supabase?.auth.getSession();const token=session?.data.session?.access_token||accessToken;const r=await fetch("/api/instagram",{cache:"no-store",headers:token?{Authorization:"Bearer "+token}:{}});setData(await r.json())}catch{setData({connected:false,error:language==="ru"?"Не удалось загрузить данные Instagram.":"Unable to load Instagram data."})}finally{setBusy(false);setLoading(false)}}
 async function loadDaily(token:string){try{let r=await fetch("/api/smm/daily-content",{cache:"no-store",headers:{Authorization:"Bearer "+token}});let body=await r.json();if(!r.ok){setDailyError(body.error||"Daily content unavailable");return;}if(!body.content){setDailyLoading(true);const generated=await fetch("/api/smm/daily-refresh",{method:"POST",headers:{Authorization:"Bearer "+token}});const generatedBody=await generated.json();if(!generated.ok){setDailyError(generatedBody.error||"Daily content could not be generated.");return;}r=await fetch("/api/smm/daily-content",{cache:"no-store",headers:{Authorization:"Bearer "+token}});body=await r.json();}setDailyContent(body.content);setDailyUpdatedAt(body.generatedAt);setDailyError(null)}catch{setDailyError(language==="ru"?"Не удалось загрузить ежедневный контент.":"Could not load daily content.")}finally{setDailyLoading(false)}}
 async function loadAnalytics(){if(!accessToken)return;setAnalyticsLoading(true);setAnalyticsError(null);try{const r=await fetch("/api/instagram/analytics",{cache:"no-store",headers:{Authorization:"Bearer "+accessToken}});const body=await r.json();if(!r.ok||!body.connected)throw new Error(body.error||"Instagram Insights unavailable");setAnalytics(body)}catch(error){setAnalyticsError(error instanceof Error?error.message:"Could not load Instagram analytics")}finally{setAnalyticsLoading(false)}}
 async function refreshDaily(){if(!accessToken)return;setDailyLoading(true);setDailyError(null);try{const r=await fetch("/api/smm/daily-refresh",{method:"POST",headers:{Authorization:"Bearer "+accessToken}});const body=await r.json();if(!r.ok)throw new Error(body.error||"Refresh failed");await loadDaily(accessToken)}catch(error){setDailyError(error instanceof Error?error.message:"Refresh failed")}finally{setDailyLoading(false)}}
 async function logout(){await supabase?.auth.signOut();router.replace("/login")}
 const media=data?.media||[],visible=useMemo(()=>filter==="ALL"?media:media.filter(x=>filter==="VIDEO"?x.media_type==="VIDEO":x.media_type!=="VIDEO"),[filter,media]);
 const photos=media.filter(x=>x.media_type!=="VIDEO").length,videos=media.filter(x=>x.media_type==="VIDEO").length;
 if(loading)return <main className="smm-page"><div className="smm-loading">VENTSPILS ARENA / {t.loading}</div></main>;
 if(denied)return <main className="smm-page"><section className="smm-denied"><div className="smm-language-switch smm-denied-language"><button type="button" className={language==="ru"?"active":""} onClick={()=>setLanguage("ru")}>RU</button><button type="button" className={language==="en"?"active":""} onClick={()=>setLanguage("en")}>EN</button></div><img src="/Screenshot%202026-11-27%20193616.png?v=3" alt="VENTSPILS ARENA"/><span>PRIVATE SMM WORKSPACE</span><h1>{t.denied}</h1><p>{t.deniedText}</p><a href="/login?next=/smm">{t.login}</a></section></main>;
 return <main className="smm-page">
  <aside className="smm-sidebar"><a href="/smm" className="smm-logo"><img src="/Screenshot%202026-11-27%20193616.png?v=3" alt="VENTSPILS ARENA"/></a><div className="smm-side-label">{t.workspace}</div>{(["content","publish","comments","analytics"] as Tab[]).map((x,i)=><button key={x} className={tab===x?"selected":""} onClick={()=>setTab(x)}><span className="smm-nav-no">0{i+1}</span>{t[x]}</button>)}<div className="smm-side-bottom"><span className="smm-green-dot"/> {t.private}<button onClick={logout}>{t.logout} ↗</button></div></aside>
  <section className="smm-main"><header className="smm-top"><div><span>VENTSPILS ARENA / {t.digital}</span><b>● {t.workspace}</b></div><div className="smm-top-actions"><div className="smm-language-switch" aria-label="Language"><button type="button" className={language==="ru"?"active":""} onClick={()=>setLanguage("ru")}>RU</button><button type="button" className={language==="en"?"active":""} onClick={()=>setLanguage("en")}>EN</button></div><button onClick={logout}>{t.logout}</button></div></header>
   <div className="smm-content"><div className="smm-hero"><div><span className="smm-eyebrow">{t.eyebrow} / 001</span><h1>{t.studio}</h1><p>{t.subtitle}</p></div><div className="smm-hero-mark">VA<span>EST. 2025</span></div></div>
    {install&&<div className="smm-install"><div><strong>{t.install}</strong><p>{t.installText}<br/><span>{t.installHelp}</span></p></div><button onClick={()=>setInstall(false)} aria-label={t.hide}>×</button></div>}
    <div className="smm-account"><div className="smm-ig-icon">IG</div><div className="smm-account-info"><span>{t.account}</span><strong>@{data?.profile?.username||"ventspilsarena"}</strong><small>INSTAGRAM GRAPH API · UNIFIED LOGIN</small></div><div className="smm-status"><i/>{data?.connected?t.connected:t.offline}</div></div>
    {tab === "content" && (
      <div className="smm-content-panel">
        <div className="smm-metrics"><article><span>{t.count}</span><strong>{String(media.length).padStart(2,"0")}</strong><small>{t.sync}</small></article><article><span>{t.photos}</span><strong>{String(photos).padStart(2,"0")}</strong><small>IMAGE / CAROUSEL</small></article><article><span>{t.reels}</span><strong>{String(videos).padStart(2,"0")}</strong><small>VIDEO PUBLICATIONS</small></article><article><span>{t.id}</span><strong className="smm-id">{data?.profile?.id||"—"}</strong><small>META BUSINESS ASSET</small></article></div>
       <div className="smm-section-head"><div><span className="smm-eyebrow">{t.library}</span><h2>{t.posts}</h2></div><button onClick={loadInstagram} disabled={busy}>{busy?"…":"↻"} {t.refresh}</button></div>
       <div className="smm-filter">{(["ALL","IMAGE","VIDEO"] as const).map(x=><button key={x} className={filter===x?"active":""} onClick={()=>setFilter(x)}>{x==="ALL"?t.all:x==="IMAGE"?t.images:"REELS"}</button>)}<span>{t.updated} · {visible.length}</span></div>
       {!data?.connected ? <div className="smm-error"><b>{t.offline}</b><p>{data?.error}</p><button onClick={loadInstagram}>{t.retry}</button></div> : visible.length === 0 ? <div className="smm-empty">{t.empty}</div> : <div className="smm-grid">{visible.map((m,i)=><article className="smm-post" key={m.id}><a className="smm-thumb" href={m.permalink||"#"} target="_blank" rel="noreferrer">{(m.thumbnail_url||m.media_url)?<img src={m.thumbnail_url||m.media_url} alt="Instagram post" loading="lazy"/>:null}<span>{m.media_type==="VIDEO"?"REEL / VIDEO":m.media_type==="CAROUSEL_ALBUM"?"CAROUSEL":"IMAGE"}</span><b>↗</b></a><div className="smm-post-copy"><div><span>POST / {String(i+1).padStart(2,"0")}</span><time>{m.timestamp?new Date(m.timestamp).toLocaleDateString(language==="ru"?"ru-RU":"en-GB"):"—"}</time></div><p>{m.caption||"—"}</p><a href={m.permalink||"#"} target="_blank" rel="noreferrer">{t.open} ↗</a></div></article>)}</div>}
      </div>
    )}
    {tab === "publish" && <PublishingOffice language={language} dailyContent={dailyContent?.[language]||null} updatedAt={dailyUpdatedAt} loading={dailyLoading} error={dailyError} onRefresh={refreshDaily}/>}
    {tab === "analytics" && <div className="smm-analytics">
      <div className="smm-section-head"><div><span className="smm-eyebrow">{t.module} / 04</span><h2>{language==="ru"?"АНАЛИТИКА INSTAGRAM":"INSTAGRAM PERFORMANCE"}</h2><p>{language==="ru"?"Реальные показатели Meta Insights за последние 30 дней":"Live account and content insights from Meta · Last 30 days"}</p></div><button onClick={loadAnalytics} disabled={analyticsLoading}>{analyticsLoading?"…":"↻ "+(language==="ru"?"ОБНОВИТЬ":"REFRESH")}</button></div>
      {analyticsLoading&&!analytics&&<div className="smm-analytics-state">{language==="ru"?"ЗАГРУЖАЕМ ДАННЫЕ INSTAGRAM…":"LOADING INSTAGRAM INSIGHTS…"}</div>}
      {analyticsError&&<div className="smm-error"><b>{language==="ru"?"НЕ УДАЛОСЬ ПОЛУЧИТЬ INSIGHTS":"INSIGHTS UNAVAILABLE"}</b><p>{analyticsError}</p><small>{language==="ru"?"Проверь разрешения Meta для Instagram Insights и тип профессионального аккаунта.":"Check Meta permissions for Instagram Insights and confirm the account is Professional (Business or Creator)."}</small><button onClick={loadAnalytics}>{t.retry}</button></div>}
      {analytics&&<>
        <div className="smm-analytics-meta"><span>@{analytics.username}</span><span>{language==="ru"?"ПЕРИОД: 30 ДНЕЙ":"PERIOD: 30 DAYS"}</span><span>{language==="ru"?"ОБНОВЛЕНО":"UPDATED"} · {new Date(analytics.generatedAt).toLocaleString(language==="ru"?"ru-RU":"en-GB",{dateStyle:"medium",timeStyle:"short"})}</span></div>
        <div className="smm-analytics-metrics">{[
          [language==="ru"?"ПОДПИСЧИКИ":"FOLLOWERS",analytics.metrics.followers],
          [language==="ru"?"ОХВАТ ЗА ПОСЛЕДНИЙ ДЕНЬ":"DAILY REACH",analytics.metrics.reach],
          [language==="ru"?"ПРОСМОТРЫ":"VIEWS",analytics.metrics.views],
          [language==="ru"?"ПРОСМОТРЫ ПРОФИЛЯ":"PROFILE VIEWS",analytics.metrics.profileViews],
          [language==="ru"?"ВОВЛЕЧЁННЫЕ АККАУНТЫ":"ENGAGED ACCOUNTS",analytics.metrics.engagedAccounts],
          [language==="ru"?"ВЗАИМОДЕЙСТВИЯ":"INTERACTIONS",analytics.metrics.interactions]
        ].map(([label,value])=><article key={String(label)}><span>{label}</span><strong>{typeof value==="number"?value.toLocaleString("en-US"):"—"}</strong><small>{language==="ru"?"ПОСЛЕДНЕЕ ДОСТУПНОЕ ЗНАЧЕНИЕ":"LATEST AVAILABLE VALUE"}</small></article>)}</div>
        <div className="smm-analytics-panels">
          <section className="smm-analytics-panel"><div className="smm-work-card-head"><span>01 / REACH TREND</span><b>{language==="ru"?"ОХВАТ":"REACH"}</b></div><h3>{language==="ru"?"ДИНАМИКА ЗА 30 ДНЕЙ":"30-DAY REACH TREND"}</h3>
            {analytics.series.reach.length?<div className="smm-analytics-chart">{analytics.series.reach.slice(-30).map((point,i)=>{const max=Math.max(1,...analytics.series.reach.map(x=>x.value));return <div className="smm-chart-col" key={point.end_time||i} title={(point.end_time?new Date(point.end_time).toLocaleDateString():"")+" · "+point.value}><i style={{height:Math.max(3,point.value/max*100)+"%"}}/><small>{i%5===0&&point.end_time?new Date(point.end_time).toLocaleDateString(language==="ru"?"ru-RU":"en-GB",{day:"2-digit",month:"2-digit"}):""}</small></div>})}</div>:<p className="smm-analytics-empty">{language==="ru"?"Meta не вернула историю охвата для выбранного периода.":"Meta returned no reach history for this period."}</p>}
          </section>
          <section className="smm-analytics-panel"><div className="smm-work-card-head"><span>02 / DATA COVERAGE</span><b>{language==="ru"?"ДОСТУПНОСТЬ":"AVAILABILITY"}</b></div><h3>{language==="ru"?"ПОДКЛЮЧЁННЫЕ МЕТРИКИ":"AVAILABLE INSIGHTS"}</h3><div className="smm-coverage-list">{["follower_count","reach","views","profile_views","accounts_engaged","total_interactions"].map(metric=><div key={metric}><span>{metric.replaceAll("_"," ").toUpperCase()}</span><b>{analytics.coverage.accountMetrics.includes(metric)?"AVAILABLE":"NO DATA"}</b></div>)}</div><p className="smm-analytics-note">{language==="ru"?"Некоторые метрики могут быть недоступны из-за ограничений Meta, типа аккаунта или разрешений токена.":"Some metrics may be unavailable because of Meta permissions, account type or token access."}</p></section>
        </div>
        <section className="smm-analytics-panel smm-top-posts"><div className="smm-work-card-head"><span>03 / CONTENT PERFORMANCE</span><b>{language==="ru"?"ТОП ПУБЛИКАЦИЙ":"TOP POSTS"}</b></div><h3>{language==="ru"?"ЛУЧШИЕ ПУБЛИКАЦИИ ПО ВЗАИМОДЕЙСТВИЯМ":"TOP CONTENT BY INTERACTIONS"}</h3>
          {analytics.bestPosts.length?analytics.bestPosts.map((post,i)=><a className="smm-analytics-post" href={post.permalink||"#"} target="_blank" rel="noreferrer" key={post.id}><i>{String(i+1).padStart(2,"0")}</i><span><b>{post.mediaType.replace("_"," ")}</b><small>{post.caption||"—"}</small></span><strong>{post.interactions.toLocaleString("en-US")}<small>{language==="ru"?"ВЗАИМОДЕЙСТВИЙ":"INTERACTIONS"}</small></strong><em>↗</em></a>):<p className="smm-analytics-empty">{language==="ru"?"Insights для публикаций не получены. Проверь разрешения Meta.":"No media insights returned. Check Meta permissions."}</p>}
        </section>
        <p className="smm-analytics-disclaimer">{language==="ru"?"Показатели отображаются только если их вернула Meta. «Охват за последний день» — последнее дневное значение, а не сумма уникальных пользователей за 30 дней.":"Only metrics returned by Meta are displayed. Daily reach is the latest daily value, not a sum of unique users across 30 days."}</p>
      </>}
    </div>}
    {tab === "comments" && <div className="smm-coming"><span>{t.module} / 03</span><h2>{t.soon}</h2><p>{t.soonText}</p></div>}
    <footer className="smm-footer">VENTSPILS ARENA <span>COMPETE · CONNECT · CONQUER</span><span>PRIVATE SMM WORKSPACE / 2026</span></footer>
   </div>
  </section>
 </main>
}
