"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../../lib/supabase";

type Status = "NEW" | "REVIEWING" | "ACCEPTED" | "REJECTED";
type Application = { id:string; full_name:string; creator_type:string; email:string; country:string; age:number|null; platforms:string[]; channel_url:string; followers:string|null; average_views:string|null; proposal:string; status:Status; internal_note:string|null; created_at:string; updated_at:string };
const statusLabels:Record<Status,string>={NEW:"NEW",REVIEWING:"REVIEWING",ACCEPTED:"ACCEPTED",REJECTED:"REJECTED"};

export default function PartnershipAdminPage(){
 const router=useRouter();
 const [items,setItems]=useState<Application[]>([]);
 const [selected,setSelected]=useState<Application|null>(null);
 const [filter,setFilter]=useState("ALL");
 const [status,setStatus]=useState<Status>("NEW");
 const [note,setNote]=useState("");
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");
 const [token,setToken]=useState("");
 async function load(){
  if(!supabase){setLoading(false);setNotice("SUPABASE NOT CONFIGURED");return;}
  const {data:{session}}=await supabase.auth.getSession();
  if(!session){router.replace("/login?next=/admin/partnerships");return;}
  setToken(session.access_token);
  const response=await fetch("/api/partnership-applications",{headers:{Authorization:"Bearer "+session.access_token},cache:"no-store"});
  const body=await response.json();
  if(response.status===403){setNotice("ACCESS RESTRICTED");setLoading(false);return;}
  if(!response.ok){setNotice(body.error||"Could not load applications.");setLoading(false);return;}
  setItems(body.applications||[]);
  setSelected(current=>current?body.applications.find((x:Application)=>x.id===current.id)||null:body.applications[0]||null);
  setLoading(false);
 }
 useEffect(()=>{void load();},[]);
 useEffect(()=>{if(selected){setStatus(selected.status);setNote(selected.internal_note||"");}},[selected?.id]);
 async function save(){
  if(!selected||!token)return;
  setBusy(true);setNotice("");
  const response=await fetch("/api/partnership-applications",{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({id:selected.id,status,internal_note:note})});
  const body=await response.json();
  if(!response.ok){setNotice(body.error||"Could not save application.");setBusy(false);return;}
  setItems(prev=>prev.map(x=>x.id===selected.id?{...x,status,internal_note:note||null}:x));
  setSelected({...selected,status,internal_note:note||null});
  setNotice("APPLICATION UPDATED");
  setBusy(false);
 }
 const visible=useMemo(()=>items.filter(x=>filter==="ALL"||x.status===filter),[items,filter]);
 if(loading)return <main className="admin-page"><div className="admin-loading">LOADING PARTNERSHIP APPLICATIONS...</div></main>;
 return <main className="admin-page"><div className="admin-shell">
  <div className="admin-crumb"><Link href="/">HOME</Link> / <Link href="/admin">ADMIN</Link> / PARTNERSHIP APPLICATIONS</div>
  <div className="admin-heading"><div><span className="admin-eyebrow">VENTSPILS ARENA / CREATOR RELATIONS</span><h1>PARTNERSHIP<br/><em>APPLICATIONS.</em></h1><p>Review creator, streamer and blogger partnership requests.</p></div><div className="admin-emblem"><span>{items.length}</span><small>APPLICATIONS</small></div></div>
  <div className="support-admin-toolbar"><div><span>APPLICATIONS / {items.length} TOTAL</span><strong>{items.filter(x=>x.status==="NEW").length} NEW</strong></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">ALL APPLICATIONS</option>{(["NEW","REVIEWING","ACCEPTED","REJECTED"] as Status[]).map(s=><option key={s} value={s}>{s}</option>)}</select></div>
  <div className="support-admin-layout"><section className="support-ticket-list">{visible.map(a=><button key={a.id} className={"support-ticket-row "+(selected?.id===a.id?"active":"")} onClick={()=>setSelected(a)}><span className="support-ticket-row-top">{new Date(a.created_at).toLocaleString()} · {a.country}</span><strong>{a.full_name}</strong><span>{a.creator_type} · {a.email}</span><small className={"ticket-status status-"+a.status.toLowerCase()}>{statusLabels[a.status]}</small></button>)}{!visible.length&&<div className="admin-empty">No applications in this view.</div>}</section>
   <section className="support-ticket-detail">{selected?<><div className="support-detail-head"><span>CREATOR APPLICATION</span><small>{new Date(selected.created_at).toLocaleString()}</small></div><h2>{selected.full_name}</h2><p><b>{selected.creator_type}</b> · {selected.country}{selected.age?" · "+selected.age+" years old":""}</p><a className="support-reply-email" href={"mailto:"+selected.email+"?subject="+encodeURIComponent("VENTSPILS ARENA partnership application")}>EMAIL {selected.email} ↗</a><div className="support-message-content"><b>CHANNEL</b><p><a href={selected.channel_url} target="_blank" rel="noreferrer">{selected.channel_url} ↗</a></p><b>PLATFORMS</b><p>{selected.platforms?.join(" · ")||"—"}</p><b>FOLLOWERS / SUBSCRIBERS</b><p>{selected.followers||"—"}</p><b>AVERAGE VIEWS</b><p>{selected.average_views||"—"}</p><b>PARTNERSHIP PROPOSAL</b><p style={{whiteSpace:"pre-wrap"}}>{selected.proposal}</p></div><label className="support-status-label">APPLICATION STATUS<select value={status} onChange={e=>setStatus(e.target.value as Status)}>{(["NEW","REVIEWING","ACCEPTED","REJECTED"] as Status[]).map(s=><option key={s} value={s}>{s}</option>)}</select></label><label className="support-status-label">INTERNAL PR NOTES<textarea rows={4} maxLength={3000} value={note} onChange={e=>setNote(e.target.value)} placeholder="Internal notes for the PR team..."/></label><button onClick={save} disabled={busy}>{busy?"SAVING...":"SAVE APPLICATION"}</button></>:<div className="support-detail-empty">SELECT AN APPLICATION<br/><span>Choose an application from the inbox.</span></div>}</section></div>
  {notice&&<p className="admin-feedback">{notice}</p>}
  <div className="admin-footer-actions"><Link href="/admin">← ADMIN CONTROL</Link><Link href="/partnership" target="_blank">OPEN APPLICATION FORM ↗</Link></div>
 </div></main>;
}
