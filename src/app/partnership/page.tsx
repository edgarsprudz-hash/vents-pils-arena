"use client";

import { useState, type FormEvent } from "react";
import "./partnership.css";

type Language = "en" | "ru" | "lv";
const translations = {
 en: { eyebrow:"VENTSPILS ARENA / CREATOR PROGRAM", title:"LET'S CREATE", accent:"SOMETHING BIG.", intro:"We are looking for streamers, bloggers and content creators who want to grow together with VENTSPILS ARENA.", form:"CREATOR APPLICATION", name:"NAME / CREATOR NAME", type:"CREATOR TYPE", email:"EMAIL ADDRESS", country:"COUNTRY", age:"AGE (OPTIONAL)", platforms:"PLATFORMS", channel:"MAIN CHANNEL LINK", followers:"FOLLOWERS / SUBSCRIBERS", views:"AVERAGE VIEWS", proposal:"TELL US ABOUT YOUR CONTENT AND PARTNERSHIP IDEA", send:"SUBMIT APPLICATION", sending:"SENDING...", success:"APPLICATION RECEIVED", successText:"Thank you for your interest. Our PR team will review your application and contact you if there is a suitable opportunity.", error:"Something went wrong. Please try again.", privacy:"Your information will only be used to review this partnership application.", types:["Streamer","Blogger","YouTuber","TikToker","Influencer","Other"], placeholders:["Your name or creator name","Select your creator type","name@example.com","Latvia","18","https://...","e.g. 2,500","e.g. 800 per stream","Tell us what you create, who your audience is and how you imagine working with VENTSPILS ARENA."] },
 ru: { eyebrow:"VENTSPILS ARENA / CREATOR PROGRAM", title:"СОЗДАВАЙ", accent:"ВМЕСТЕ С НАМИ.", intro:"Мы ищем стримеров, блогеров и авторов контента, которые хотят развиваться вместе с VENTSPILS ARENA.", form:"ЗАЯВКА НА ПАРТНЁРСТВО", name:"ИМЯ / НИКНЕЙМ", type:"ТИП АВТОРА", email:"ЭЛЕКТРОННАЯ ПОЧТА", country:"СТРАНА", age:"ВОЗРАСТ (НЕОБЯЗАТЕЛЬНО)", platforms:"ПЛАТФОРМЫ", channel:"ОСНОВНАЯ ССЫЛКА НА КАНАЛ", followers:"ПОДПИСЧИКИ", views:"СРЕДНИЕ ПРОСМОТРЫ", proposal:"РАССКАЖИТЕ О СВОЁМ КОНТЕНТЕ И ИДЕЕ СОТРУДНИЧЕСТВА", send:"ОТПРАВИТЬ ЗАЯВКУ", sending:"ОТПРАВКА...", success:"ЗАЯВКА ПОЛУЧЕНА", successText:"Спасибо за интерес к VENTSPILS ARENA. PR-команда рассмотрит заявку и свяжется с вами, если появится подходящая возможность.", error:"Не удалось отправить заявку. Попробуйте ещё раз.", privacy:"Данные будут использоваться только для рассмотрения заявки на партнёрство.", types:["Стример","Блогер","YouTuber","TikToker","Инфлюенсер","Другое"], placeholders:["Ваше имя или никнейм","Выберите тип автора","name@example.com","Латвия","18","https://...","Например, 2500","Например, 800 за стрим","Расскажите, какой контент вы создаёте, кто ваша аудитория и как видите сотрудничество с VENTSPILS ARENA."] },
 lv: { eyebrow:"VENTSPILS ARENA / CREATOR PROGRAM", title:"RADĪSIM", accent:"KOPĀ KO LIELU.", intro:"Meklējam straumētājus, blogerus un satura veidotājus, kuri vēlas augt kopā ar VENTSPILS ARENA.", form:"PARTNERĪBAS PIETEIKUMS", name:"VĀRDS / SEGvĀRDS", type:"Satura veidotāja veids", email:"E-PASTS", country:"VALSTS", age:"VECUMS (NAV OBLIGĀTS)", platforms:"PLATFORMAS", channel:"GALVENĀ KANĀLA SAITE", followers:"SEKOTĀJI / ABONENTI", views:"VIDĒJAIS SKATĪJUMU SKAITS", proposal:"PASTĀSTI PAR SAVU SATURU UN SADARBĪBAS IDEJU", send:"IESNIEGT PIETEIKUMU", sending:"NOSŪTA...", success:"PIETEIKUMS SAŅEMTS", successText:"Paldies par interesi. Mūsu PR komanda izskatīs pieteikumu un sazināsies, ja būs piemērota sadarbības iespēja.", error:"Neizdevās nosūtīt pieteikumu. Mēģini vēlreiz.", privacy:"Jūsu dati tiks izmantoti tikai šī partnerības pieteikuma izvērtēšanai.", types:["Straumētājs","Blogeris","YouTuber","TikToker","Influencer","Cits"], placeholders:["Vārds vai segvārds","Izvēlies satura veidotāja veidu","name@example.com","Latvija","18","https://...","Piemēram, 2500","Piemēram, 800 vienā straumē","Pastāsti, kādu saturu veido, kas ir tava auditorija un kā iztēlojies sadarbību ar VENTSPILS ARENA."] }
};
const creatorTypes = ["Streamer","Blogger","YouTuber","TikToker","Influencer","Other"];
const platformOptions = ["Twitch","YouTube","TikTok","Instagram","Kick","Other"];

