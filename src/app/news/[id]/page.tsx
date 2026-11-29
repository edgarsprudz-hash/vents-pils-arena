"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "../../components/LanguageProvider";
import { supabase } from "../../../lib/supabase";

type NewsArticle={id:string;title:string;excerpt:string;content:string;category:string;created_at:string};
export default function NewsArticlePage(){
 const params=useParams<{id:string}>(); const id=params?.id;
 const {language}=useLanguage(); const ru=language==="ru",lv=language==="lv";
 const [article,setArticle]=useState<NewsArticle|null>(null); const [loading,setLoading]=useState(true); const [failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;(async()=>{if(!supabase||!id){if(active){setFailed(true);setLoading(false)}return;}const{data,error}=await supabase.from("arena_news").select("id,title,excerpt,content,category,created_at").eq("id",id).eq("published",true).maybeSingle();if(!active)return;if(error||!data)setFailed(true);else setArticle(data as NewsArticle);setLoading(false)})();return()=>{active=false}},[id]);
 const copy=ru?{kicker:"ВЕНТСПИЛС АРЕНА / НОВОСТИ",back:"← ВСЕ НОВОСТИ",loading:"ЗАГРУЗКА НОВОСТИ...",missing:"НОВОСТЬ НЕ НАЙДЕНА",missingText:"Эта новость могла быть удалена или больше не опубликована."}:{lv?{kicker:"VENTSPILS ARENA / ZIŅAS",back:"← VISAS ZIŅAS",loading:"IELĀDĒ ZIŅU...",missing:"ZIŅA NAV ATRASTA",missingText:"Šī ziņa, iespējams, ir dzēsta vai vairs nav publicēta."}:{kicker:"VENTSPILS ARENA / NEWSROOM",back:"← ALL NEWS",loading:"LOADING ARTICLE...",missing:"ARTICLE NOT FOUND",missingText:"This article may have been removed or is no longer published."}};
 return <main className="arena-section-page"><div className="arena-section-shell"><div className="arena-news-detail-top"><Link href="/news">{copy.back}</Link><span>{copy.kicker}</span></div>{loading?<div className="arena-news-detail-state">{copy.loading}</div>:failed||!article?<div className="arena-news-detail-state"><h1>{copy.missing}</h1><p>{copy.missingText}</p></div>:<article className="arena-news-article"><div className="arena-card-top"><span>{article.category}</span><b>{new Date(article.created_at).toLocaleDateString(language==="ru"?"ru-RU":language==="lv"?"lv-LV":"en-GB",{day:"2-digit",month:"long",year:"numeric"})}</b></div><h1>{article.title}</h1>{article.excerpt&&<p className="arena-news-excerpt">{article.excerpt}</p>}<div className="arena-news-body">{article.content}</div><div className="arena-news-article-footer"><Link href="/news">{copy.back}</Link><span>VENTSPILS ARENA</span></div></article>}</div></main>;
}
