import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
const site=join(process.cwd(),process.argv[2]||"_site");
const origin="https://ksmuhostel5.cc.cd";
const api=(process.env.EVENTHUB_API_WORKER_URL||"https://api.ksmuhostel5.cc.cd").replace(/\/$/,"");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=v=>String(v??"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const title=(e,l)=>String(e["title_"+l]||e["title_"+(l==="en"?"ru":"en")]||e.name||"EventHub event");
const desc=(e,l)=>clean(e["description_"+l]||e["description_"+(l==="en"?"ru":"en")]||e.description||"Events and community at KSMU Hostel 5.");
const date=(v,l)=>{if(!v)return "";const d=new Date(v+"T12:00:00Z");return isNaN(d)?v:new Intl.DateTimeFormat(l==="ru"?"ru-RU":"en-US",{dateStyle:"long",timeZone:"UTC"}).format(d);};
const copy={en:{home:"Events & Community at KSMU Hostel 5",intro:"Find your next moment at Hostel 5.",body:"EventHub brings the KSMU Hostel 5 community together. Explore upcoming gatherings, discover activities and find the details you need before you join.",events:"Upcoming events",empty:"New events are being prepared. Check back soon.",back:"All events"},ru:{home:"События и сообщество общежития № 5 КГМУ",intro:"Ваши новые впечатления начинаются здесь.",body:"EventHub объединяет сообщество общежития № 5 КГМУ. Изучайте предстоящие встречи и находите интересные мероприятия.",events:"Предстоящие события",empty:"Мы готовим новые события. Загляните позже.",back:"Все события"}};
const template=await readFile(join(site,"index.html"),"utf8");
const css="<style>.seo-content{max-width:1120px;margin:0 auto;padding:clamp(28px,6vw,72px) 22px}.seo-content h1{font-size:clamp(2rem,5vw,4rem);line-height:1.08}.seo-content p{max-width:760px;line-height:1.7}.seo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:18px;margin:28px 0}.seo-event{overflow:hidden;border:1px solid rgba(140,160,190,.25);border-radius:18px;padding:18px;background:rgba(20,30,48,.5)}.seo-event a{color:inherit;text-decoration:none}.seo-event img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px}.seo-event h3{margin:14px 0 8px}</style>";
const meta=(html,key,value,attr="name")=>{const re=new RegExp('<meta\\\\s+(?:name|property)="'+key+'"[^>]*>','i');const tag='<meta '+attr+'="'+key+'" content="'+esc(value)+'">';return re.test(html)?html.replace(re,tag):html.replace("</head>",tag+"</head>");};
const canon=(html,url)=>html.replace(/<link rel="canonical"[^>]*>/i,'<link rel="canonical" href="'+url+'">');
const shell=(body,t,d,url,lang)=>{let h=template.replace(/<main id="app"[^>]*><\/main>/,'<main id="app" tabindex="-1">'+body+'</main>');h=h.replace(/<title>[\s\S]*?<\/title>/i,"<title>"+esc(t)+"</title>");h=meta(h,"description",d);h=meta(h,"og:title",t,"property");h=meta(h,"og:description",d,"property");h=meta(h,"og:url",url,"property");h=canon(h,url);return h.replace("</head>",'<meta property="og:site_name" content="KSMU Hostel 5 — EventHub">'+css+"</head>");};
const response=await fetch(api+"/api/public/events",{headers:{Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(12000)});
if(!response.ok)throw new Error("Public event catalogue HTTP "+response.status);
const payload=await response.json();if(!Array.isArray(payload.events))throw new Error("Public event catalogue has no events array");
const events=payload.events.filter(e=>e&&Number.isSafeInteger(Number(e.id))&&Number(e.id)>0&&e.status==="active");
const urls=new Set([origin+"/",origin+"/events/",origin+"/about/",origin+"/help/",origin+"/contacts/",origin+"/privacy/",origin+"/terms/"]);
for(const lang of ["en","ru"]){
 const c=copy[lang],cards=events.map(e=>'<article class="seo-event"><a href="/events/'+encodeURIComponent(e.id)+'/">'+(e.cover_image_url?'<img src="'+esc(new URL(e.cover_image_url,origin).href)+'" alt="'+esc(title(e,lang))+'" loading="lazy">':"")+'<h3>'+esc(title(e,lang))+'</h3><p>'+esc(desc(e,lang))+'</p><p>'+esc(date(e.event_date,lang))+(e.event_time?" · "+esc(e.event_time):"")+(e.venue?" · "+esc(e.venue):"")+'</p></a></article>').join("")||"<p>"+c.empty+"</p>";
 const body='<section class="seo-content" lang="'+lang+'"><h1>'+esc(c.intro)+'</h1><p>'+esc(c.body)+'</p><h2>'+esc(c.events)+'</h2><div class="seo-grid">'+cards+'</div></section>';
 const homeUrl=origin+(lang==="ru"?"/ru/":"/");
 const home= shell(body,c.home,c.body,homeUrl,lang);
 const homePath=join(site,lang==="ru"?"ru/index.html":"index.html");await mkdir(dirname(homePath),{recursive:true});await writeFile(homePath,home);
 const listUrl=origin+(lang==="ru"?"/ru/events/":"/events/");
 const listPath=join(site,lang==="ru"?"ru/events/index.html":"events/index.html");await mkdir(dirname(listPath),{recursive:true});await writeFile(listPath,shell('<section class="seo-content" lang="'+lang+'"><h1>'+esc(c.events)+'</h1><p>'+esc(c.body)+'</p><div class="seo-grid">'+cards+'</div></section>',c.events+" | EventHub",c.body,listUrl,lang));urls.add(listUrl);
}
for(const e of events){
 const url=origin+"/events/"+encodeURIComponent(e.id)+"/";urls.add(url);
 for(const lang of ["en","ru"]){
  const t=title(e,lang),d=desc(e,lang),when=date(e.event_date,lang),ru=lang==="ru";
  const body='<article class="seo-content" lang="'+lang+'"><a href="/'+(ru?"ru/":"")+'events/">← '+copy[lang].back+'</a><h1>'+esc(t)+'</h1><p>'+esc(d)+'</p>'+(e.cover_image_url?'<img src="'+esc(new URL(e.cover_image_url,origin).href)+'" alt="'+esc(t)+'" style="max-width:100%;height:auto;border-radius:16px">':"")+'<p><strong>'+(ru?"Дата":"Date")+':</strong> '+esc(when)+(e.event_time?" · "+esc(e.event_time):"")+'</p>'+(e.venue?'<p><strong>'+(ru?"Место":"Venue")+':</strong> '+esc(e.venue)+'</p>':"")+(e.registration_open?'<p>'+(ru?"Регистрация открыта":"Registration is open")+'</p>':"")+'</article>';
  const pageUrl=origin+(ru?"/ru":"")+"/events/"+encodeURIComponent(e.id)+"/";
  const schema={"@context":"https://schema.org","@type":"Event",name:t,description:d,startDate:e.event_date?(e.event_date+(e.event_time?"T"+e.event_time:"")):undefined,eventStatus:"https://schema.org/EventScheduled",eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",location:e.venue?{"@type":"Place",name:e.venue}:undefined,image:e.cover_image_url?[new URL(e.cover_image_url,origin).href]:undefined,url:url,organizer:{"@type":"Organization",name:"KSMU Hostel 5 — EventHub",url:origin}};
  let html=shell(body,t+" | EventHub — KSMU Hostel 5",d,pageUrl,lang);
  html=meta(html,"og:type","article","property");html=meta(html,"og:image",e.cover_image_url?new URL(e.cover_image_url,origin).href:origin+"/assets/pwa-icon-512.png","property");
  html=html.replace("</head>",'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,"\\\\u003c")+"</script></head>");
  const p=join(site,ru?"ru":"","events",String(e.id),"index.html");await mkdir(dirname(p),{recursive:true});await writeFile(p,html);
 }
}
await writeFile(join(site,"sitemap.xml"),'<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n'+[...urls].map(u=>"  <url><loc>"+u+"</loc></url>").join("\\n")+"\\n</urlset>\\n");
console.log("SEO prerendered "+events.length+" public events and "+urls.size+" sitemap URLs.");