export default function PartnershipPage() {
 const [language,setLanguage]=useState<Language>("en");
 const t=translations[language];
 const [form,setForm]=useState({full_name:"",creator_type:"",email:"",country:"",age:"",channel_url:"",followers:"",average_views:"",proposal:"",website:""});
 const [platforms,setPlatforms]=useState<string[]>([]);
 const [busy,setBusy]=useState(false);
 const [done,setDone]=useState(false);
 const [error,setError]=useState("");
 function update(key:string,value:string){setForm(prev=>({...prev,[key]:value}));}
 function togglePlatform(value:string){setPlatforms(prev=>prev.includes(value)?prev.filter(x=>x!==value):[...prev,value]);}
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setError("");
  if(!form.full_name.trim()||!form.creator_type||!form.email.trim()||!form.country.trim()||!form.channel_url.trim()||form.proposal.trim().length<20){setError(language==="ru"?"Заполните все обязательные поля.":language==="lv"?"Aizpildi visus obligātos laukus.":"Please complete all required fields.");return;}
  setBusy(true);
  try{
   const response=await fetch("/api/partnership-applications",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,platforms})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error||t.error);
   setDone(true);
  }catch(e){setError(e instanceof Error?e.message:t.error);}
  finally{setBusy(false);}
 }
 return <main className="partnership-page">
  <header className="partnership-top"><span className="partnership-brand">VENTSPILS <b>ARENA</b></span><div className="partnership-languages">{(["en","ru","lv"] as Language[]).map(x=><button type="button" className={language===x?"active":""} key={x} onClick={()=>setLanguage(x)}>{x.toUpperCase()}</button>)}</div></header>
  <div className="partnership-wrap"><section className="partnership-hero"><span>{t.eyebrow}</span><h1>{t.title}<br/><em>{t.accent}</em></h1><p>{t.intro}</p><div className="partnership-rule"><i/> OPEN CREATOR APPLICATIONS</div></section>
   {done?<section className="partnership-success"><span>VA / CREATOR PROGRAM</span><h2>{t.success}</h2><p>{t.successText}</p></section>:<form className="partnership-form" onSubmit={submit}>
    <div className="partnership-form-head"><div><span>01 / APPLICATION</span><h2>{t.form}</h2></div><small>VENTSPILS ARENA</small></div>
    <div className="partnership-fields">
     <label>{t.name}<input required maxLength={100} value={form.full_name} onChange={e=>update("full_name",e.target.value)} placeholder={t.placeholders[0]}/></label>
     <label>{t.type}<select required value={form.creator_type} onChange={e=>update("creator_type",e.target.value)}><option value="">{t.placeholders[1]}</option>{creatorTypes.map((x,i)=><option key={x} value={x}>{t.types[i]}</option>)}</select></label>
     <label>{t.email}<input required type="email" maxLength={254} value={form.email} onChange={e=>update("email",e.target.value)} placeholder={t.placeholders[2]}/></label>
     <label>{t.country}<input required maxLength={80} value={form.country} onChange={e=>update("country",e.target.value)} placeholder={t.placeholders[3]}/></label>
     <label>{t.age}<input type="number" min="13" max="100" value={form.age} onChange={e=>update("age",e.target.value)} placeholder={t.placeholders[4]}/></label>
     <fieldset><legend>{t.platforms}</legend><div className="partnership-platforms">{platformOptions.map(x=><label key={x}><input type="checkbox" checked={platforms.includes(x)} onChange={()=>togglePlatform(x)}/>{x}</label>)}</div></fieldset>
     <label className="partnership-wide">{t.channel}<input required type="url" maxLength={1000} value={form.channel_url} onChange={e=>update("channel_url",e.target.value)} placeholder={t.placeholders[5]}/></label>
     <label>{t.followers}<input maxLength={80} value={form.followers} onChange={e=>update("followers",e.target.value)} placeholder={t.placeholders[6]}/></label>
     <label>{t.views}<input maxLength={80} value={form.average_views} onChange={e=>update("average_views",e.target.value)} placeholder={t.placeholders[7]}/></label>
     <label className="partnership-wide">{t.proposal}<textarea required minLength={20} maxLength={3000} rows={5} value={form.proposal} onChange={e=>update("proposal",e.target.value)} placeholder={t.placeholders[8]}/></label>
     <label className="partnership-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>update("website",e.target.value)}/></label>
    </div>
    <div className="partnership-submit"><p>{t.privacy}</p><button disabled={busy}>{busy?t.sending:t.send}<span>↗</span></button></div>
    {error&&<p className="partnership-error" role="alert">{error}</p>}
   </form>}
  </div>
  <footer className="partnership-footer">VENTSPILS ARENA <span>COMPETE · CONNECT · CONQUER</span><span>CREATOR PARTNERSHIPS / 2026</span></footer>
 </main>;
}
