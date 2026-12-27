import { createB2PresignedUrl, safeObjectKey } from "../b2-storage.js";
import { encryptBackup, decryptBackup } from "../backup-crypto.js";
import { computeSessionExpiry, shouldTouchSession } from "../session-expiry.js";
const ORIGIN = "https://ksmuhostel5.cc.cd";
const AUTH_ORIGIN = "https://ksmuhostel5.cc.cd";
const HSTS = "max-age=31536000; includeSubDomains";
const encoder = new TextEncoder();
const json = (data,status=200,headers={}) => new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
const fail = (message,status=400) => json({ok:false,message},status);
function isD1QuotaExceeded(error){
  const message=String(error?.message||error||"");
  return /\b7500\b|daily row read limit/i.test(message);
}
function d1QuotaUnavailable(){
  return json({ok:false,code:"D1_QUOTA_EXCEEDED",message:"EventHub is temporarily unable to reach its database. Please try again shortly."},503,{"retry-after":"60"});
}


// Cache only anonymous, successful public catalogue responses at the edge.
// Authenticated/cookie-bearing requests always bypass this cache. Browser
// caching remains disabled; the 15-second TTL applies only to the Worker cache.
async function cachedPublicJson(request,cachePath,load){
 if(request.method!=="GET"||request.headers.has("Authorization")||request.headers.has("Cookie"))return load();
 const cacheKey=new Request(new URL(cachePath,request.url).toString(),{method:"GET"});
 try{
  const hit=await caches.default.match(cacheKey);
  if(hit){
   const headers=new Headers(hit.headers);
   headers.set("Cache-Control","no-store");
   headers.set("X-EventHub-Cache","HIT");
   return new Response(hit.body,{status:hit.status,statusText:hit.statusText,headers});
  }
 }catch(error){console.warn("EventHub public cache read bypassed:",error?.message||"unknown");}
 const response=await load();
 if(response.status!==200)return response;
 try{
  const clone=response.clone(),headers=new Headers(clone.headers);
  headers.set("Cache-Control","public, max-age=15");
  headers.delete("Set-Cookie");
  await caches.default.put(cacheKey,new Response(clone.body,{status:clone.status,statusText:clone.statusText,headers}));
 }catch(error){console.warn("EventHub public cache write bypassed:",error?.message||"unknown");}
 const headers=new Headers(response.headers);
 headers.set("Cache-Control","no-store");
 headers.set("X-EventHub-Cache","MISS");
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
const now = () => new Date().toISOString();
function eventEndTimestamp(event){
 const date=String(event?.event_date||"").slice(0,10),time=String(event?.event_time||"23:59").slice(0,5),zone=String(event?.timezone||"Europe/Moscow");
 const dm=date.match(/^(\d{4})-(\d{2})-(\d{2})$/),tm=time.match(/^(\d{2}):(\d{2})$/);
 if(!dm||!tm)return NaN;
 const target=Date.UTC(Number(dm[1]),Number(dm[2])-1,Number(dm[3]),Number(tm[1]),Number(tm[2]));
 if(!Number.isFinite(target))return NaN;
 let candidate=target;
 try{
  const formatter=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  for(let i=0;i<3;i++){
   const parts=Object.fromEntries(formatter.formatToParts(new Date(candidate)).map(part=>[part.type,part.value]));
   const represented=Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day),Number(parts.hour),Number(parts.minute));
   candidate+=target-represented;
  }
  return candidate;
 }catch{return NaN;}
}
function eventHasEnded(event){
 const end=eventEndTimestamp(event);
 return Number.isFinite(end)&&end<=Date.now();
}
const id = () => crypto.randomUUID();
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
const token = (n=32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
async function digest(value){const bytes=await crypto.subtle.digest("SHA-256",encoder.encode(value));return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");}
function fromB64url(value){const raw=value.replace(/-/g,"+").replace(/_/g,"/");return Uint8Array.from(atob(raw+"=".repeat((4-raw.length%4)%4)),c=>c.charCodeAt(0));}
async function passToken(registrationId,eventId,env,passCode){
 if(!env.PASS_SIGNING_SECRET)throw new Error("Pass signing is not configured.");
 const payload=b64url(encoder.encode(JSON.stringify(passCode?{registrationId:String(registrationId),eventId:Number(eventId),passCode:String(passCode),v:2}:{registrationId:String(registrationId),eventId:Number(eventId),v:1})));
 const key=await crypto.subtle.importKey("raw",encoder.encode(env.PASS_SIGNING_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const mac=await crypto.subtle.sign("HMAC",key,encoder.encode(payload));
 return payload+"."+b64url(new Uint8Array(mac));
}
async function verifyPass(value,env){
 if(!env.PASS_SIGNING_SECRET)return null;
 const parts=String(value||"").split(".");if(parts.length!==2)return null;
 try{
  const key=await crypto.subtle.importKey("raw",encoder.encode(env.PASS_SIGNING_SECRET),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  const ok=await crypto.subtle.verify("HMAC",key,fromB64url(parts[1]),encoder.encode(parts[0]));if(!ok)return null;
  const payload=JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
  return payload&&(payload.v===1||(payload.v===2&&typeof payload.passCode==="string"))&&payload.registrationId&&Number.isInteger(payload.eventId)?payload:null;
 }catch{return null;}
}
const PASS_CODE_PATTERN=/^H5-[A-Z0-9_-]{12}$/;
function normalizePassCode(value){const code=String(value||"").trim().toUpperCase();return PASS_CODE_PATTERN.test(code)?code:"";}
function cors(request,headers={}) {
  const origin=request.headers.get("Origin");
  const h=new Headers(headers);
  h.set("Vary","Origin");
  if(origin===ORIGIN){h.set("Access-Control-Allow-Origin",ORIGIN);h.set("Access-Control-Allow-Headers","Accept, Content-Type, Authorization");h.set("Access-Control-Allow-Methods","GET, POST, PUT, PATCH, DELETE, OPTIONS");h.set("Access-Control-Max-Age","86400");}
  h.set("X-Content-Type-Options","nosniff");
  h.set("X-Frame-Options","DENY");
  h.set("Referrer-Policy","strict-origin-when-cross-origin");
  h.set("Permissions-Policy","camera=(), microphone=(), geolocation=(), payment=()");
  h.set("Content-Security-Policy","default-src 'none'; frame-ancestors 'none'");
  h.set("Strict-Transport-Security",HSTS);
  return h;
}
async function account(request,env){
  const bearer=(request.headers.get("Authorization")||"").match(/^Bearer\s+([A-Za-z0-9_-]{30,})$/i)?.[1];
  const cookie=(request.headers.get("Cookie")||"").split(";").map(v=>v.trim()).find(v=>v.startsWith("eh_session="))?.slice(11);
  const raw=bearer||cookie;if(!raw)return null;
   const currentSeconds=Math.floor(Date.now()/1000);
 const row=await env.DB.prepare("SELECT a.id,a.email,a.full_name,a.phone,a.preferred_language,s.id AS session_id,s.created_at,s.expires_at,s.last_seen_at,s.mfa_step_up_at FROM account_sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND a.status='active'").bind(await digest(raw),currentSeconds).first();
 if(!row)return null;
 const createdSeconds=row.created_at?Math.floor(Date.parse(row.created_at)/1000):null;
 const {shouldSlide,nextExpires}=computeSessionExpiry(createdSeconds,Number(row.expires_at),currentSeconds);
 const touchSession=shouldSlide||shouldTouchSession(row.last_seen_at);
 const [lastSeenUpdate,roles]=await Promise.all([
    touchSession?(shouldSlide?env.DB.prepare("UPDATE account_sessions SET last_seen_at=?,expires_at=? WHERE id=?").bind(now(),nextExpires,row.session_id).run():env.DB.prepare("UPDATE account_sessions SET last_seen_at=? WHERE id=?").bind(now(),row.session_id).run()):Promise.resolve(null),
    env.DB.prepare("SELECT role,event_id FROM eventhub_web_roles WHERE account_id=? AND active=1").bind(row.id).all()
  ]);
  return {...row,roles:roles.results||[]};
}
const hasRole=(user,roles,eventId=null)=>!!user?.roles?.some(r=>roles.includes(r.role)&&(eventId==null||r.event_id==null||Number(r.event_id)===Number(eventId)));
const isAdmin=user=>!!user?.roles?.some(r=>["super_admin","admin"].includes(r.role)&&r.event_id==null);
const isSuperAdmin=user=>!!user?.roles?.some(r=>r.role==="super_admin"&&r.event_id==null);
async function requireUser(request,env){const u=await account(request,env);return u||null;}
async function requireAdmin(request,env){
 const u=await account(request,env);if(!isAdmin(u))return null;
 if(isSuperAdmin(u)&&(!await isPrimaryOwner(u,env)||!await primaryOwnerMfaEnabled(u,env)))return null;
 return u;
}
async function audit(env,actor,action,type,target,details={}){await env.DB.prepare("INSERT INTO eventhub_web_audit(id,actor_account_id,action,target_type,target_id,details_json,created_at) VALUES(?,?,?,?,?,?,?)").bind(id(),actor,action,type,String(target),JSON.stringify(details),now()).run();}
const clientAddress=request=>String(request.headers.get("CF-Connecting-IP")||request.headers.get("X-Forwarded-For")||"unknown").split(",")[0].trim().slice(0,80);
async function enforceRateLimit(env,request,scope,limit,windowSeconds=60){
 const bucket=Math.floor(Date.now()/(windowSeconds*1000)),key=scope+":"+clientAddress(request)+":"+bucket;
 try{
  const row=await env.DB.prepare("INSERT INTO eventhub_web_rate_limits(key,window_start,count,updated_at) VALUES(?,?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1,updated_at=excluded.updated_at RETURNING count").bind(key,bucket,now()).first();
  return Number(row?.count||1)<=limit;
 }catch{return true;}
}
async function verifyTurnstile(request,env,body){
 if(!env.TURNSTILE_SECRET_KEY)return true;
 const token=String(body?.turnstileToken||request.headers.get("CF-Turnstile-Response")||"").trim();
 if(!token)return false;
 try{
  const form=new FormData();form.set("secret",env.TURNSTILE_SECRET_KEY);form.set("response",token);form.set("remoteip",clientAddress(request));
  const response=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:form});
  const result=await response.json().catch(()=>({}));
  return response.ok&&result.success===true;
 }catch{return false;}
}
async function sendEventNotification(env,registrationId,recipientAccountId,notificationType,payload){
 const preferences=await env.DB.prepare("SELECT email_enabled,inbox_enabled FROM eventhub_web_notification_preferences WHERE account_id=?").bind(recipientAccountId).first();
 if(preferences?.inbox_enabled!==0){
  const ru=String(payload.language||"").toLowerCase().startsWith("ru");
  const title=notificationType==="registration_pass_reissued"?(ru?"Пропуск перевыпущен":"Pass reissued"):notificationType==="registration_confirmation"?"Registration received":notificationType==="registration_cancelled"?"Registration cancelled":notificationType==="event_reminder"?"Event reminder":notificationType==="feedback_invite"?(ru?"Оставьте отзыв о мероприятии":"Share your event feedback"):notificationType==="feedback_reminder"?(ru?"Напоминание: отзыв о мероприятии":"Reminder: share your event feedback"):notificationType.startsWith("registration_update")?"Registration update":notificationType==="admin_new_registration"?"New registration":"EventHub update";
  const body=[payload.eventTitle,notificationType==="registration_pass_reissued"?(ru?"Новый пропуск выдан. Старый пропуск больше не действует.":"A new pass was issued. The old pass no longer works."):notificationType.startsWith("feedback_")?(ru?"Расскажите о вашем опыте":"Tell us about your experience"):payload.status].filter(Boolean).join(" · ").slice(0,500);
  const targetUrl=notificationType.startsWith("feedback_")?"/me/feedback":notificationType==="registration_pass_reissued"?"/me/pass/"+encodeURIComponent(registrationId):"/me/notifications";
  await env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_inbox(id,account_id,event_id,notification_type,title,body,target_url,dedupe_key,created_at) VALUES(?,?,(SELECT event_id FROM eventhub_web_registrations WHERE id=?),?,?,?,?,?,?)").bind(id(),recipientAccountId,registrationId,notificationType,title,body,targetUrl,registrationId+":"+recipientAccountId+":"+notificationType,now()).run();
 }
 if(preferences?.email_enabled===0||!env.EVENTHUB_INTERNAL_SECRET||!env.AUTH)return false;
 const recipient=await env.DB.prepare("SELECT preferred_language FROM accounts WHERE id=?").bind(recipientAccountId).first();
 const registration=await env.DB.prepare("SELECT event_id FROM eventhub_web_registrations WHERE id=?").bind(registrationId).first();
 payload={...payload,eventId:payload.eventId||registration?.event_id||null,language:payload.language||recipient?.preferred_language||"en"};
 const stamp=now();
 try{
  let row=await env.DB.prepare("SELECT id,status,updated_at FROM eventhub_web_email_notifications WHERE registration_id=? AND recipient_account_id=? AND notification_type=?").bind(registrationId,recipientAccountId,notificationType).first();
  if(!row){
   const notificationId=id();
   await env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_email_notifications(id,registration_id,recipient_account_id,notification_type,status,attempts,created_at,updated_at) VALUES(?,?,?,?,'pending',0,?,?)").bind(notificationId,registrationId,recipientAccountId,notificationType,stamp,stamp).run();
   row=await env.DB.prepare("SELECT id,status,updated_at FROM eventhub_web_email_notifications WHERE registration_id=? AND recipient_account_id=? AND notification_type=?").bind(registrationId,recipientAccountId,notificationType).first();
  }
  if(!row||row.status==="sent")return !!row;
  if(row.status==="sending"&&Date.now()-Date.parse(row.updated_at||"")<600000)return false;
  if(row.status==="failed"&&Date.now()-Date.parse(row.updated_at||"")<900000)return false;
  if(row.status==="sending")await env.DB.prepare("UPDATE eventhub_web_email_notifications SET status='failed',updated_at=? WHERE id=? AND status='sending'").bind(stamp,row.id).run();
  const claimed=await env.DB.prepare("UPDATE eventhub_web_email_notifications SET status='sending',attempts=attempts+1,updated_at=? WHERE id=? AND status IN ('pending','failed') RETURNING id").bind(stamp,row.id).first();
  if(!claimed)return false;
  const body=JSON.stringify(payload);
  const key=await crypto.subtle.importKey("raw",encoder.encode(env.EVENTHUB_INTERNAL_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const signature=b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(body))));
  const response=await env.AUTH.fetch(new Request("https://eventhub-vk.internal/auth/internal/notify",{method:"POST",headers:{"Content-Type":"application/json","X-EventHub-Signature":signature},body}));
  const result=await response.json().catch(()=>({}));
  if(!response.ok||result.ok!==true)throw new Error(result.message||"Maileroo notification was not accepted.");
  await env.DB.prepare("UPDATE eventhub_web_email_notifications SET status='sent',sent_at=?,last_error=NULL,updated_at=? WHERE id=?").bind(now(),now(),row.id).run();
  return true;
 }catch(error){
  console.error("EventHub email notification failed:",error?.message||"unknown");
  try{await env.DB.prepare("UPDATE eventhub_web_email_notifications SET status='failed',last_error=?,updated_at=? WHERE registration_id=? AND recipient_account_id=? AND notification_type=? AND status='sending'").bind(String(error?.message||"delivery failed").slice(0,300),now(),registrationId,recipientAccountId,notificationType).run();}catch{}
  return false;
 }
}
async function sendAdminInvitationEmail(env,{to,name,role,eventName,invitationToken}){
 if(!env.AUTH?.fetch||!env.EVENTHUB_INTERNAL_SECRET)throw new Error("Invitation email delivery is not configured.");
 if(!/^[A-Za-z0-9_-]{40,60}$/.test(String(invitationToken||"")))throw new Error("Invalid invitation token.");
 const body=JSON.stringify({type:"admin_invitation",to,name,role,eventName,token:invitationToken,expiresInDays:7});
 const key=await crypto.subtle.importKey("raw",encoder.encode(env.EVENTHUB_INTERNAL_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const signature=b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(body))));
 const response=await env.AUTH.fetch(new Request("https://eventhub-vk.internal/auth/internal/notify",{method:"POST",headers:{"Content-Type":"application/json","X-EventHub-Signature":signature},body}));
 const result=await response.json().catch(()=>({}));
 if(!response.ok||result.ok!==true)throw new Error("Invitation email could not be delivered.");
 return true;
}
async function sendRegistrationEmails(env,registrationId,user,event,status){
 const payload={eventTitle:event.title_en||event.name||"Event",eventDate:event.event_date||"",eventTime:event.event_time||"",venue:event.venue||"",status};
 await sendEventNotification(env,registrationId,user.id,"registration_confirmation",{...payload,type:"registration_confirmation",to:user.email,name:user.full_name||user.email});
 const admins=await env.DB.prepare("SELECT DISTINCT a.id,a.email FROM eventhub_web_roles r JOIN accounts a ON a.id=r.account_id WHERE r.role IN ('admin','super_admin') AND r.active=1 AND a.status='active' ORDER BY a.created_at LIMIT 10").all();
 for(const admin of admins.results||[]){
  await sendEventNotification(env,registrationId,admin.id,"admin_new_registration",{...payload,type:"admin_new_registration",to:admin.email,name:"EventHub administrator",participantName:user.full_name||user.email,participantEmail:user.email});
 }
}
async function retryFailedNotifications(env){
 const cutoff=new Date(Date.now()-15*60*1000).toISOString();
 const rows=await env.DB.prepare("SELECT n.registration_id,n.recipient_account_id,n.notification_type,n.attempts,recipient.email AS recipient_email,recipient.full_name AS recipient_name,recipient.preferred_language AS recipient_language,participant.email AS participant_email,participant.full_name AS participant_name,r.status,r.form_data_json,e.event_date,e.event_time,e.venue,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_email_notifications n JOIN eventhub_web_registrations r ON r.id=n.registration_id JOIN accounts recipient ON recipient.id=n.recipient_account_id JOIN accounts participant ON participant.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE n.status='failed' AND n.attempts<5 AND n.updated_at<? ORDER BY n.updated_at LIMIT 100").bind(cutoff).all();
 for(const row of rows.results||[]){
  const original=String(row.notification_type||"");
  let type=original,status=row.status;
  if(original.startsWith("registration_update_")){type="registration_update";status=original.slice("registration_update_".length);}
  if(!["registration_confirmation","registration_update","registration_cancelled","registration_pass_reissued","event_reminder","feedback_invite","feedback_reminder","admin_new_registration"].includes(type))continue;
  const payload={type,to:row.recipient_email,name:row.recipient_name||row.recipient_email,eventTitle:row.event_title,eventDate:row.event_date,eventTime:row.event_time,venue:row.venue,status,language:row.recipient_language||"en"};
  if(type==="admin_new_registration"){
   const form=parseJson(row.form_data_json,{});
   payload.name="EventHub administrator";
   payload.participantName=String(form.full_name||row.participant_name||row.participant_email);
   payload.participantEmail=row.participant_email;
  }
  await sendEventNotification(env,row.registration_id,row.recipient_account_id,original,payload);
 }
}
async function sendEventReminders(env){
 const rows=await env.DB.prepare("SELECT r.id AS registration_id,r.account_id,a.email,a.full_name,e.event_date,e.event_time,e.venue,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id LEFT JOIN eventhub_web_notification_preferences np ON np.account_id=r.account_id WHERE r.status='approved' AND e.status='active' AND e.active=1 AND e.archived_at IS NULL AND COALESCE(np.reminders_enabled,1)=1 AND e.event_date >= date('now','-1 day') AND e.event_date <= date('now','+2 days') ORDER BY e.event_date,e.event_time LIMIT 500").all();
 const nowMs=Date.now();
 for(const row of rows.results||[]){
  const time=String(row.event_time||"00:00").slice(0,5);
  const eventMs=Date.parse(String(row.event_date||"")+"T"+time+":00+03:00");
  if(!Number.isFinite(eventMs))continue;
  const hours=(eventMs-nowMs)/3600000;
  if(hours<23||hours>25)continue;
  await sendEventNotification(env,row.registration_id,row.account_id,"event_reminder",{type:"event_reminder",to:row.email,name:row.full_name||row.email,eventTitle:row.event_title,eventDate:row.event_date,eventTime:row.event_time,venue:row.venue});
 }
}

async function sendTargetedAnnouncementEmail(env,row){
 if(!env.EVENTHUB_INTERNAL_SECRET||!env.AUTH)throw new Error("Maileroo notification service is not configured.");
 const ru=String(row.preferred_language||"").toLowerCase().startsWith("ru");
 const payload={type:"targeted_announcement",to:row.email,name:row.full_name||row.email,title:ru?row.title_ru:row.title_en,body:ru?row.body_ru:row.body_en,language:ru?"ru":"en"};
 const body=JSON.stringify(payload),key=await crypto.subtle.importKey("raw",encoder.encode(env.EVENTHUB_INTERNAL_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const signature=b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(body))));
 const response=await env.AUTH.fetch(new Request("https://eventhub-vk.internal/auth/internal/notify",{method:"POST",headers:{"Content-Type":"application/json","X-EventHub-Signature":signature},body}));
 const result=await response.json().catch(()=>({}));
 if(!response.ok||result.ok!==true)throw new Error(result.message||"Maileroo did not accept the announcement email.");
}
async function processOwnerAlertEmailOutbox(env,limit=20){
 if(!env.AUTH?.fetch||!env.EVENTHUB_INTERNAL_SECRET)return {status:"not_configured",sent:0,failed:0};
 const stamp=now(),retryBefore=new Date(Date.now()-15*60*1000).toISOString(),staleBefore=new Date(Date.now()-10*60*1000).toISOString();
 const rows=await env.DB.prepare("SELECT q.id,q.attempts,q.payload_json,a.email,COALESCE(p.email_enabled,1) AS email_enabled FROM eventhub_ops_alert_email_outbox q JOIN accounts a ON a.id=q.recipient_account_id LEFT JOIN eventhub_web_notification_preferences p ON p.account_id=q.recipient_account_id WHERE q.attempts<5 AND q.next_attempt_at<=? AND (q.status='pending' OR (q.status='failed' AND q.updated_at<?) OR (q.status='sending' AND q.updated_at<?)) ORDER BY q.created_at LIMIT ?").bind(stamp,retryBefore,staleBefore,Math.max(1,Math.min(100,Number(limit)||20))).all();
 let sent=0,failed=0,skipped=0;
 for(const row of rows.results||[]){
  if(Number(row.email_enabled)===0||!String(row.email||"").trim()){
   await env.DB.prepare("UPDATE eventhub_ops_alert_email_outbox SET status='skipped',last_error=?,updated_at=? WHERE id=? AND status IN ('pending','failed','sending')").bind(Number(row.email_enabled)===0?"Email notifications are disabled by the owner.":"Owner email address is unavailable.",stamp,row.id).run();skipped++;continue;
  }
  const claimed=await env.DB.prepare("UPDATE eventhub_ops_alert_email_outbox SET status='sending',attempts=attempts+1,updated_at=? WHERE id=? AND attempts<5 AND (status='pending' OR (status='failed' AND updated_at<?) OR (status='sending' AND updated_at<?)) RETURNING id,attempts").bind(stamp,row.id,retryBefore,staleBefore).first();
  if(!claimed)continue;
  try{
   const payload={...parseJson(row.payload_json,{}),type:"ai_alert",to:row.email},body=JSON.stringify(payload);
   const key=await crypto.subtle.importKey("raw",encoder.encode(env.EVENTHUB_INTERNAL_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
   const signature=b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(body))));
   const response=await env.AUTH.fetch(new Request("https://eventhub-vk.internal/auth/internal/notify",{method:"POST",headers:{"Content-Type":"application/json","X-EventHub-Signature":signature},body}));
   const result=await response.json().catch(()=>({}));
   if(!response.ok||result.ok!==true)throw new Error("Owner alert email was not accepted.");
   await env.DB.prepare("UPDATE eventhub_ops_alert_email_outbox SET status='sent',sent_at=?,last_error=NULL,updated_at=? WHERE id=?").bind(now(),now(),row.id).run();sent++;
  }catch(error){
   const delay=Math.min(60,2**Number(claimed.attempts||1))*60*1000,next=new Date(Date.now()+delay).toISOString();
   await env.DB.prepare("UPDATE eventhub_ops_alert_email_outbox SET status='failed',last_error=?,next_attempt_at=?,updated_at=? WHERE id=?").bind(String(error?.message||"Email delivery failed.").slice(0,200),next,now(),row.id).run();failed++;
  }
 }
 return {status:"completed",sent,failed,skipped};
}
async function processTargetedAnnouncementEmailOutbox(env,limit=100){
 const nowStamp=now(),retryBefore=new Date(Date.now()-15*60*1000).toISOString(),staleBefore=new Date(Date.now()-10*60*1000).toISOString();
 const rows=await env.DB.prepare("SELECT q.id,q.attempts,a.email,a.full_name,a.preferred_language,an.title_en,an.title_ru,an.body_en,an.body_ru,COALESCE(np.email_enabled,1) AS email_enabled FROM eventhub_web_targeted_announcement_email_outbox q JOIN accounts a ON a.id=q.account_id JOIN eventhub_web_targeted_announcements an ON an.id=q.announcement_id LEFT JOIN eventhub_web_notification_preferences np ON np.account_id=q.account_id WHERE q.attempts<5 AND (q.status='pending' OR (q.status='failed' AND q.updated_at<?) OR (q.status='sending' AND q.updated_at<?)) ORDER BY q.created_at LIMIT ?").bind(retryBefore,staleBefore,Math.max(1,Math.min(200,Number(limit)||100))).all();
 let sent=0,failed=0,skipped=0;
 for(const row of rows.results||[]){
  if(Number(row.email_enabled)===0||!String(row.email||"").trim()){
   await env.DB.prepare("UPDATE eventhub_web_targeted_announcement_email_outbox SET status='skipped',last_error=?,updated_at=? WHERE id=? AND status IN ('pending','failed','sending')").bind(Number(row.email_enabled)===0?"Email notifications are disabled by the recipient.":"Recipient has no email address.",nowStamp,row.id).run();skipped++;continue;
  }
  const claimed=await env.DB.prepare("UPDATE eventhub_web_targeted_announcement_email_outbox SET status='sending',attempts=attempts+1,updated_at=? WHERE id=? AND attempts<5 AND (status='pending' OR (status='failed' AND updated_at<?) OR (status='sending' AND updated_at<?)) RETURNING id").bind(nowStamp,row.id,retryBefore,staleBefore).first();
  if(!claimed)continue;
  try{
   await sendTargetedAnnouncementEmail(env,row);
   await env.DB.prepare("UPDATE eventhub_web_targeted_announcement_email_outbox SET status='sent',sent_at=?,last_error=NULL,updated_at=? WHERE id=? AND status='sending'").bind(now(),now(),row.id).run();sent++;
  }catch(error){
   await env.DB.prepare("UPDATE eventhub_web_targeted_announcement_email_outbox SET status='failed',last_error=?,updated_at=? WHERE id=? AND status='sending'").bind(String(error?.message||"Email delivery failed.").slice(0,300),now(),row.id).run();failed++;
   console.error("EventHub targeted announcement email failed:",error?.message||"unknown");
  }
 }
 return {sent,failed,skipped,checked:(rows.results||[]).length};
}
async function processFeedbackInvitations(env){
 const rows=await env.DB.prepare("SELECT DISTINCT r.id AS registration_id,r.account_id,a.email,a.full_name,a.preferred_language,e.id AS event_id,e.event_date,e.event_time,e.timezone,e.venue,COALESCE(c.title_en,e.name) AS event_title,COALESCE(c.title_ru,c.title_en,e.name) AS event_title_ru,COALESCE(np.reminders_enabled,1) AS reminders_enabled FROM eventhub_web_registrations r JOIN eventhub_web_attendance att ON att.registration_id=r.id AND att.event_id=r.event_id JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id LEFT JOIN eventhub_web_notification_preferences np ON np.account_id=r.account_id LEFT JOIN eventhub_web_event_feedback f ON f.event_id=e.id AND f.account_id=r.account_id WHERE r.status='approved' AND f.id IS NULL AND e.event_date >= date('now','-14 days') ORDER BY e.event_date DESC LIMIT 500").all();
 const stamp=now(),nowMs=Date.now();
 for(const row of rows.results||[]){
  if(Number(row.reminders_enabled)===0||!eventHasEnded(row))continue;
  const eventEndMs=eventEndTimestamp(row);
  if(!Number.isFinite(eventEndMs))continue;
  await env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_feedback_schedule(id,event_id,registration_id,account_id,created_at,updated_at) VALUES(?,?,?,?,?,?)").bind(id(),row.event_id,row.registration_id,row.account_id,stamp,stamp).run();
  const schedule=await env.DB.prepare("SELECT id,invite_sent_at,reminder_sent_at FROM eventhub_web_feedback_schedule WHERE event_id=? AND account_id=?").bind(row.event_id,row.account_id).first();
  if(!schedule)continue;
  const feedback=await env.DB.prepare("SELECT id FROM eventhub_web_event_feedback WHERE event_id=? AND account_id=?").bind(row.event_id,row.account_id).first();
  if(feedback)continue;
  const payload={to:row.email,name:row.full_name||row.email,eventTitle:String(row.preferred_language||"").toLowerCase().startsWith("ru")?row.event_title_ru:row.event_title,eventDate:row.event_date,eventTime:row.event_time,venue:row.venue,language:row.preferred_language||"en"};
  if(!schedule.invite_sent_at){
   await sendEventNotification(env,row.registration_id,row.account_id,"feedback_invite",{...payload,type:"feedback_invite"});
   await env.DB.prepare("UPDATE eventhub_web_feedback_schedule SET invite_sent_at=?,updated_at=? WHERE id=? AND invite_sent_at IS NULL").bind(stamp,stamp,schedule.id).run();
   continue;
  }
  if(!schedule.reminder_sent_at&&nowMs-eventEndMs>=24*60*60*1000){
   await sendEventNotification(env,row.registration_id,row.account_id,"feedback_reminder",{...payload,type:"feedback_reminder"});
   await env.DB.prepare("UPDATE eventhub_web_feedback_schedule SET reminder_sent_at=?,updated_at=? WHERE id=? AND reminder_sent_at IS NULL").bind(stamp,stamp,schedule.id).run();
  }
 }
}

async function promoteWaitlist(env,eventId,actorId){
 const cap=await env.DB.prepare("SELECT capacity FROM eventhub_web_event_content WHERE event_id=?").bind(eventId).first();
 const capacity=cap?.capacity==null?null:Number(cap.capacity);
 if(capacity===null||!Number.isInteger(capacity)||capacity<1)return 0;
 let promotedCount=0;
 for(let i=0;i<100;i++){
  const stamp=now();
  const promoted=await env.DB.prepare("UPDATE eventhub_web_registrations SET status='pending',updated_at=? WHERE id=(SELECT id FROM eventhub_web_registrations WHERE event_id=? AND status='waitlisted' ORDER BY created_at ASC,id ASC LIMIT 1) AND status='waitlisted' AND (SELECT COUNT(*) FROM eventhub_web_registrations WHERE event_id=? AND status IN ('pending','approved'))<? RETURNING id").bind(stamp,eventId,eventId,capacity).first();
  if(!promoted)break;
  promotedCount++;
  const details=await env.DB.prepare("SELECT r.id,r.account_id,r.status,a.email,a.full_name,e.event_date,e.event_time,e.venue,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.id=?").bind(promoted.id).first();
  await audit(env,actorId,"waitlist_promoted","registration",promoted.id,{eventId});
  if(details)await sendEventNotification(env,details.id,details.account_id,"registration_update_pending",{type:"registration_update",to:details.email,name:details.full_name||details.email,eventTitle:details.event_title,eventDate:details.event_date,eventTime:details.event_time,venue:details.venue,status:"pending"});
 }
 return promotedCount;
}

function eventView(row){
 const c=row.title_en!==undefined?row:{},action=row.approval_action||"";
 const approvalStatus=action==="event_submitted_for_approval"?"submitted":action==="event_approved"?"approved":action==="event_rejected"?"rejected":action==="event_published"?"published":action==="event_updated"?(row.status==="active"?"reapproval_required":"draft"):(row.status==="active"?"published":row.status==="archived"?"archived":"draft");
 return {id:row.id,title_en:c.title_en||row.name||"",title_ru:c.title_ru||row.name||"",name:c.title_en||row.name||"",description_en:c.description_en||row.description||"",description_ru:c.description_ru||row.description||"",event_date:row.event_date||"",event_time:row.event_time||"",venue:row.venue||"",category:c.category||"other",status:row.status,approval_status:approvalStatus,active:!!row.active,registration_open:!!row.registration_open,registration_schema:parseJson(row.registration_schema,[]),capacity:c.capacity??null,payment_mode:c.payment_mode||"free",payment_instructions_en:c.payment_instructions_en||"",payment_instructions_ru:c.payment_instructions_ru||"",entry_enabled:row.entry_enabled!==0,proof_storage_enabled:row.proof_storage_enabled!==0,exit_enabled:row.exit_enabled!==0,timezone:row.timezone||"Europe/Moscow"};
}
function parseJson(raw,fallback){try{return JSON.parse(raw);}catch{return fallback;}}
async function eventById(env,eventId,activeOnly=false){
 const sql="SELECT e.*,c.title_en,c.title_ru,c.description_en,c.description_ru,c.category,c.capacity,c.payment_mode,c.payment_instructions_en,c.payment_instructions_ru FROM events e LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE e.id=?"+(activeOnly?" AND e.status='active' AND e.active=1 AND e.archived_at IS NULL":"");
 return await env.DB.prepare(sql).bind(eventId).first();
}
const PASS_LAYOUTS=new Set(["cover","classic","minimal"]);
const PASS_DEFAULT_TEMPLATE=Object.freeze({layout:"cover",accent_color:"#6de3ec",background_object_id:null,logo_object_id:null,show_name:1,show_pass_code:1,show_venue:1,show_instructions:1,show_footer:1,instructions_en:"Present this QR pass to the event check-in team.",instructions_ru:"Покажите этот QR-пропуск организаторам на входе.",footer_en:"This pass is personal. Do not share it.",footer_ru:"Пропуск личный. Не передавайте его другим."});
function passTemplateView(row){
 const src=row||PASS_DEFAULT_TEMPLATE;
 const backgroundActive=!!row&&row.background_status==="active"&&!!row.background_object_id;
 const logoActive=!!row&&row.logo_status==="active"&&!!row.logo_object_id;
 return {
  id:row?.id||"",scopeEventId:row?.scope_event_id??null,
  layout:PASS_LAYOUTS.has(src.layout)?src.layout:"cover",
  accentColor:/^#[0-9a-f]{6}$/i.test(src.accent_color||"")?src.accent_color:"#6de3ec",
  backgroundObjectId:row?.background_object_id||"",logoObjectId:row?.logo_object_id||"",
  backgroundUrl:backgroundActive?"/api/public/pass-media/"+row.background_object_id:"",
  logoUrl:logoActive?"/api/public/pass-media/"+row.logo_object_id:"",
  showName:row?row.show_name!==0:true,showPassCode:row?row.show_pass_code!==0:true,
  showVenue:row?row.show_venue!==0:true,showInstructions:row?row.show_instructions!==0:true,
  showFooter:row?row.show_footer!==0:true,
  instructions_en:src.instructions_en||PASS_DEFAULT_TEMPLATE.instructions_en,
  instructions_ru:src.instructions_ru||PASS_DEFAULT_TEMPLATE.instructions_ru,
  footer_en:src.footer_en||PASS_DEFAULT_TEMPLATE.footer_en,
  footer_ru:src.footer_ru||PASS_DEFAULT_TEMPLATE.footer_ru
 };
}
const PASS_TEMPLATE_SQL="SELECT t.*,bg.status AS background_status,lg.status AS logo_status FROM eventhub_web_pass_templates t LEFT JOIN eventhub_web_storage_objects bg ON bg.id=t.background_object_id AND bg.purpose='pass_background' LEFT JOIN eventhub_web_storage_objects lg ON lg.id=t.logo_object_id AND lg.purpose='pass_logo' ";
async function loadPassTemplates(env){
 const rows=await env.DB.prepare(PASS_TEMPLATE_SQL+"ORDER BY CASE WHEN t.scope_event_id IS NULL THEN 0 ELSE 1 END").all().catch(()=>null);
 const list=rows?.results||[],byEvent=new Map();
 const global=list.find(item=>item.scope_event_id==null)||null;
 for(const item of list)if(item.scope_event_id!=null)byEvent.set(Number(item.scope_event_id),item);
 return {global,byEvent,all:list};
}
function passTemplateFor(eventId,templates){
 return passTemplateView(templates.byEvent.get(Number(eventId))||templates.global||null);
}
const PASS_ROW_SQL="SELECT r.id,r.event_id,r.account_id,r.status,r.pass_code,r.qr_token_hash,\ne.event_date,e.event_time,e.venue,e.status AS event_status,e.active AS event_active,e.archived_at AS event_archived_at,e.timezone,\nc.title_en,c.title_ru,c.category,\n(SELECT s.starts_at FROM eventhub_web_registration_tickets rt JOIN eventhub_web_sessions s ON s.id=rt.session_id AND s.status='active' WHERE rt.registration_id=r.id ORDER BY julianday(s.starts_at) ASC LIMIT 1) AS session_start_at,\n(SELECT s.ends_at FROM eventhub_web_registration_tickets rt JOIN eventhub_web_sessions s ON s.id=rt.session_id AND s.status='active' WHERE rt.registration_id=r.id ORDER BY julianday(s.ends_at) DESC LIMIT 1) AS session_end_at,\n(SELECT COUNT(*) FROM eventhub_web_registration_tickets rt WHERE rt.registration_id=r.id AND rt.session_id IS NOT NULL) AS session_ticket_count,\n(SELECT COUNT(*) FROM eventhub_web_registration_tickets rt JOIN eventhub_web_sessions s ON s.id=rt.session_id AND s.status='active' WHERE rt.registration_id=r.id) AS active_session_ticket_count,\n(SELECT m.id FROM eventhub_web_event_media m JOIN eventhub_web_storage_objects o ON o.id=m.object_id WHERE m.event_id=e.id AND m.is_cover=1 AND o.status='active' LIMIT 1) AS cover_media_id\nFROM eventhub_web_registrations r JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id ";
function passView(r,qrToken,template,attendance){
 const status=String(r.event_status||"");
 const archived=!!r.event_archived_at||status==="archived";
 const cancelled=!archived&&(status==="cancelled"||status!=="active"||r.event_active===0);
 const eventState=archived?"archived":cancelled?"cancelled":"active";
 const sessionTicketCount=Number(r.session_ticket_count||0);
 const activeSessionTicketCount=Number(r.active_session_ticket_count||0);
 const sessionUnavailable=sessionTicketCount>0&&activeSessionTicketCount===0;
 const rows=Array.isArray(attendance)?attendance:[];
 return {
  id:r.id,eventId:r.event_id,passCode:r.pass_code,qrToken,
  title_en:r.title_en||"",title_ru:r.title_ru||"",
  event_date:r.event_date,event_time:r.event_time,timezone:r.timezone||"Europe/Moscow",venue:r.venue,
  sessionStartAt:r.session_start_at||null,sessionEndAt:r.session_end_at||null,sessionUnavailable,
  category:r.category||"community",
  coverUrl:r.cover_media_id?"/api/public/event-media/"+r.cover_media_id:"",
  eventState,eventStatus:status,eventArchived:!!r.event_archived_at,
  validForEntry:eventState==="active"&&!sessionUnavailable,
  attendance:rows,
  checkedInAt:(rows.find(item=>item.checkpoint==="entry")||{}).scanned_at||null,
  template
 };
}
async function authProxy(request,env,url){
 const path=url.pathname.slice("/auth/".length);
 const oauthRedirect=/^oauth\/(google|telegram)\/(start|callback)$/.test(path);
 const allowed=new Set(["register","verify-email","login","recovery/request","recovery/complete","oauth/exchange","oauth/telegram/email","oauth/telegram/verify","mfa/enroll/start","mfa/enroll/confirm","mfa/verify","mfa/step-up/start","mfa/step-up/verify","oauth/google/start","oauth/google/callback","oauth/telegram/start","oauth/telegram/callback","vk/launch","vk/register","vk/verify","vk/link"]);
 if(!allowed.has(path))return fail("Authentication route is not available through this endpoint.",404);
 const expectedMethod=oauthRedirect?"GET":"POST";
 if(request.method!==expectedMethod)return fail("Method not allowed.",405);
 const target="https://auth.internal/auth/"+path+url.search;
 const headers={"Origin":AUTH_ORIGIN,"Accept":oauthRedirect?"text/html,application/json":"application/json"};
 const authorization=request.headers.get("Authorization"),cookieHeader=request.headers.get("Cookie");
 if(authorization&&/^Bearer\\s+[A-Za-z0-9_-]{30,}$/i.test(authorization))headers.Authorization=authorization;
 if(cookieHeader)headers.Cookie=cookieHeader;
 let body;
 if(!oauthRedirect){body=await request.text();headers["Content-Type"]="application/json";}
 const upstream=await env.AUTH.fetch(new Request(target,{method:expectedMethod,headers,body,redirect:"manual"}));
 if(oauthRedirect){
  const responseHeaders={"Cache-Control":"no-store","Referrer-Policy":"no-referrer"};
  const location=upstream.headers.get("location");
  if(location)responseHeaders.Location=location;
  return new Response(null,{status:upstream.status,headers:responseHeaders});
 }
 const text=await upstream.text();let payload={};try{payload=JSON.parse(text);}catch{payload={ok:false,message:"Authentication response was invalid."};}
 const cookies=upstream.headers.get("set-cookie")||"";
 const session=cookies.match(/(?:^|[,;]\s*)eh_session=([^;,\s]+)/)?.[1];
 if(session&&payload.ok!==false)payload.accessToken=decodeURIComponent(session);
 return json(payload,upstream.status);
}
function publicReadDatabase(env){
 return typeof env.DB?.withSession==="function"?env.DB.withSession("first-unconstrained"):env.DB;
}
async function publicEvents(env){
 const db=publicReadDatabase(env);
 // Events and media are independent reads, so run both queries together
 // to keep the public catalogue response fast.
 const [rows,media]=await Promise.all([
  db.prepare("SELECT e.*,c.title_en,c.title_ru,c.description_en,c.description_ru,c.category,c.capacity,c.payment_mode FROM events e LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE e.status='active' AND e.active=1 AND e.archived_at IS NULL ORDER BY e.event_date,e.event_time").all(),
  // Media is optional presentation data. A stale or incomplete media schema
  // must not take down the public event catalogue itself.
  db.prepare("SELECT m.id,m.event_id,m.sort_order,m.is_cover,m.alt_en,m.alt_ru,m.caption_en,m.caption_ru,o.content_type,o.size_bytes FROM eventhub_web_event_media m JOIN eventhub_web_storage_objects o ON o.id=m.object_id JOIN events e ON e.id=m.event_id WHERE o.status='active' AND e.status='active' AND e.active=1 AND e.archived_at IS NULL ORDER BY m.event_id,m.sort_order,m.created_at").all().catch(error=>{console.warn("EventHub public event media unavailable:",error?.message||"unknown");return {results:[]};})
 ]);
 const output=(rows.results||[]).map(eventView);if(!output.length)return output;
 const byEvent=new Map();for(const item of media.results||[]){const entry={id:item.id,url:"/api/public/event-media/"+item.id,sort_order:item.sort_order,is_cover:!!item.is_cover,alt_en:item.alt_en||"",alt_ru:item.alt_ru||"",caption_en:item.caption_en||"",caption_ru:item.caption_ru||"",content_type:item.content_type,size_bytes:item.size_bytes};if(!byEvent.has(Number(item.event_id)))byEvent.set(Number(item.event_id),[]);byEvent.get(Number(item.event_id)).push(entry);}
 for(const event of output){event.media=byEvent.get(Number(event.id))||[];event.cover_image_url=event.media.find(item=>item.is_cover)?.url||"";}
 return output;
}
async function publicAnnouncements(env){
 const db=publicReadDatabase(env);
 const rows=await db.prepare("SELECT a.*,e.name AS event_name FROM eventhub_web_announcements a LEFT JOIN events e ON e.id=a.event_id WHERE a.active=1 ORDER BY a.created_at DESC LIMIT 50").all();
 return rows.results||[];
}


function backupBlobToBase64(value){
 const bytes=value instanceof ArrayBuffer?new Uint8Array(value):ArrayBuffer.isView(value)?new Uint8Array(value.buffer,value.byteOffset,value.byteLength):null;
 if(!bytes)throw new Error("Unsupported binary value in D1 backup");
 let binary="";for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
 return btoa(binary);
}
function backupBase64ToBytes(value){
 const binary=atob(value);return Uint8Array.from(binary,char=>char.charCodeAt(0));
}

const STORAGE_MIME = new Set(["image/jpeg","image/png","image/webp","application/pdf","text/csv"]);
const STORAGE_PURPOSES = new Set(["profile_image","event_image","event_attachment","pass_background","pass_logo"]);
function storageFilename(value){
 const name=String(value||"").normalize("NFKC").split(/[\\/]/).pop().replace(/[^A-Za-z0-9._ -]/g,"_").replace(/\s+/g," ").trim().slice(0,120);
 return name && name!=="." && name!==".." ? name : "upload";
}

async function readBoundedBody(request,limit){
 const reader=request.body?.getReader();if(!reader)throw new Error("Upload body is required");
 const chunks=[];let total=0;
 try{
  while(true){
   const part=await reader.read();if(part.done)break;
   total+=part.value.byteLength;if(total>limit){await reader.cancel();throw new Error("Upload exceeds declared size");}
   chunks.push(part.value);
  }
 }finally{reader.releaseLock();}
 if(total!==limit)throw new Error("Upload size does not match declaration");
 const output=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){output.set(chunk,offset);offset+=chunk.byteLength;}
 return output;
}


const isGlobalAdmin=user=>!!user?.roles?.some(r=>["super_admin","admin"].includes(r.role)&&r.event_id==null);
async function requirePlatformAdmin(request,env){
 const u=await account(request,env);if(!isGlobalAdmin(u))return null;
 if(isSuperAdmin(u)&&(!await isPrimaryOwner(u,env)||!await primaryOwnerMfaEnabled(u,env)))return null;
 return u;
}
async function isPrimaryOwner(user,env){
 if(!isSuperAdmin(user))return false;
 try{
  const owner=await env.DB.prepare("SELECT account_id FROM eventhub_primary_owner WHERE singleton=1").first();
  if(owner?.account_id)return owner.account_id===user.id;
 }catch{}
 // Safe compatibility while the additive owner-protection migration is staged:
 // only the sole active global Super Admin can act as Primary Owner.
 const grants=await env.DB.prepare("SELECT account_id FROM eventhub_web_roles WHERE role='super_admin' AND event_id IS NULL AND active=1").all();
 const rows=grants.results||[];
 return rows.length===1&&rows[0].account_id===user.id;
}
async function primaryOwnerMfaEnabled(user,env){
 if(!user?.id)return false;
 try{
  const factor=await env.DB.prepare("SELECT enabled_at FROM account_totp WHERE account_id=?").bind(user.id).first();
  return !!factor?.enabled_at;
 }catch{return false;}
}
const VOLUNTEER_PERMISSION_KEYS=["attendance.view","qr.entry","qr.proof","qr.exit"];
async function hasVolunteerPermission(user,eventId,permission,env){
 if(!Number.isInteger(Number(eventId))||!VOLUNTEER_PERMISSION_KEYS.includes(permission))return false;
 if(hasRole(user,["super_admin"],Number(eventId))){
  return await isPrimaryOwner(user,env)&&await primaryOwnerMfaEnabled(user,env);
 }
 if(hasRole(user,["admin"],Number(eventId)))return true;
 if(!hasRole(user,["volunteer"],Number(eventId)))return false;
 const assignment=await env.DB.prepare("SELECT s.permissions_json,s.starts_at,s.expires_at FROM eventhub_web_staff s JOIN eventhub_web_roles r ON r.account_id=s.account_id AND r.event_id=s.event_id AND r.role='volunteer' AND r.active=1 WHERE s.account_id=? AND s.event_id=? AND s.role='volunteer' LIMIT 1").bind(user.id,Number(eventId)).first();
 if(!assignment)return false;
 const current=Date.now(),starts=assignment.starts_at?Date.parse(assignment.starts_at):NaN,expires=assignment.expires_at?Date.parse(assignment.expires_at):NaN;
 if(assignment.starts_at&&(!Number.isFinite(starts)||starts>current))return false;
 if(assignment.expires_at&&(!Number.isFinite(expires)||expires<=current))return false;
 let permissions;
 try{permissions=JSON.parse(assignment.permissions_json||"[]");}catch{return false;}
 return Array.isArray(permissions)&&permissions.includes(permission);
}
function normalizeVolunteerAssignment(input={}){
 const permissions=input.permissions===undefined?VOLUNTEER_PERMISSION_KEYS:input.permissions;
 if(!Array.isArray(permissions)||permissions.length>VOLUNTEER_PERMISSION_KEYS.length||permissions.some(p=>!VOLUNTEER_PERMISSION_KEYS.includes(p))||new Set(permissions).size!==permissions.length)return null;
 const startsRaw=String(input.startsAt||"").trim(),expiresRaw=String(input.expiresAt||"").trim();
 const current=Date.now(),startsMs=startsRaw?Date.parse(startsRaw):current,expiresMs=expiresRaw?Date.parse(expiresRaw):current+30*86400000;
 if(!Number.isFinite(startsMs)||!Number.isFinite(expiresMs)||startsMs<current-300000||expiresMs<=startsMs||expiresMs<=current||expiresMs-startsMs>366*86400000)return null;
 return {permissionsJson:JSON.stringify([...permissions].sort()),startsAt:new Date(startsMs).toISOString(),expiresAt:new Date(expiresMs).toISOString()};
}
async function canManageVolunteerEvent(user,eventId,env){
 if(await isPrimaryOwner(user,env))return {allowed:true,owner:true};
 return {allowed:hasRole(user,["admin"],Number(eventId)),owner:false};
}
function ownerStepUpRequired(user){
 const current=Math.floor(Date.now()/1000),verified=Number(user?.mfa_step_up_at||0);
 if(!Number.isFinite(verified)||verified<current-300||verified>current+30)
  return json({ok:false,code:"MFA_STEP_UP_REQUIRED",message:"Verify your authenticator code to continue with this sensitive action."},428);
 return null;
}
async function requireSuperAdmin(request,env){
 const u=await account(request,env);
 return await isPrimaryOwner(u,env)&&await primaryOwnerMfaEnabled(u,env)?u:null;
}

async function storageAccess(user,row){
 if(!user||!row)return false;
 if(row.purpose==="backup"&&!isSuperAdmin(user))return false;
 if(row.owner_account_id===user.id||isGlobalAdmin(user))return true;
 return row.event_id!=null&&hasRole(user,["admin","super_admin"],Number(row.event_id));
}
async function storageObject(env,objectId){
 return env.DB.prepare("SELECT id,object_key,owner_account_id,event_id,purpose,original_filename,content_type,size_bytes,visibility,status,created_at,updated_at FROM eventhub_web_storage_objects WHERE id=?").bind(objectId).first();
}

async function runScheduledBackup(env,scheduledTime){
 const scheduledDate=new Date(Number(scheduledTime)||Date.now());
 const date=scheduledDate.toISOString().slice(0,10),stamp=scheduledDate.toISOString(),jobId="daily-"+date;
 const superAdmin=await env.DB.prepare("SELECT account_id FROM eventhub_web_roles WHERE role='super_admin' AND event_id IS NULL AND active=1 ORDER BY created_at LIMIT 1").first();
 if(!superAdmin?.account_id)throw new Error("No active platform Super Admin is available for the scheduled backup audit actor.");
 const inserted=await env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_backup_jobs(id,requested_by,status,created_at) VALUES(?,?,'running',?)").bind(jobId,superAdmin.account_id,stamp).run();
 let claimed=Number(inserted?.meta?.changes||0)===1;
 if(!claimed){
  const existing=await env.DB.prepare("SELECT status,created_at FROM eventhub_web_backup_jobs WHERE id=?").bind(jobId).first();
  if(existing?.status==="completed")return {status:"already_completed",jobId};
  const cutoff=new Date(scheduledDate.getTime()-25*60*1000).toISOString();
  const retry=await env.DB.prepare("UPDATE eventhub_web_backup_jobs SET status='running',created_at=?,completed_at=NULL,error_message=NULL WHERE id=? AND (status IN ('failed','requested') OR (status='running' AND created_at<?)) RETURNING id").bind(stamp,jobId,cutoff).first();
  claimed=!!retry?.id;
 }
 if(!claimed)return {status:"already_running",jobId};
 let uploadedKey=null,objectRecorded=false;
 try{
  if(!env.BACKUP_ENCRYPTION_KEY)throw new Error("Encrypted backup key is not configured.");
  const definitions=await env.DB.prepare("SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all();
  const tables=[];let totalRows=0;
  for(const definition of definitions.results||[]){
   const tableName=String(definition.name||"");
   if(!/^[A-Za-z0-9_]+$/.test(tableName))continue;
   const columns=await env.DB.prepare("SELECT name,type FROM pragma_table_info(?)").bind(tableName).all();
   const blobColumns=(columns.results||[]).filter(column=>/BLOB/i.test(column.type||"")).map(column=>column.name);
   const result=await env.DB.prepare('SELECT * FROM "'+tableName+'"').all();
   const rows=(result.results||[]).map(record=>{
    const copy={...record};
    for(const column of blobColumns)if(copy[column]!=null)copy[column]={$eventhubBlob:backupBlobToBase64(copy[column])};
    return copy;
   });
   totalRows+=rows.length;
   tables.push({name:tableName,createSql:definition.sql||null,blobColumns,rows});
  }
  const schema=await env.DB.prepare("SELECT type,name,sql FROM sqlite_master WHERE type IN ('index','view','trigger') AND sql IS NOT NULL ORDER BY CASE type WHEN 'view' THEN 1 WHEN 'index' THEN 2 ELSE 3 END,name").all();
  const archive={format:"eventhub-d1-backup",version:1,createdAt:stamp,tableCount:tables.length,rowCount:totalRows,tables,schemaObjects:schema.results||[]};
  const plaintext=JSON.stringify(archive);
  if(encoder.encode(plaintext).byteLength>15*1024*1024)throw new Error("Database backup exceeds the safe 15 MB Worker export limit.");
  const envelope=await encryptBackup(env,plaintext),payload=JSON.stringify(envelope),bytes=encoder.encode(payload),backupId=id();
  const key=safeObjectKey("backups/"+date+"/"+backupId+".ehb"),contentType="application/vnd.eventhub.backup+json";
  const putUrl=await createB2PresignedUrl(env,{method:"PUT",key,contentType,expiresIn:300});
  const put=await fetch(putUrl,{method:"PUT",headers:{"Content-Type":contentType},body:bytes});
  if(!put.ok)throw new Error("Backblaze rejected the scheduled encrypted backup.");
  uploadedKey=key;
  const headUrl=await createB2PresignedUrl(env,{method:"HEAD",key,expiresIn:120}),head=await fetch(headUrl,{method:"HEAD"});
  if(!head.ok||Number(head.headers.get("Content-Length"))!==bytes.byteLength)throw new Error("Scheduled encrypted backup failed B2 size verification.");
  const getUrl=await createB2PresignedUrl(env,{method:"GET",key,expiresIn:120}),download=await fetch(getUrl);
  if(!download.ok)throw new Error("Scheduled encrypted backup could not be downloaded for integrity verification.");
  const downloadedPayload=await download.text();
  if(downloadedPayload!==payload)throw new Error("Scheduled encrypted backup download did not match the uploaded bytes.");
  const verifiedPlaintext=await decryptBackup(env,JSON.parse(downloadedPayload));
  if(verifiedPlaintext!==plaintext)throw new Error("Scheduled encrypted backup failed AES-GCM round-trip verification.");
  const verifiedArchive=JSON.parse(verifiedPlaintext);
  const verifiedRows=verifiedArchive.tables?.reduce((sum,table)=>sum+(Array.isArray(table.rows)?table.rows.length:0),0);
  if(verifiedArchive.format!=="eventhub-d1-backup"||verifiedArchive.version!==1||verifiedArchive.tables?.length!==tables.length||verifiedRows!==totalRows)throw new Error("Scheduled encrypted backup manifest verification failed.");
  const checksum=await digest(downloadedPayload),completed=now();
  await env.DB.prepare("INSERT INTO eventhub_web_storage_objects(id,object_key,owner_account_id,event_id,purpose,original_filename,content_type,size_bytes,checksum_sha256,visibility,status,created_at,updated_at) VALUES(?,?,?,NULL,'backup',?,?,?,?,'private','active',?,?)").bind(backupId,key,superAdmin.account_id,"eventhub-backup-"+date+".ehb",contentType,bytes.byteLength,checksum,completed,completed).run();
  objectRecorded=true;
  await env.DB.prepare("UPDATE eventhub_web_backup_jobs SET status='completed',object_key=?,checksum_sha256=?,size_bytes=?,completed_at=?,error_message=NULL WHERE id=? AND status='running'").bind(key,checksum,bytes.byteLength,completed,jobId).run();
  await audit(env,superAdmin.account_id,"scheduled_encrypted_database_backup_created","storage_object",backupId,{jobId,tableCount:tables.length,rowCount:totalRows,sizeBytes:bytes.byteLength,keyVersion:envelope.keyVersion});
  return {status:"completed",jobId,backupId,tableCount:tables.length,rowCount:totalRows,sizeBytes:bytes.byteLength};
 }catch(error){
  if(uploadedKey&&!objectRecorded){
   try{const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:uploadedKey,expiresIn:120});await fetch(deleteUrl,{method:"DELETE"});}catch{}
  }
  const message=String(error?.message||"Scheduled backup failed").slice(0,500);
  await env.DB.prepare("UPDATE eventhub_web_backup_jobs SET status='failed',completed_at=?,error_message=? WHERE id=? AND status='running'").bind(now(),message,jobId).run().catch(()=>{});
  console.error("EventHub scheduled encrypted backup failed:",message);
  throw error;
 }
}


function supportPriorityHours(priority,settings){
 const fallback={normal:24,important:8,urgent:1},key=priority+"_sla_hours";
 const value=Number(settings?.[key]??fallback[priority]??24);
 return Number.isInteger(value)&&value>=1&&value<=720?value:(fallback[priority]||24);
}
async function supportSettings(env){
 return env.DB.prepare("SELECT normal_sla_hours,important_sla_hours,urgent_sla_hours,support_timezone,business_hours_json,closures_json FROM eventhub_support_settings WHERE id='default'").first();
}
const SUPPORT_DEFAULT_HOURS={1:{open:"09:00",close:"18:00"},2:{open:"09:00",close:"18:00"},3:{open:"09:00",close:"18:00"},4:{open:"09:00",close:"18:00"},5:{open:"09:00",close:"18:00"},6:null,7:null};
function supportCalendar(settings){
 let hours=settings?.business_hours_json,closures=settings?.closures_json;
 try{hours=typeof hours==="string"?JSON.parse(hours):hours;}catch{hours=null;}
 try{closures=typeof closures==="string"?JSON.parse(closures):closures;}catch{closures=[];}
 if(!hours||typeof hours!=="object"||Array.isArray(hours))hours=SUPPORT_DEFAULT_HOURS;
 if(!Array.isArray(closures))closures=[];
 return {timezone:String(settings?.support_timezone||"Europe/Moscow"),hours,closures:new Set(closures.filter(x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)))};
}
function supportZonedParts(timestamp,timeZone){
 const raw=new Intl.DateTimeFormat("en-US",{timeZone,year:"numeric",month:"2-digit",day:"2-digit",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(timestamp));
 const out={};for(const part of raw)if(part.type!=="literal")out[part.type]=part.value;
 const weekdayMap={Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6,Sun:7};
 return {year:Number(out.year),month:Number(out.month),day:Number(out.day),hour:Number(out.hour),minute:Number(out.minute),weekday:weekdayMap[out.weekday]||1};
}
function supportLocalDateTimeToUtc(year,month,day,hour,minute,timeZone){
 const target=Date.UTC(year,month-1,day,hour,minute);let guess=target;
 for(let i=0;i<5;i++){
  const p=supportZonedParts(guess,timeZone),represented=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute),delta=target-represented;
  if(delta===0)return guess;
  guess+=delta;
 }
 return guess;
}
function supportAddLocalDays(parts,days){
 const d=new Date(Date.UTC(parts.year,parts.month-1,parts.day+days));
 return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate()};
}
function supportDateKey(parts){
 return String(parts.year).padStart(4,"0")+"-"+String(parts.month).padStart(2,"0")+"-"+String(parts.day).padStart(2,"0");
}
function supportBusinessWindow(parts,calendar){
 if(calendar.closures.has(supportDateKey(parts)))return null;
 const slot=calendar.hours[String(parts.weekday)];
 if(!slot||typeof slot!=="object")return null;
 const openMatch=String(slot.open||"").match(/^([01]\d|2[0-3]):([0-5]\d)$/),closeMatch=String(slot.close||"").match(/^([01]\d|2[0-3]):([0-5]\d)$/);
 if(!openMatch||!closeMatch)return null;
 const open=Number(openMatch[1])*60+Number(openMatch[2]),close=Number(closeMatch[1])*60+Number(closeMatch[2]);
 if(close<=open)return null;
 return {start:supportLocalDateTimeToUtc(parts.year,parts.month,parts.day,Math.floor(open/60),open%60,calendar.timezone),end:supportLocalDateTimeToUtc(parts.year,parts.month,parts.day,Math.floor(close/60),close%60,calendar.timezone)};
}
function supportBusinessDeadline(startMs,hours,settings){
 const duration=Number(hours)*3600000;
 if(!Number.isFinite(startMs)||!Number.isFinite(duration)||duration<0)throw new Error("Invalid support response deadline.");
 if(duration===0)return new Date(startMs).toISOString();
 const calendar=supportCalendar(settings);let remaining=duration,cursor=startMs;
 for(let day=0;day<1100&&remaining>0;day++){
  const parts=supportZonedParts(cursor,calendar.timezone),window=supportBusinessWindow(parts,calendar);
  if(window){
   const segmentStart=Math.max(cursor,window.start),available=Math.max(0,window.end-segmentStart);
   if(available>=remaining)return new Date(segmentStart+remaining).toISOString();
   remaining-=available;
  }
  const next=supportAddLocalDays(parts,1);
  cursor=supportLocalDateTimeToUtc(next.year,next.month,next.day,0,0,calendar.timezone);
 }
 throw new Error("Support business calendar has no available time within the scheduling horizon.");
}
function supportBusinessMillisecondsBetween(startMs,endMs,settings){
 if(!Number.isFinite(startMs)||!Number.isFinite(endMs)||endMs<=startMs)return 0;
 const calendar=supportCalendar(settings);let total=0,cursor=startMs;
 for(let day=0;day<1100&&cursor<endMs;day++){
  const parts=supportZonedParts(cursor,calendar.timezone),window=supportBusinessWindow(parts,calendar);
  if(window){const start=Math.max(cursor,window.start),end=Math.min(endMs,window.end);if(end>start)total+=end-start;}
  const next=supportAddLocalDays(parts,1);
  cursor=supportLocalDateTimeToUtc(next.year,next.month,next.day,0,0,calendar.timezone);
 }
 return total;
}
async function supportInbox(env,accountId,type,title,body,targetUrl,dedupeKey){
 await env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_inbox(id,account_id,event_id,notification_type,title,body,target_url,dedupe_key,created_at) VALUES(?,?,NULL,?,?,?,?,?,?)")
  .bind(id(),accountId,type,title,body,targetUrl,dedupeKey,now()).run();
}
async function supportAdminAccounts(env,superOnly=false){
 const sql="SELECT DISTINCT a.id,a.email,a.full_name FROM eventhub_web_roles r JOIN accounts a ON a.id=r.account_id WHERE r.role "+(superOnly?"='super_admin'":"IN ('admin','super_admin')")+" AND r.event_id IS NULL AND r.active=1 AND a.status='active' ORDER BY a.email";
 const rows=await env.DB.prepare(sql).all();return rows.results||[];
}
async function supportNotifyAdmins(env,thread,type,title,body,dedupeKey,superOnly=false){
 let targets=await supportAdminAccounts(env,superOnly);
 if(!superOnly&&thread.assigned_to){const assigned=targets.find(a=>a.id===thread.assigned_to);targets=assigned?[assigned]:targets;}
 for(const target of targets)await supportInbox(env,target.id,type,title,body,"/admin/support/"+thread.id,dedupeKey+":"+target.id);
}

async function queueSupportEmail(env,{threadId,messageId=null,recipientAccountId,notificationType,audience,message="",dedupeKey}){
 const account=await env.DB.prepare("SELECT a.id,a.email,a.full_name,a.preferred_language,a.status,p.email_enabled FROM accounts a LEFT JOIN eventhub_web_notification_preferences p ON p.account_id=a.id WHERE a.id=?").bind(recipientAccountId).first();
 if(!account||account.status!=="active"||!account.email||account.email_enabled===0)return false;
 const thread=await env.DB.prepare("SELECT reference_code,subject,category,priority,status FROM eventhub_support_threads WHERE id=?").bind(threadId).first();
 if(!thread)return false;
 const payload={
  type:"support_notification",
  notification_type:notificationType,
  audience:audience==="admin"?"admin":"guest",
  thread_id:threadId,
  reference_code:thread.reference_code,
  thread_subject:thread.subject,
  category:thread.category,
  priority:thread.priority,
  status:thread.status,
  message:String(message||"").slice(0,5000),
  language:String(account.preferred_language||"en").toLowerCase().startsWith("ru")?"ru":"en",
  name:account.full_name||account.email
 };
 const stamp=now();
 await env.DB.prepare("INSERT OR IGNORE INTO eventhub_support_email_deliveries(id,thread_id,message_id,recipient_account_id,notification_type,dedupe_key,payload_json,status,attempts,next_attempt_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'pending',0,?,?,?)")
  .bind(id(),threadId,messageId,recipientAccountId,notificationType,dedupeKey,JSON.stringify(payload),stamp,stamp,stamp).run();
 return true;
}
async function processSupportEmailOutbox(env,limit=20){
 if(!env.AUTH||!env.EVENTHUB_INTERNAL_SECRET)return {attempted:0,sent:0,failed:0};
 const stamp=now(),stale=new Date(Date.now()-10*60*1000).toISOString();
 const rows=await env.DB.prepare("SELECT d.id,d.thread_id,d.recipient_account_id,d.payload_json,d.attempts,a.email,a.full_name,a.preferred_language FROM eventhub_support_email_deliveries d JOIN accounts a ON a.id=d.recipient_account_id WHERE d.attempts<5 AND ((d.status IN ('pending','failed') AND d.next_attempt_at<=?) OR (d.status='sending' AND d.updated_at<=?)) ORDER BY d.created_at LIMIT ?").bind(stamp,stale,Math.min(100,Math.max(1,Number(limit)||20))).all();
 let attempted=0,sent=0,failed=0;
 for(const row of rows.results||[]){
  const claim=await env.DB.prepare("UPDATE eventhub_support_email_deliveries SET status='sending',attempts=attempts+1,updated_at=? WHERE id=? AND attempts<5 AND ((status IN ('pending','failed') AND next_attempt_at<=?) OR (status='sending' AND updated_at<=?)) RETURNING attempts").bind(now(),row.id,stamp,stale).first();
  if(!claim)continue;
  attempted++;
  try{
   const payload=parseJson(row.payload_json,{});
   payload.to=row.email;
   payload.name=row.full_name||row.email;
   payload.language=String(row.preferred_language||payload.language||"en").toLowerCase().startsWith("ru")?"ru":"en";
   const body=JSON.stringify(payload);
   const key=await crypto.subtle.importKey("raw",encoder.encode(env.EVENTHUB_INTERNAL_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
   const signature=b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(body))));
   const response=await env.AUTH.fetch(new Request("https://eventhub-vk.internal/auth/internal/notify",{method:"POST",headers:{"Content-Type":"application/json","X-EventHub-Signature":signature},body}));
   const result=await response.json().catch(()=>({}));
   if(!response.ok||result.ok!==true)throw new Error(result.message||"Maileroo did not accept the Support message.");
   await env.DB.prepare("UPDATE eventhub_support_email_deliveries SET status='sent',sent_at=?,last_error=NULL,updated_at=? WHERE id=? AND status='sending'").bind(now(),now(),row.id).run();
   sent++;
  }catch(error){
   const attempts=Number(claim.attempts||1),delay=Math.min(6*60*60*1000,5*60*1000*(2**Math.max(0,attempts-1))),retryAt=new Date(Date.now()+delay).toISOString();
   await env.DB.prepare("UPDATE eventhub_support_email_deliveries SET status='failed',last_error=?,next_attempt_at=?,updated_at=? WHERE id=? AND status='sending'").bind(String(error?.message||"Support email delivery failed").slice(0,300),retryAt,now(),row.id).run();
   console.error("EventHub Support email delivery failed:",error?.message||"unknown");
   failed++;
  }
 }
 return {attempted,sent,failed};
}


const SUPPORT_ATTACHMENT_MAX_BYTES=10*1024*1024;
const SUPPORT_ATTACHMENT_MAX_COUNT=20;
const SUPPORT_ATTACHMENT_TYPES={
 "application/pdf":{extension:"pdf"},
 "image/jpeg":{extension:"jpg"},
 "image/png":{extension:"png"},
 "image/webp":{extension:"webp"},
 "text/plain":{extension:"txt"}
};
function supportAttachmentFilename(value,extension){
 let name=String(value||"attachment").normalize("NFKC").replace(/[\/\\\u0000-\u001f\u007f<>:"|?*]/g,"_").replace(/\s+/g," ").trim().slice(0,140);
 name=name.replace(/\.[^.]*$/,"").replace(/[. ]+$/g,"");
 if(!name||name==="."||name==="..")name="support-attachment";
 return name+"."+extension;
}
function supportAttachmentBytesMatch(mime,bytes){
 const b=bytes;
 if(mime==="application/pdf")return b.length>=5&&b[0]===0x25&&b[1]===0x50&&b[2]===0x44&&b[3]===0x46&&b[4]===0x2d;
 if(mime==="image/jpeg")return b.length>=3&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff;
 if(mime==="image/png")return b.length>=8&&b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47&&b[4]===0x0d&&b[5]===0x0a&&b[6]===0x1a&&b[7]===0x0a;
 if(mime==="image/webp")return b.length>=12&&String.fromCharCode(...b.slice(0,4))==="RIFF"&&String.fromCharCode(...b.slice(8,12))==="WEBP";
 if(mime==="text/plain"){
  if(b.includes(0))return false;
  try{
   const sample=new TextDecoder("utf-8",{fatal:true}).decode(b);
   return !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(sample);
  }catch{return false;}
 }
 return false;
}
async function uploadSupportAttachment(request,env,thread,actor,internalOnly=false){
 const declared=Number(request.headers.get("Content-Length")||0);
 if(declared>SUPPORT_ATTACHMENT_MAX_BYTES+128*1024)return fail("Attachments are limited to 10 MB.",413);
 let form;
 try{form=await request.formData();}catch{return fail("Choose a supported file to upload.");}
 const file=form.get("file");
 if(!file||typeof file.arrayBuffer!=="function"||!Number.isInteger(Number(file.size)))return fail("Choose a file to upload.");
 const size=Number(file.size);
 if(size<1||size>SUPPORT_ATTACHMENT_MAX_BYTES)return fail("Attachments must be between 1 byte and 10 MB.",413);
 const mime=String(file.type||"").toLowerCase(),definition=SUPPORT_ATTACHMENT_TYPES[mime];
 if(!definition)return fail("Allowed files: PDF, JPEG, PNG, WebP or plain text.");
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(bytes.byteLength!==size||!supportAttachmentBytesMatch(mime,bytes))return fail("The file content does not match an allowed file type.",415);
 const total=await env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_support_attachments WHERE thread_id=?").bind(thread.id).first();
 if(Number(total?.n||0)>=SUPPORT_ATTACHMENT_MAX_COUNT)return fail("This request has reached the 20-attachment limit.",409);
 const attachmentId=id(),fileName=supportAttachmentFilename(file.name,definition.extension);
 const objectKey=safeObjectKey("support/"+thread.id+"/"+attachmentId+"."+definition.extension);
 const uploadUrl=await createB2PresignedUrl(env,{method:"PUT",key:objectKey,expiresIn:300,contentType:mime});
 const uploaded=await fetch(uploadUrl,{method:"PUT",headers:{"Content-Type":mime},body:bytes});
 if(!uploaded.ok)throw new Error("Private attachment storage did not accept the upload.");
 const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",bytes));
 const sha256=[...hash].map(x=>x.toString(16).padStart(2,"0")).join("");
 const stamp=now();
 try{
  const saved=await env.DB.prepare("INSERT INTO eventhub_support_attachments(id,thread_id,message_id,uploaded_by_account_id,file_name,mime_type,size_bytes,sha256,object_key,internal_only,scan_status,created_at) SELECT ?,?,NULL,?,?,?,?,?,?,?,'not_scanned',? WHERE (SELECT COUNT(*) FROM eventhub_support_attachments WHERE thread_id=?)<? RETURNING id")
   .bind(attachmentId,thread.id,actor.id,fileName,mime,size,sha256,objectKey,internalOnly?1:0,stamp,thread.id,SUPPORT_ATTACHMENT_MAX_COUNT).first();
  if(!saved){
   try{const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:objectKey,expiresIn:60});await fetch(deleteUrl,{method:"DELETE"});}catch{}
   return fail("This request has reached the 20-attachment limit.",409);
  }
 }catch(error){
  try{const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:objectKey,expiresIn:60});await fetch(deleteUrl,{method:"DELETE"});}catch{}
  throw error;
 }
 await env.DB.prepare("UPDATE eventhub_support_threads SET updated_at=? WHERE id=?").bind(stamp,thread.id).run();
 await audit(env,actor.id,"support_attachment_uploaded","support_attachment",attachmentId,{threadId:thread.id,mimeType:mime,sizeBytes:size,internalOnly,scanStatus:"not_scanned"});
 return json({ok:true,attachment:{id:attachmentId,file_name:fileName,mime_type:mime,size_bytes:size,internal_only:!!internalOnly,scan_status:"not_scanned",created_at:stamp}},201);
}
async function downloadSupportAttachment(request,env,attachment,internalAccess){
 if(!attachment||(Number(attachment.internal_only)===1&&!internalAccess))return fail("Attachment not found.",404);
 const url=await createB2PresignedUrl(env,{method:"GET",key:attachment.object_key,expiresIn:60});
 const stored=await fetch(url);
 if(!stored.ok)return fail("The private attachment is temporarily unavailable.",502);
 const asciiName=String(attachment.file_name||"attachment").replace(/[^A-Za-z0-9._-]/g,"_").replace(/[.]{2,}/g,"_").slice(0,150)||"attachment";
 const disposition="attachment; filename=\""+asciiName+"\"; filename*=UTF-8''"+encodeURIComponent(String(attachment.file_name||"attachment"));
 const headers=cors(request,{
  "Content-Type":"application/octet-stream",
  "Content-Disposition":disposition,
  "Cache-Control":"private, no-store",
  "X-Content-Type-Options":"nosniff",
  "Content-Length":String(attachment.size_bytes)
 });
 return new Response(stored.body,{status:200,headers});
}

async function processSupportSlaAlerts(env){
 const stamp=now();
 const approaching=await env.DB.prepare("SELECT id,reference_code,subject,priority,status,assigned_to,sla_due_at FROM eventhub_support_threads WHERE status NOT IN ('resolved','closed','waiting_guest') AND sla_paused_at IS NULL AND ((priority='urgent' AND sla_due_at>? AND sla_due_at<=?) OR (priority='important' AND sla_due_at>? AND sla_due_at<=?)) ORDER BY sla_due_at LIMIT 100").bind(stamp,new Date(Date.now()+30*60000).toISOString(),stamp,new Date(Date.now()+2*3600000).toISOString()).all();
 for(const thread of approaching.results||[]){
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO eventhub_support_prealerts(id,thread_id,alert_type,due_at,created_at) VALUES(?,?,'due_soon',?,?)").bind(id(),thread.id,thread.sla_due_at,stamp).run();
  if(Number(inserted?.meta?.changes||0)!==1)continue;
  await supportNotifyAdmins(env,thread,"support_sla_due_soon",thread.priority==="urgent"?"Urgent support response due within 30 minutes":"Important support response due within 2 hours",thread.reference_code+" · "+thread.subject+" · response due "+thread.sla_due_at,"support-prealert:"+thread.id+":"+thread.sla_due_at,thread.priority==="urgent");
 }
 const overdue=await env.DB.prepare("SELECT id,reference_code,subject,priority,status,assigned_to,sla_due_at FROM eventhub_support_threads WHERE status NOT IN ('resolved','closed','waiting_guest') AND sla_paused_at IS NULL AND sla_due_at<=? ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END,sla_due_at LIMIT 100").bind(stamp).all();
 for(const thread of overdue.results||[]){
  const type=thread.priority==="urgent"?"urgent_escalation":"sla_overdue",since=thread.sla_due_at||thread.created_at||"";
  // One overdue alert per thread and SLA deadline, not one every hour.
  const seen=await env.DB.prepare("SELECT 1 AS seen FROM eventhub_support_alerts WHERE thread_id=? AND alert_type=? AND created_at>=? LIMIT 1").bind(thread.id,type,since).first();
  if(seen)continue;
  const windowKey=type+":since:"+since;
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO eventhub_support_alerts(id,thread_id,alert_type,window_key,created_at) VALUES(?,?,?,?,?)").bind(id(),thread.id,type,windowKey,stamp).run();
  if(Number(inserted?.meta?.changes||0)!==1)continue;
  const superOnly=thread.priority==="urgent"||thread.priority==="important";
  const title=thread.priority==="urgent"?"Urgent support request overdue":thread.priority==="important"?"Important support request missed its SLA":"Support response SLA overdue";
  await supportNotifyAdmins(env,thread,"support_sla_alert",title,thread.reference_code+" · "+thread.subject+" · "+thread.priority+" priority","support-sla:"+thread.id+":"+windowKey,superOnly);
 }
 const cutoff=new Date(Date.now()-15*60*1000).toISOString();
 const unassigned=await env.DB.prepare("SELECT id,reference_code,subject,priority,status,assigned_to,sla_due_at,updated_at,created_at FROM eventhub_support_threads WHERE assigned_to IS NULL AND status NOT IN ('resolved','closed') AND created_at<=? ORDER BY created_at LIMIT 100").bind(cutoff).all();
 for(const thread of unassigned.results||[]){
  const since=thread.updated_at||thread.created_at||"";
  // One unassigned alert per thread until the thread changes (for example, a new message or assignment).
  const seen=await env.DB.prepare("SELECT 1 AS seen FROM eventhub_support_alerts WHERE thread_id=? AND alert_type='unassigned' AND created_at>=? LIMIT 1").bind(thread.id,since).first();
  if(seen)continue;
  const windowKey="unassigned:since:"+since;
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO eventhub_support_alerts(id,thread_id,alert_type,window_key,created_at) VALUES(?,?,?,?,?)").bind(id(),thread.id,"unassigned",windowKey,stamp).run();
  if(Number(inserted?.meta?.changes||0)!==1)continue;
  await supportNotifyAdmins(env,thread,"support_unassigned_alert","Support request is unassigned",thread.reference_code+" · "+thread.subject,"support-unassigned:"+thread.id+":"+windowKey,true);
 }
}

async function recordSecurityEvent(env,{actor=null,subject=null,category,severity="info",source="eventhub",details={}}){
 await env.DB.prepare("INSERT INTO eventhub_security_events(id,actor_account_id,subject_account_id,category,severity,source,details_json,created_at) VALUES(?,?,?,?,?,?,?,?)")
  .bind(id(),actor,subject,category,severity,source,JSON.stringify(details),now()).run();
}


async function monitorSecurityAndOperations(env,scheduledTime){
 const schema=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('account_auth_attempts','eventhub_security_events','eventhub_ops_alerts','eventhub_ops_runs','eventhub_web_backup_jobs')").all();
 const available=new Set((schema.results||[]).map(row=>row.name));
 if(["account_auth_attempts","eventhub_security_events","eventhub_ops_alerts","eventhub_ops_runs","eventhub_web_backup_jobs"].some(name=>!available.has(name)))return {status:"governance_schema_not_ready"};
 const currentSeconds=Math.floor(Number(scheduledTime||Date.now())/1000),windowStart=currentSeconds-900;
 const cutoff=new Date(Number(scheduledTime||Date.now())-60*60*1000).toISOString();
 const created=now(),signals=[];
 const authSignals=[
  {action:"login",threshold:20,severity:"high",alertSeverity:"error",label:"Login failures"},
  {action:"recovery",threshold:8,severity:"medium",alertSeverity:"warning",label:"Account recovery failures"},
  {action:"register",threshold:30,severity:"medium",alertSeverity:"warning",label:"Registration abuse signals"}
 ];
 for(const signal of authSignals){
  const row=await env.DB.prepare("SELECT COUNT(*) AS n FROM account_auth_attempts WHERE action=? AND success=0 AND created_at>=? AND created_at<=?").bind(signal.action,windowStart,currentSeconds).first();
  const failures=Math.floor(Number(row?.n||0)/2);
  const source="auth-anomaly:"+signal.action;
  if(failures>=signal.threshold){
   const existing=await env.DB.prepare("SELECT id FROM eventhub_ops_alerts WHERE source=? AND status IN ('open','acknowledged') LIMIT 1").bind(source).first();
   if(!existing)await env.DB.prepare("INSERT INTO eventhub_ops_alerts(id,source,severity,status,title,message,details_json,created_at,updated_at) VALUES(?,?,?,'open',?,?,?, ?,?)")
    .bind(id(),source,signal.alertSeverity,signal.label+" exceeded the 15-minute safety threshold",failures+" estimated failed attempts in the last 15 minutes.",JSON.stringify({windowMinutes:15,estimatedFailures:failures,threshold:signal.threshold}),created,created).run();
   const recent=await env.DB.prepare("SELECT id FROM eventhub_security_events WHERE category=? AND created_at>=? LIMIT 1").bind("auth_failure_burst_"+signal.action,cutoff).first();
   if(!recent)await recordSecurityEvent(env,{category:"auth_failure_burst_"+signal.action,severity:signal.severity,source:"auth-anomaly-monitor",details:{windowMinutes:15,estimatedFailures:failures,threshold:signal.threshold}});
   signals.push({category:signal.action,estimatedFailures:failures,status:"alert"});
  }else{
   await env.DB.prepare("UPDATE eventhub_ops_alerts SET status='resolved',updated_at=?,resolved_at=? WHERE source=? AND status='open'").bind(created,created,source).run();
   signals.push({category:signal.action,estimatedFailures:failures,status:"normal"});
  }
 }
 const latest=await env.DB.prepare("SELECT id,status,completed_at FROM eventhub_web_backup_jobs ORDER BY created_at DESC LIMIT 1").first();
 const lastBackupAt=latest?.status==="completed"&&latest.completed_at?Date.parse(latest.completed_at):NaN;
 const backupStale=!Number.isFinite(lastBackupAt)||Number(scheduledTime||Date.now())-lastBackupAt>36*60*60*1000;
 if(backupStale){
  const source="backup-freshness-monitor";
  const existing=await env.DB.prepare("SELECT id FROM eventhub_ops_alerts WHERE source=? AND status IN ('open','acknowledged') LIMIT 1").bind(source).first();
  if(!existing)await env.DB.prepare("INSERT INTO eventhub_ops_alerts(id,source,severity,status,title,message,details_json,created_at,updated_at) VALUES(?,?,'error','open',?,?,?, ?,?)")
   .bind(id(),source,"Encrypted backup is overdue","No completed encrypted production backup is recorded within the 36-hour freshness window.",JSON.stringify({maximumAgeHours:36,lastBackupStatus:latest?.status||"missing"}),created,created).run();
  const recent=await env.DB.prepare("SELECT id FROM eventhub_security_events WHERE category='backup_freshness_overdue' AND created_at>=? LIMIT 1").bind(cutoff).first();
  if(!recent)await recordSecurityEvent(env,{category:"backup_freshness_overdue",severity:"high",source:"backup-freshness-monitor",details:{maximumAgeHours:36,lastBackupStatus:latest?.status||"missing"}});
  signals.push({category:"backup_freshness",status:"overdue"});
 }else{
  await env.DB.prepare("UPDATE eventhub_ops_alerts SET status='resolved',updated_at=?,resolved_at=? WHERE source='backup-freshness-monitor' AND status='open'").bind(created,created).run();
  signals.push({category:"backup_freshness",status:"normal",lastCompletedAt:latest.completed_at});
 }
 return {status:"completed",checkedAt:created,signals};
}

async function restoreBackupToIsolatedDatabase(env,row){
 if(!env.DB_RESTORE_TEST)throw new Error("Isolated restore-test database is not configured.");
 if(!env.BACKUP_ENCRYPTION_KEY)throw new Error("Encrypted backup key is not configured.");
 let restoreStage="download";
 try{
   const getUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:120}),stored=await fetch(getUrl);
   if(!stored.ok)throw new Error("Backup archive is unavailable.");
   const payload=await stored.text();if(payload.length>22*1024*1024)throw new Error("Backup archive exceeds the restore-test limit.");
   if(row.size_bytes!=null&&encoder.encode(payload).byteLength!==Number(row.size_bytes))throw new Error("Backup archive size does not match the storage record.");
   if(row.checksum_sha256&&await digest(payload)!==row.checksum_sha256)throw new Error("Backup archive checksum does not match the storage record.");
   const envelope=JSON.parse(payload),plaintext=await decryptBackup(env,envelope),archive=JSON.parse(plaintext);
   if(archive.format!=="eventhub-d1-backup"||archive.version!==1||!Array.isArray(archive.tables))throw new Error("Backup archive format is invalid.");
   const db=env.DB_RESTORE_TEST;
   restoreStage="clear isolated rehearsal database";
   await db.prepare("PRAGMA foreign_keys=OFF").run();
   // Rehearsals are repeatable: clear only user-owned objects in the isolated
   // DB_RESTORE_TEST binding before applying this archive. Never touch env.DB.
   const existingObjects=await db.prepare("SELECT type,name FROM sqlite_master WHERE type IN ('view','trigger','table') AND name NOT LIKE 'sqlite_%' AND name<>'_cf_KV' ORDER BY CASE type WHEN 'view' THEN 0 WHEN 'trigger' THEN 1 ELSE 2 END,name").all();
   const existingViews=(existingObjects.results||[]).filter(object=>object.type==="view");
   const existingTriggers=(existingObjects.results||[]).filter(object=>object.type==="trigger");
   const existingTables=(existingObjects.results||[]).filter(object=>object.type==="table"&&/^[A-Za-z0-9_]+$/.test(String(object.name||""))&&!String(object.name).startsWith("sqlite_")&&object.name!=="_cf_KV");
   for(const object of [...existingViews,...existingTriggers]){
    const kind=object.type.toUpperCase(),name=String(object.name);
    await db.prepare("DROP "+kind+" IF EXISTS \""+name+"\"").run();
   }
   // D1 enforces foreign keys during DROP TABLE. Drop referencing (child)
   // tables before their parents, otherwise dropping accounts first can fail
   // with SQLITE_ERROR: no such table: main.accounts.
   const existingTableNames=new Set(existingTables.map(object=>String(object.name)));
   const childrenByParent=new Map();
   for(const object of existingTables){
    const child=String(object.name);
    const refs=await db.prepare("SELECT \"table\" AS parent FROM pragma_foreign_key_list(?)").bind(child).all();
    for(const relation of refs.results||[]){
     const parent=String(relation.parent||"");
     if(!existingTableNames.has(parent))continue;
     if(!childrenByParent.has(parent))childrenByParent.set(parent,[]);
     childrenByParent.get(parent).push(child);
    }
   }
   const dropOrder=[],dropVisiting=new Set(),dropVisited=new Set();
   const visitDrop=table=>{
    if(dropVisited.has(table))return;
    if(dropVisiting.has(table))return;
    dropVisiting.add(table);
    for(const child of childrenByParent.get(table)||[])visitDrop(child);
    dropVisiting.delete(table);dropVisited.add(table);dropOrder.push(table);
   };
   for(const table of existingTableNames)visitDrop(table);
   for(const name of dropOrder)await db.prepare("DROP TABLE IF EXISTS \""+name+"\"").run();
   restoreStage="create table schema";
   for(const table of archive.tables){
    if(!/^[A-Za-z0-9_]+$/.test(table.name)||typeof table.createSql!=="string"||!table.createSql.startsWith("CREATE TABLE"))throw new Error("Backup contains an invalid table definition");
    await db.prepare(table.createSql).run();
   }
   const restoreOrder=[],visiting=new Set(),visited=new Set(),tableNames=new Set(archive.tables.map(table=>table.name));
   const visitTable=async table=>{
    if(visited.has(table.name))return;
    if(visiting.has(table.name))throw new Error("Restore schema contains a cyclic foreign-key dependency");
    visiting.add(table.name);
    const foreign=await db.prepare("SELECT \"table\" AS parent FROM pragma_foreign_key_list(?)").bind(table.name).all();
    for(const relation of foreign.results||[])if(tableNames.has(relation.parent))await visitTable(archive.tables.find(item=>item.name===relation.parent));
    visiting.delete(table.name);visited.add(table.name);restoreOrder.push(table);
   };
   for(const table of archive.tables)await visitTable(table);
   // Append-only history tables are restored as empty schema only. Their row
   // counts are verified from the backup manifest instead. Copying them (and
   // rebuilding their indexes) was the largest D1 row-write cost of a rehearsal.
   const historyTables=new Set(["eventhub_ops_runs","eventhub_security_events","account_auth_attempts","eventhub_web_audit"]);
   let restoredRows=0,historyRows=0;
   restoreStage="restore rows";
   for(const table of restoreOrder){
    const records=table.rows||[];
    if(historyTables.has(table.name)){historyRows+=records.length;continue;}
    if(!records.length)continue;
    const columns=Object.keys(records[0]);
    if(!columns.length)continue;
    if(columns.some(column=>!/^[A-Za-z0-9_]+$/.test(column)))throw new Error("Backup contains an invalid column name");
    const sql='INSERT INTO "'+table.name+'" ('+columns.map(column=>'"'+column+'"').join(",")+') VALUES ('+columns.map(() => "?").join(",")+')';
    const statements=[];
    for(const record of records){
     if(Object.keys(record).length!==columns.length||Object.keys(record).some(column=>!columns.includes(column)))throw new Error("Backup row has inconsistent columns");
     const values=columns.map(column=>{
      const value=record[column];
      return value&&typeof value==="object"&&typeof value.$eventhubBlob==="string"?backupBase64ToBytes(value.$eventhubBlob):value;
     });
     statements.push(db.prepare(sql).bind(...values));
    }
    for(let offset=0;offset<statements.length;offset+=50)await db.batch(statements.slice(offset,offset+50));
    restoredRows+=records.length;
   }
   restoreStage="restore indexes and schema objects";
   for(const object of archive.schemaObjects||[]){
    if(typeof object.sql==="string"&&/^(CREATE (UNIQUE )?INDEX|CREATE VIEW|CREATE TRIGGER)/i.test(object.sql))await db.prepare(object.sql).run();
   }
   restoreStage="verify foreign keys and row counts";
   await db.prepare("PRAGMA foreign_keys=ON").run();
   const foreignKeyErrors=await db.prepare("PRAGMA foreign_key_check").all();
   if((foreignKeyErrors.results||[]).length)throw new Error("Restore foreign-key verification failed ("+(foreignKeyErrors.results||[]).length+" violations)");
   let verifiedRows=0;
   for(const table of archive.tables){
    const manifestRows=(table.rows||[]).length,history=historyTables.has(table.name);
    const count=await db.prepare('SELECT COUNT(*) AS n FROM "'+table.name+'"').first();
    // History tables must exist but stay empty; their rows come from the manifest.
    if(Number(count?.n)!==(history?0:manifestRows))throw new Error("Restore row-count verification failed for "+table.name);
    if(!history)verifiedRows+=Number(count.n);
   }
   const manifestRows=verifiedRows+historyRows;
   if(restoredRows!==verifiedRows||manifestRows!==Number(archive.rowCount))throw new Error("Restored database totals do not match backup manifest");
   return {verified:true,tableCount:archive.tables.length,rowCount:manifestRows,restoredRowCount:verifiedRows,historyRowCount:historyRows,historyTables:[...historyTables].filter(name=>archive.tables.some(table=>table.name===name)),isolated:true};

 }catch(error){
  console.error("EventHub isolated restore rehearsal failed",restoreStage,error?.message||"unknown");
  throw new Error("Isolated restore rehearsal failed during "+restoreStage+": "+String(error?.message||"unknown").slice(0,240));
 }
}

async function runScheduledRestoreRehearsal(env,scheduledTime){
 if(!env.DB_RESTORE_TEST||!env.BACKUP_ENCRYPTION_KEY)return {status:"restore_rehearsal_not_configured"};
 const row=await env.DB.prepare("SELECT o.id,o.object_key,o.purpose,o.status,o.size_bytes,o.checksum_sha256,j.id AS backup_job_id,j.completed_at FROM eventhub_web_backup_jobs j JOIN eventhub_web_storage_objects o ON o.object_key=j.object_key WHERE j.status='completed' AND o.purpose='backup' AND o.status='active' ORDER BY j.completed_at DESC LIMIT 1").first();
 if(!row)return {status:"no_completed_backup"};
 const completed=Date.parse(row.completed_at||"");
 if(!Number.isFinite(completed)||Number(scheduledTime||Date.now())-completed>12*60*60*1000)return {status:"no_recent_completed_backup",backupJobId:row.backup_job_id||null};
 const owner=await env.DB.prepare("SELECT account_id FROM eventhub_web_roles WHERE role='super_admin' AND event_id IS NULL AND active=1 ORDER BY created_at LIMIT 1").first();
 if(!owner?.account_id)throw new Error("No active global Super Admin is available for restore audit attribution.");
 const result=await restoreBackupToIsolatedDatabase(env,row);
 await audit(env,owner.account_id,"scheduled_encrypted_database_restore_test_passed","storage_object",row.id,{backupJobId:row.backup_job_id,tableCount:result.tableCount,rowCount:result.rowCount,completedAt:row.completed_at});
 return {status:"verified",backupJobId:row.backup_job_id,storageObjectId:row.id,backupCompletedAt:row.completed_at,...result};
}

async function handle(request,env){
 const url=new URL(request.url),path=url.pathname,method=request.method.toUpperCase();
 if(method!=="GET"&&method!=="HEAD"&&method!=="OPTIONS"&&!path.startsWith("/api/super-admin/")&&!path.startsWith("/auth/")&&path!=="/api/health"&&!/^\/api\/admin\/storage\/backups\/[0-9a-f-]{36}\/restore-test$/i.test(path)){
  const lockdown=await env.DB.prepare("SELECT value_json FROM eventhub_platform_settings WHERE setting_key='emergency_lockdown'").first().catch(()=>null);
  if(lockdown&&parseJson(lockdown.value_json,false)===true)return fail("EventHub is in emergency write lockdown. Owner recovery controls remain available.",423);
 }
 if(path==="/health")return json({ok:true,service:"eventhub-web-api",database:"bound",time:now()});
 if(path.startsWith("/auth/"))return authProxy(request,env,url);
 if(path==="/api/public/config"&&method==="GET")return json({ok:true,turnstileSiteKey:String(env.TURNSTILE_SITE_KEY||"")});
 if(path==="/api/public/events"&&method==="GET")return cachedPublicJson(request,"/api/public/events",async()=>json({ok:true,events:await publicEvents(env)}));
 if(path==="/api/public/announcements"&&method==="GET")return cachedPublicJson(request,"/api/public/announcements",async()=>json({ok:true,announcements:await publicAnnouncements(env)}));
 // --- Public Guest Support request: Help page form for visitors without an account ---
 if(path==="/api/public/support-request"&&method==="POST"){
  if(!await enforceRateLimit(env,request,"guest-support",10,60))return fail("Too many support requests. Try again shortly.",429);
  const b=await request.json().catch(()=>null);if(!b||typeof b!=="object")return fail("Invalid support request.");
  // Honeypot field: real visitors never see or fill this field.
  if(String(b.website||"").trim())return fail("Invalid support request.");
  if(!await verifyTurnstile(request,env,b))return fail("Complete the security check and try again.");
  const fullName=String(b?.fullName||"").trim().replace(/\s+/g," "),email=String(b?.email||"").trim().toLowerCase(),subject=String(b?.subject||"").trim().replace(/\s+/g," "),message=String(b?.message||"").trim(),category=String(b?.category||"other");
  if(fullName.length<2||fullName.length>120)return fail("Enter your name between 2 and 120 characters.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return fail("Enter a valid email address.");
  if(subject.length<5||subject.length>160)return fail("Enter a subject between 5 and 160 characters.");
  if(message.length<10||message.length>5000)return fail("Enter a message between 10 and 5,000 characters.");
  if(!["account","registration","ticket","attendance","event","privacy","technical","other"].includes(category))return fail("Choose a supported support category.");
  // Smaller hourly cap per client to limit spam from one address.
  if(!await enforceRateLimit(env,request,"guest-support-hourly",4,3600))return fail("You have reached the hourly support-request limit. Please try later.",429);
  const stamp=now(),requestId=id(),reference="H5-"+token(8).replace(/[-_]/g,"").toUpperCase(),admins=await supportAdminAccounts(env);
  const statements=[env.DB.prepare("INSERT INTO eventhub_guest_support_requests(id,reference_code,full_name,email,subject,category,message,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'open',?,?)").bind(requestId,reference,fullName,email,subject,category,message,stamp,stamp)];
  for(const admin of admins)statements.push(env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_inbox(id,account_id,event_id,notification_type,title,body,target_url,dedupe_key,created_at) VALUES(?,?,NULL,'guest_support_new','New guest support request',?,?,?,?)").bind(id(),admin.id,reference+" · "+subject,"/admin/support","guest-support-new:"+requestId+":"+admin.id,stamp));
  await env.DB.batch(statements);
  return json({ok:true,request:{id:requestId,reference_code:reference,status:"open"},message:"Your support request has been received."},201);
 }
 const publicEventMediaMatch=path.match(/^\/api\/public\/event-media\/([0-9a-f-]{36})$/i);
 if(publicEventMediaMatch&&method==="GET"){
  const row=await env.DB.prepare("SELECT o.object_key,o.content_type,o.size_bytes FROM eventhub_web_event_media m JOIN eventhub_web_storage_objects o ON o.id=m.object_id JOIN events e ON e.id=m.event_id WHERE m.id=? AND o.status='active' AND e.status='active' AND e.active=1 AND e.archived_at IS NULL").bind(publicEventMediaMatch[1]).first();
  if(!row)return fail("Event image not found.",404);
  const getUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:900});
  // Send the browser straight to Backblaze B2. Streaming the file through the
  // Worker puts it behind Cloudflare, where Russian ISPs cut files over 16 KB.
  return new Response(null,{status:302,headers:{"Location":getUrl,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }
 const publicPassMediaMatch=path.match(/^\/api\/public\/pass-media\/([0-9a-f-]{36})$/i);
 if(publicPassMediaMatch&&method==="GET"){
  const row=await env.DB.prepare("SELECT o.object_key FROM eventhub_web_storage_objects o JOIN eventhub_web_pass_templates t ON (t.background_object_id=o.id OR t.logo_object_id=o.id) WHERE o.id=? AND o.status='active' AND o.purpose IN ('pass_background','pass_logo') LIMIT 1").bind(publicPassMediaMatch[1]).first();
  if(!row)return fail("Pass image not found.",404);
  const getUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:900});
  return new Response(null,{status:302,headers:{"Location":getUrl,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }

 if(path==="/api/super-admin/search"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const query=String(url.searchParams.get("q")||"").trim().toLowerCase().slice(0,100),normalized=query.replace(/[%_]/g,"");
  if(normalized.length<2)return json({ok:true,query,results:{accounts:[],events:[],registrations:[],incidents:[]}});
  const needle="%"+normalized+"%";
  const [accounts,events,registrations,incidents]=await Promise.all([
   env.DB.prepare("SELECT id,email,full_name,status,last_login_at FROM accounts WHERE lower(email) LIKE ? OR lower(COALESCE(full_name,'')) LIKE ? ORDER BY created_at DESC LIMIT 8").bind(needle,needle).all(),
   env.DB.prepare("SELECT id,name,event_date,status FROM events WHERE archived_at IS NULL AND (lower(name) LIKE ? OR CAST(id AS TEXT) LIKE ?) ORDER BY event_date DESC,id DESC LIMIT 8").bind(needle,needle).all(),
   env.DB.prepare("SELECT r.id,r.event_id,r.status,r.created_at,a.email,a.full_name,e.name AS event_name FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id WHERE lower(a.email) LIKE ? OR lower(COALESCE(a.full_name,'')) LIKE ? OR lower(e.name) LIKE ? OR lower(r.id) LIKE ? ORDER BY r.created_at DESC LIMIT 8").bind(needle,needle,needle,needle).all(),
   env.DB.prepare("SELECT id,title,severity,status,updated_at FROM eventhub_security_incidents WHERE lower(title) LIKE ? ORDER BY updated_at DESC LIMIT 8").bind(needle).all()
  ]);
  const results={accounts:accounts.results||[],events:events.results||[],registrations:registrations.results||[],incidents:incidents.results||[]};
  await audit(env,u.id,"super_admin_global_search","search",await digest(normalized),{queryLength:normalized.length,counts:Object.fromEntries(Object.entries(results).map(([key,value])=>[key,value.length]))});
  return json({ok:true,query,results});
 }
 if(path==="/api/super-admin/invitations"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const [rows,events]=await Promise.all([
   env.DB.prepare("SELECT i.id,i.email,i.role,i.event_id,e.name AS event_name,i.invited_by,a.email AS invited_by_email,i.created_at,i.expires_at,i.accepted_at,i.accepted_by,accepted.email AS accepted_by_email,i.revoked_at FROM eventhub_admin_invitations i LEFT JOIN events e ON e.id=i.event_id JOIN accounts a ON a.id=i.invited_by LEFT JOIN accounts accepted ON accepted.id=i.accepted_by ORDER BY i.created_at DESC LIMIT 200").all(),
   env.DB.prepare("SELECT id,name,event_date,status FROM events WHERE archived_at IS NULL ORDER BY event_date DESC,id DESC LIMIT 200").all()
  ]);
  return json({ok:true,invitations:rows.results||[],events:events.results||[]});
 }
 if(path==="/api/super-admin/invitations"&&method==="POST"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const b=await request.json().catch(()=>null),email=String(b?.email||"").trim().toLowerCase(),role=String(b?.role||""),rawEvent=b?.eventId,volunteerGrant=role==="volunteer"?normalizeVolunteerAssignment(b):null;
  const emailParts=email.split("@"),localPart=emailParts[0]||"",domainPart=emailParts[1]||"",hasControl=Array.from(email).some(character=>character.charCodeAt(0)<=32||character.charCodeAt(0)===127);
  if(email.length>254||emailParts.length!==2||localPart.length<1||localPart.length>64||!domainPart.includes(".")||domainPart.startsWith(".")||domainPart.endsWith(".")||hasControl)return fail("Enter a valid invitation email address.");
  if(!["admin","volunteer"].includes(role))return fail("Choose a supported role: Admin or event Volunteer.");
  if(role==="volunteer"&&!volunteerGrant)return fail("Choose valid Volunteer permissions and an assignment expiry within 366 days.");
  let eventId=null,eventName="All events";
  if(role==="volunteer"){
   eventId=Number(rawEvent);if(!Number.isInteger(eventId)||eventId<1)return fail("Choose an event for this Volunteer invitation.");
   const event=await env.DB.prepare("SELECT id,name FROM events WHERE id=? AND archived_at IS NULL").bind(eventId).first();
   if(!event)return fail("The selected event is unavailable.",404);eventName=event.name;
  }
  const stamp=now(),existing=await env.DB.prepare("SELECT id FROM eventhub_admin_invitations WHERE lower(email)=? AND role=? AND event_id IS ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at>? LIMIT 1").bind(email,role,eventId,stamp).first();
  if(existing)return fail("An active invitation already exists for this email and role.",409);
  const rawToken=token(32),invitationId=id(),expires=new Date(Date.now()+7*86400000).toISOString();
  await env.DB.prepare("INSERT INTO eventhub_admin_invitations(id,email,role,event_id,token_hash,invited_by,created_at,expires_at,volunteer_permissions_json,volunteer_starts_at,volunteer_expires_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(invitationId,email,role,eventId,await digest(rawToken),u.id,stamp,expires,volunteerGrant?.permissionsJson||JSON.stringify(VOLUNTEER_PERMISSION_KEYS),volunteerGrant?.startsAt||null,volunteerGrant?.expiresAt||null).run();
  try{await sendAdminInvitationEmail(env,{to:email,name:email,role,eventName,invitationToken:rawToken});}
  catch(error){await env.DB.prepare("UPDATE eventhub_admin_invitations SET revoked_at=? WHERE id=? AND accepted_at IS NULL").bind(now(),invitationId).run();console.error("EventHub invitation delivery failed:",error?.message||"unknown");return fail("Invitation email could not be delivered. Check the email service configuration and try again.",503);}
  await audit(env,u.id,"admin_invitation_sent","admin_invitation",invitationId,{email,role,eventId,...(volunteerGrant?{permissions:JSON.parse(volunteerGrant.permissionsJson),assignmentStartsAt:volunteerGrant.startsAt,assignmentExpiresAt:volunteerGrant.expiresAt}:{})});
  await recordSecurityEvent(env,{actor:u.id,category:"admin_invitation_sent",severity:"medium",details:{invitationId,email,role,eventId}});
  return json({ok:true,invitation:{id:invitationId,email,role,eventId,eventName,createdAt:stamp,expiresAt:expires,...(volunteerGrant?{assignmentExpiresAt:volunteerGrant.expiresAt}:{})},message:"The invitation email has been sent. The recipient must sign in with this verified email address to accept it."},201);
 }
 const invitationRevokeMatch=path.match(new RegExp("^/api/super-admin/invitations/([0-9a-f-]{36})/revoke$","i"));
 if(invitationRevokeMatch&&method==="POST"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const stamp=now(),result=await env.DB.prepare("UPDATE eventhub_admin_invitations SET revoked_at=? WHERE id=? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at>? RETURNING email,role,event_id").bind(stamp,invitationRevokeMatch[1],stamp).first();
  if(!result)return fail("Invitation not found, expired, already accepted or already revoked.",409);
  await audit(env,u.id,"admin_invitation_revoked","admin_invitation",invitationRevokeMatch[1],{email:result.email,role:result.role,eventId:result.event_id});
  await recordSecurityEvent(env,{actor:u.id,category:"admin_invitation_revoked",severity:"medium",details:{invitationId:invitationRevokeMatch[1],email:result.email,role:result.role,eventId:result.event_id}});
  return json({ok:true,revoked:true});
 }
 if(path==="/api/super-admin/providers"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const checkDatabase=async database=>{
   if(!database?.prepare)return {status:"missing",latencyMs:null};
   const started=Date.now();
   try{await database.prepare("SELECT 1 AS ok").first();return {status:"reachable",latencyMs:Date.now()-started};}
   catch{return {status:"unavailable",latencyMs:Date.now()-started};}
  };
  const [productionDb,restoreDb]=await Promise.all([checkDatabase(env.DB),checkDatabase(env.DB_RESTORE_TEST)]);
  const configured=value=>Boolean(value);
  let b2Health={status:"missing",latencyMs:null,detail:"B2 configuration or latest backup object is missing"};
  try{
   const backupObject=await env.DB.prepare("SELECT object_key,size_bytes FROM eventhub_web_storage_objects WHERE purpose='backup' AND status='active' ORDER BY created_at DESC LIMIT 1").first();
   if(backupObject&&configured(env.B2_ENDPOINT)&&configured(env.B2_BUCKET)){
    const started=Date.now(),signed=await createB2PresignedUrl(env,{method:"HEAD",key:backupObject.object_key,expiresIn:60});
    const response=await fetch(signed,{method:"HEAD",signal:AbortSignal.timeout(6000)}),actualSize=Number(response.headers.get("Content-Length"));
    if(response.ok&&Number.isFinite(actualSize)&&actualSize===Number(backupObject.size_bytes))
     b2Health={status:"verified",latencyMs:Date.now()-started,detail:"Latest encrypted backup object is reachable and its stored byte length matches D1"};
    else
     b2Health={status:response.ok?"size_mismatch":"unavailable",latencyMs:Date.now()-started,detail:response.ok?"Backup object byte length differs from its D1 record":"B2 did not confirm the latest backup object"};
   }else if(!backupObject)b2Health={status:"no_backup_object",latencyMs:null,detail:"No active encrypted backup object is recorded"};
  }catch{
   b2Health={status:"unavailable",latencyMs:null,detail:"A read-only check of the latest backup object could not be completed"};
  }
  let githubRepository=null,githubBranch=null,githubActions=null;
  try{
   const githubHeaders={Accept:"application/vnd.github+json","User-Agent":"EventHub-Super-Admin-Readiness/1.0"};
   const base="https://api.github.com/repos/vishnu73437-hub/hostel-events-vk";
   const [repoResponse,branchResponse,actionsResponse]=await Promise.all([
    fetch(base,{headers:githubHeaders,signal:AbortSignal.timeout(6000)}),
    fetch(base+"/branches/main",{headers:githubHeaders,signal:AbortSignal.timeout(6000)}),
    fetch(base+"/actions/runs?branch=main&per_page=100",{headers:githubHeaders,signal:AbortSignal.timeout(6000)})
   ]);
   if(repoResponse.ok)githubRepository=await repoResponse.json();
   if(branchResponse.ok)githubBranch=await branchResponse.json();
   if(actionsResponse.ok)githubActions=await actionsResponse.json();
  }catch{}
  const runs=Array.isArray(githubActions?.workflow_runs)?githubActions.workflow_runs:[];
  const latestRun=name=>runs.find(run=>run.name===name)||null;
  const workerCi=latestRun("EventHub Cloudflare Worker CI"),pagesBuild=latestRun("Build and deploy EventHub to GitHub Pages"),browserRun=latestRun("EventHub responsive browser smoke tests"),apiSmoke=latestRun("EventHub web API live smoke test");
  const runState=run=>!run?"not_found":run.status!=="completed"?"running":run.conclusion==="success"?"success":"failure";
  const githubDetail=githubRepository?("Public repository · default branch "+String(githubRepository.default_branch||"unknown")+" · last push "+String(githubRepository.pushed_at||"unknown")):"GitHub public repository API is unreachable or rate limited";
  const providers=[
   {key:"production_d1",label:"Production D1",status:productionDb.status,detail:"Primary EventHub database · read-only connectivity check",latencyMs:productionDb.latencyMs},
   {key:"restore_d1",label:"Restore rehearsal D1",status:restoreDb.status,detail:"Isolated rehearsal database · reachability does not prove a fresh restore",latencyMs:restoreDb.latencyMs},
   {key:"auth_worker",label:"Authentication Worker",status:configured(env.AUTH?.fetch)?"configured":"missing",detail:"Internal service binding availability"},
   {key:"b2_storage",label:"Backblaze B2 storage",status:b2Health.status,detail:b2Health.detail,latencyMs:b2Health.latencyMs},
   {key:"backup_encryption",label:"Backup encryption",status:configured(env.BACKUP_ENCRYPTION_KEY)?"configured":"missing",detail:"Dedicated backup encryption key presence; key material is never returned"},
   {key:"pass_signing",label:"Event pass signing",status:configured(env.PASS_SIGNING_SECRET)?"configured":"missing",detail:"Pass-signing secret presence; key material is never returned"},
   {key:"internal_signing",label:"Internal service signing",status:configured(env.EVENTHUB_INTERNAL_SECRET)?"configured":"missing",detail:"Worker-to-Worker request signing secret presence"},
   {key:"github_repository",label:"GitHub repository",status:githubRepository?"reachable":"unavailable",detail:githubDetail},
   {key:"github_branch_protection",label:"Main branch protection",status:githubBranch?.protected?"enabled":githubBranch?"disabled":"unknown",detail:githubBranch?.protected?"GitHub reports protection enabled for main":"GitHub reports main as unprotected; enable PR and required-check rules in repository settings"},
   {key:"github_pages",label:"GitHub Pages",status:githubRepository?.has_pages?"enabled":"disabled",detail:githubRepository?.has_pages?"GitHub Pages is enabled for this repository":"GitHub Pages is not enabled in the repository metadata"},
   {key:"github_worker_ci",label:"Worker CI",status:runState(workerCi),detail:workerCi?workerCi.display_title+" · "+workerCi.status+"/"+String(workerCi.conclusion||"pending"):"No recent Worker CI run returned"},
   {key:"github_pages_build",label:"GitHub Pages deployment",status:runState(pagesBuild),detail:pagesBuild?pagesBuild.display_title+" · "+pagesBuild.status+"/"+String(pagesBuild.conclusion||"pending"):"No recent Pages build run returned"},
   {key:"github_browser_tests",label:"Responsive browser tests",status:runState(browserRun),detail:browserRun?browserRun.display_title+" · "+browserRun.status+"/"+String(browserRun.conclusion||"pending"):"No recent browser test run returned"},
   {key:"github_api_smoke",label:"Live API smoke test",status:runState(apiSmoke),detail:apiSmoke?apiSmoke.display_title+" · "+apiSmoke.status+"/"+String(apiSmoke.conclusion||"pending"):"No recent API smoke run returned"},
   {key:"github_control",label:"GitHub write controls",status:"external",detail:"Read-only repository and Actions status is available; protected settings, secrets and workflow dispatch still require a separately scoped GitHub credential"},
   {key:"cloudflare_account_control",label:"Cloudflare account controls",status:"external",detail:"Account-level settings and deployment controls require a separately scoped Cloudflare API credential"}
  ];
  return json({ok:true,checkedAt:now(),providers});
 }
 if(path==="/api/super-admin/overview"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const [accounts,admins,incidents,alerts,backup,events,roles]=await Promise.all([
   env.DB.prepare("SELECT COUNT(*) AS n FROM accounts").first(),
   env.DB.prepare("SELECT COUNT(DISTINCT account_id) AS n FROM eventhub_web_roles WHERE active=1").first(),
   env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_security_incidents WHERE status IN ('open','investigating','contained')").first(),
   env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_ops_alerts WHERE status='open'").first(),
   env.DB.prepare("SELECT id,status,object_key,checksum_sha256,size_bytes,created_at,completed_at FROM eventhub_web_backup_jobs ORDER BY created_at DESC LIMIT 1").first(),
   env.DB.prepare("SELECT COUNT(*) AS n FROM events WHERE archived_at IS NULL").first(),
   env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_roles WHERE active=1").first()
  ]);
  return json({ok:true,overview:{accounts:Number(accounts?.n||0),assignedUsers:Number(admins?.n||0),activeRoles:Number(roles?.n||0),openIncidents:Number(incidents?.n||0),openAlerts:Number(alerts?.n||0),events:Number(events?.n||0),latestBackup:backup||null}});
 }
 if(path==="/api/super-admin/users"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const q=String(url.searchParams.get("q")||"").trim().slice(0,100),status=String(url.searchParams.get("status")||"").trim();
  const limit=Math.min(200,Math.max(1,Number(url.searchParams.get("limit")||100)||100));
  const rows=await env.DB.prepare("SELECT a.id,a.email,a.full_name,a.phone,a.status,a.email_verified_at,a.created_at,a.updated_at,a.last_login_at FROM accounts a WHERE (?='' OR a.email LIKE ? OR COALESCE(a.full_name,'') LIKE ?) AND (?='' OR a.status=?) ORDER BY a.created_at DESC LIMIT ?")
   .bind(q,q?"%"+q+"%":"",q?"%"+q+"%":"",status,status,limit).all();
  const users=rows.results||[];
  const marks=users.map(()=>"?").join(",");
  const roleRows=users.length?await env.DB.prepare("SELECT account_id,role,event_id,active,created_at FROM eventhub_web_roles WHERE account_id IN ("+marks+") ORDER BY role,event_id").bind(...users.map(x=>x.id)).all():{results:[]};
  const rolesByAccount=new Map();for(const role of roleRows.results||[]){const list=rolesByAccount.get(role.account_id)||[];list.push(role);rolesByAccount.set(role.account_id,list);}
  return json({ok:true,users:users.map(x=>({...x,roles:rolesByAccount.get(x.id)||[]}))});
 }
 const userStatusMatch=path.match(/^\/api\/super-admin\/users\/([0-9a-f-]{36})\/status$/i);
 if(userStatusMatch&&method==="PATCH"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const targetId=userStatusMatch[1],b=await request.json().catch(()=>null),status=String(b?.status||"");
  if(!["active","locked","disabled"].includes(status))return fail("Choose active, locked or disabled status.");
  if(targetId===u.id)return fail("The Primary Owner cannot change their own account status here.",409);
  const target=await env.DB.prepare("SELECT id,status FROM accounts WHERE id=?").bind(targetId).first();if(!target)return fail("Account not found.",404);
  const targetRoles=(await env.DB.prepare("SELECT role,event_id FROM eventhub_web_roles WHERE account_id=? AND active=1").bind(targetId).all()).results||[];
  if(await isPrimaryOwner({id:targetId,roles:targetRoles},env))return fail("The Primary Owner identity is protected.",409);
  await env.DB.prepare("UPDATE accounts SET status=?,updated_at=? WHERE id=?").bind(status,now(),targetId).run();
  if(status!=="active")await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE account_id=? AND revoked_at IS NULL").bind(now(),targetId).run();
  await audit(env,u.id,"account_status_changed","account",targetId,{from:target.status,to:status});
  await recordSecurityEvent(env,{actor:u.id,subject:targetId,category:"account_status_changed",severity:status==="disabled"?"high":"medium",details:{from:target.status,to:status}});
  return json({ok:true,status});
 }
 if(path==="/api/super-admin/access-reviews"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const period=String(url.searchParams.get("period")||"").slice(0,20);
  const rows=await env.DB.prepare("SELECT r.*,s.email AS subject_email,s.full_name AS subject_name,v.email AS reviewer_email FROM eventhub_access_reviews r JOIN accounts s ON s.id=r.subject_account_id JOIN accounts v ON v.id=r.reviewer_account_id WHERE (?='' OR r.review_period=?) ORDER BY r.review_period DESC,r.created_at DESC LIMIT 300").bind(period,period).all();
  return json({ok:true,reviews:rows.results||[]});
 }
 if(path==="/api/super-admin/access-reviews"&&method==="POST"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const b=await request.json().catch(()=>null),subject=String(b?.subjectAccountId||""),period=String(b?.period||"").trim(),decision=String(b?.decision||"pending"),notes=String(b?.notes||"").slice(0,2000);
  if(!/^[0-9a-f-]{36}$/i.test(subject)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)||!["retain","modify","revoke","pending"].includes(decision))return fail("Provide a valid account, review month and decision.");
  const target=await env.DB.prepare("SELECT id FROM accounts WHERE id=?").bind(subject).first();if(!target)return fail("Account not found.",404);
  const targetRoles=await env.DB.prepare("SELECT role,event_id,active FROM eventhub_web_roles WHERE account_id=? ORDER BY role,event_id").bind(subject).all();
  if(decision==="revoke"&&await isPrimaryOwner({id:subject,roles:(targetRoles.results||[]).filter(x=>x.active).map(x=>({role:x.role,event_id:x.event_id}))},env))return fail("Primary Owner access cannot be revoked by an access review.",409);
  const stamp=now(),reviewId=id();
  await env.DB.prepare("INSERT INTO eventhub_access_reviews(id,review_period,subject_account_id,reviewer_account_id,decision,reviewed_roles_json,notes,created_at,reviewed_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(review_period,subject_account_id) DO UPDATE SET reviewer_account_id=excluded.reviewer_account_id,decision=excluded.decision,reviewed_roles_json=excluded.reviewed_roles_json,notes=excluded.notes,reviewed_at=excluded.reviewed_at")
   .bind(reviewId,period,subject,u.id,decision,JSON.stringify(targetRoles.results||[]),notes,stamp,decision==="pending"?null:stamp).run();
  if(decision==="revoke"){
   await env.DB.prepare("UPDATE eventhub_web_roles SET active=0 WHERE account_id=? AND role<>'super_admin'").bind(subject).run();
   await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE account_id=? AND revoked_at IS NULL").bind(stamp,subject).run();
  }
  await audit(env,u.id,"access_review_"+decision,"account",subject,{period,notes});
  await recordSecurityEvent(env,{actor:u.id,subject,category:"access_review_"+decision,severity:decision==="revoke"?"high":"info",details:{period}});
  return json({ok:true,id:reviewId,decision});
 }
 if(path==="/api/super-admin/security/events"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const rows=await env.DB.prepare("SELECT e.*,a.email AS actor_email,s.email AS subject_email FROM eventhub_security_events e LEFT JOIN accounts a ON a.id=e.actor_account_id LEFT JOIN accounts s ON s.id=e.subject_account_id ORDER BY e.created_at DESC LIMIT 300").all();
  return json({ok:true,events:rows.results||[]});
 }
 if(path==="/api/super-admin/security/incidents"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const rows=await env.DB.prepare("SELECT i.*,a.email AS opened_by_email,b.email AS assigned_to_email FROM eventhub_security_incidents i LEFT JOIN accounts a ON a.id=i.opened_by LEFT JOIN accounts b ON b.id=i.assigned_to ORDER BY i.updated_at DESC LIMIT 200").all();
  return json({ok:true,incidents:rows.results||[]});
 }
 if(path==="/api/super-admin/security/incidents"&&method==="POST"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const b=await request.json().catch(()=>null),title=String(b?.title||"").trim().slice(0,160),summary=String(b?.summary||"").slice(0,4000),severity=String(b?.severity||"medium");
  if(title.length<4||!["low","medium","high","critical"].includes(severity))return fail("Provide an incident title and valid severity.");
  const incidentId=id(),stamp=now();
  await env.DB.prepare("INSERT INTO eventhub_security_incidents(id,title,summary,severity,status,opened_by,created_at,updated_at) VALUES(?,?,?,?,'open',?,?,?)").bind(incidentId,title,summary,severity,u.id,stamp,stamp).run();
  await audit(env,u.id,"security_incident_opened","security_incident",incidentId,{severity});
  await recordSecurityEvent(env,{actor:u.id,category:"security_incident_opened",severity,details:{incidentId,title}});
  return json({ok:true,id:incidentId},201);
 }
 const incidentMatch=path.match(/^\/api\/super-admin\/security\/incidents\/([0-9a-f-]{36})$/i);
 if(incidentMatch&&method==="PATCH"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const b=await request.json().catch(()=>null),status=String(b?.status||""),resolution=String(b?.resolution||"").slice(0,4000);
  if(!["open","investigating","contained","resolved","closed"].includes(status))return fail("Choose a valid incident status.");
  const result=await env.DB.prepare("UPDATE eventhub_security_incidents SET status=?,updated_at=?,resolved_at=?,resolution=? WHERE id=?")
   .bind(status,now(),["resolved","closed"].includes(status)?now():null,resolution,incidentMatch[1]).run();
  if(!(result.meta?.changes>0))return fail("Incident not found.",404);
  await audit(env,u.id,"security_incident_"+status,"security_incident",incidentMatch[1],{resolution});
  return json({ok:true,status});
 }
 if(path==="/api/super-admin/operations"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const [alerts,runs,backups]=await Promise.all([
   env.DB.prepare("SELECT * FROM eventhub_ops_alerts ORDER BY updated_at DESC LIMIT 200").all(),
   env.DB.prepare("SELECT automation_key,status,started_at,completed_at,summary FROM eventhub_ops_runs ORDER BY started_at DESC LIMIT 100").all(),
   env.DB.prepare("SELECT id,status,checksum_sha256,size_bytes,created_at,completed_at,error_message FROM eventhub_web_backup_jobs ORDER BY created_at DESC LIMIT 30").all()
  ]);
  return json({ok:true,alerts:alerts.results||[],runs:runs.results||[],backups:backups.results||[]});
 }
 const alertMatch=path.match(/^\/api\/super-admin\/operations\/alerts\/([0-9a-f-]{36})$/i);
 if(alertMatch&&method==="PATCH"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const b=await request.json().catch(()=>null),status=String(b?.status||"");
  if(!["acknowledged","resolved","suppressed"].includes(status))return fail("Choose acknowledged, resolved or suppressed.");
  const stamp=now(),result=await env.DB.prepare("UPDATE eventhub_ops_alerts SET status=?,updated_at=?,acknowledged_by=?,resolved_at=? WHERE id=?")
   .bind(status,stamp,status==="acknowledged"?u.id:null,status==="resolved"?stamp:null,alertMatch[1]).run();
  if(!(result.meta?.changes>0))return fail("Alert not found.",404);
  await audit(env,u.id,"operations_alert_"+status,"operations_alert",alertMatch[1]);
  return json({ok:true,status});
 }
 if(path==="/api/super-admin/settings"&&method==="GET"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const rows=await env.DB.prepare("SELECT setting_key,value_json,revision,updated_by,updated_at FROM eventhub_platform_settings ORDER BY setting_key").all();
  return json({ok:true,settings:(rows.results||[]).map(x=>({...x,value:parseJson(x.value_json,null)}))});
 }
 if(path==="/api/super-admin/settings"&&method==="PATCH"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Primary Owner MFA authentication required.",403);
  const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  const b=await request.json().catch(()=>null),key=String(b?.key||""),value=b?.value;
  const allowed={registration_paused:"boolean",emergency_lockdown:"boolean"};
  if(!Object.hasOwn(allowed,key)||typeof value!==allowed[key])return fail("Unsupported setting or invalid value.");
  const stamp=now();
  await env.DB.prepare("INSERT INTO eventhub_platform_settings(setting_key,value_json,revision,updated_by,updated_at) VALUES(?,?,1,?,?) ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json,revision=eventhub_platform_settings.revision+1,updated_by=excluded.updated_by,updated_at=excluded.updated_at")
   .bind(key,JSON.stringify(value),u.id,stamp).run();
  await audit(env,u.id,"platform_setting_updated","platform_setting",key,{value});
  if(key==="emergency_lockdown")await recordSecurityEvent(env,{actor:u.id,category:value?"emergency_lockdown_enabled":"emergency_lockdown_disabled",severity:value?"critical":"medium",source:"platform-control",details:{writeOperationsBlocked:value}});
  return json({ok:true,key,value});
 }
 if(path==="/api/admin/summary"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const [ev,reg,att,vol]=await Promise.all([
   env.DB.prepare("SELECT COUNT(*) AS n FROM events WHERE archived_at IS NULL").first(),
   env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_registrations").first(),
   env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_attendance").first(),
   env.DB.prepare("SELECT COUNT(DISTINCT account_id) AS n FROM eventhub_web_staff WHERE role='volunteer'").first()
  ]);
  return json({ok:true,summary:{events:Number(ev?.n||0),registrations:Number(reg?.n||0),checkedIn:Number(att?.n||0),volunteers:Number(vol?.n||0)}});
 }
 if(path==="/api/admin/roles"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rows=await env.DB.prepare("SELECT r.id,r.account_id,r.role,r.event_id,r.active,a.email,a.full_name,e.name AS event_name FROM eventhub_web_roles r JOIN accounts a ON a.id=r.account_id LEFT JOIN events e ON e.id=r.event_id WHERE r.active=1 ORDER BY r.role,a.email").all();
  return json({ok:true,roles:rows.results||[]});
 }

 if(path==="/api/admin/staff/permissions"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const eventId=Number(url.searchParams.get("eventId"));
  if(!Number.isInteger(eventId)||eventId<1)return fail("A valid event ID is required.");
  const access=await canManageVolunteerEvent(u,eventId,env);
  if(!access.allowed)return fail("You may manage Volunteers only for an event assigned to your Admin role.",403);
  const event=await env.DB.prepare("SELECT id,name FROM events WHERE id=? AND archived_at IS NULL").bind(eventId).first();
  if(!event)return fail("Event not found or archived.",404);
  const rows=await env.DB.prepare("SELECT s.id AS staff_id,s.account_id,a.email,a.full_name,s.permissions_json,s.starts_at,s.expires_at,s.created_at,s.updated_at,r.id AS role_id,r.active FROM eventhub_web_staff s JOIN accounts a ON a.id=s.account_id JOIN eventhub_web_roles r ON r.account_id=s.account_id AND r.event_id=s.event_id AND r.role='volunteer' WHERE s.event_id=? AND s.role='volunteer' AND r.active=1 ORDER BY a.full_name,a.email").bind(eventId).all();
  return json({ok:true,event,permissions:VOLUNTEER_PERMISSION_KEYS,staff:rows.results||[]});
 }
 if(path==="/api/admin/staff/permissions"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),accountId=String(b?.volunteerAccountId||""),requested=b?.permissions,reason=String(b?.reason||"").trim().slice(0,300);
  if(!Number.isInteger(eventId)||eventId<1||!/^[0-9a-f-]{36}$/i.test(accountId))return fail("Choose an event and an active Volunteer account.");
  if(!Array.isArray(requested)||requested.length>VOLUNTEER_PERMISSION_KEYS.length||requested.some(p=>!VOLUNTEER_PERMISSION_KEYS.includes(p))||new Set(requested).size!==requested.length)return fail("Choose only supported, unique Volunteer permissions.");
  if(reason.length<5)return fail("Enter a reason for this permission change.");
  const access=await canManageVolunteerEvent(u,eventId,env);
  if(!access.allowed)return fail("You may change Volunteer permissions only for an event assigned to your Admin role.",403);
  if(access.owner){
   if(!await primaryOwnerMfaEnabled(u,env))return fail("Primary Owner authenticator setup is required.",403);
   const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  }
  const startsAtRaw=String(b?.startsAt||now()),expiresAtRaw=String(b?.expiresAt||"");
  const startsMs=Date.parse(startsAtRaw),expiresMs=Date.parse(expiresAtRaw),current=Date.now();
  if(!Number.isFinite(startsMs)||!Number.isFinite(expiresMs)||startsMs<current-300000||expiresMs<=startsMs||expiresMs<=current||expiresMs-startsMs>366*86400000)
   return fail("Provide a valid assignment start and an expiry within 366 days.");
  const event=await env.DB.prepare("SELECT id FROM events WHERE id=? AND archived_at IS NULL").bind(eventId).first();
  if(!event)return fail("Event not found or archived.",404);
  const assignment=await env.DB.prepare("SELECT s.id FROM eventhub_web_staff s JOIN eventhub_web_roles r ON r.account_id=s.account_id AND r.event_id=s.event_id AND r.role='volunteer' AND r.active=1 JOIN accounts a ON a.id=s.account_id AND a.status='active' WHERE s.event_id=? AND s.account_id=? AND s.role='volunteer' LIMIT 1").bind(eventId,accountId).first();
  if(!assignment)return fail("The selected account is not an active Volunteer for this event.",404);
  const stamp=now(),permissions=JSON.stringify([...requested].sort());
  await env.DB.prepare("UPDATE eventhub_web_staff SET permissions_json=?,starts_at=?,expires_at=?,updated_at=? WHERE id=?").bind(permissions,new Date(startsMs).toISOString(),new Date(expiresMs).toISOString(),stamp,assignment.id).run();
  await audit(env,u.id,"volunteer_permissions_changed","event_staff",assignment.id,{eventId,volunteerAccountId:accountId,permissions:[...requested].sort(),startsAt:new Date(startsMs).toISOString(),expiresAt:new Date(expiresMs).toISOString(),reason});
  return json({ok:true,eventId,volunteerAccountId:accountId,permissions:[...requested].sort(),startsAt:new Date(startsMs).toISOString(),expiresAt:new Date(expiresMs).toISOString()});
 }
 if(path==="/api/volunteer/attendance"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const eventId=Number(url.searchParams.get("eventId"));
  if(!Number.isInteger(eventId)||!await hasVolunteerPermission(u,eventId,"attendance.view",env))return fail("Attendance-view permission is not granted for this event.",403);
  const rows=await env.DB.prepare("SELECT a.id,a.checkpoint,a.scanned_at,r.pass_code,ac.full_name FROM eventhub_web_attendance a JOIN eventhub_web_registrations r ON r.id=a.registration_id JOIN accounts ac ON ac.id=r.account_id WHERE a.event_id=? ORDER BY a.scanned_at DESC LIMIT 300").bind(eventId).all();
  return json({ok:true,attendance:rows.results||[]});
 }
 if(path==="/api/me"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  return json({ok:true,account:{id:u.id,email:u.email,fullName:u.full_name||"",phone:u.phone||"",language:u.preferred_language},roles:u.roles});
 }
 if(path==="/api/me/profile"&&method==="PATCH"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const body=await request.json().catch(()=>null);if(!body)return fail("Invalid profile details.");
  const fullName=String(body.fullName||"").trim().replace(/\s+/g," ");
  const rawPhone=String(body.phone||"").trim();
  if(fullName.length<2||fullName.length>100)return fail("Enter a name between 2 and 100 characters.");
  let phone=null;
  if(rawPhone){
   if(!/^\+[0-9\s().-]+$/.test(rawPhone))return fail("Enter a phone number with country code.");
   const digits=rawPhone.replace(/\D/g,"");if(digits.length<8||digits.length>15)return fail("Enter a valid phone number.");
   phone="+"+digits;
  }
  await env.DB.prepare("UPDATE accounts SET full_name=?,phone=?,phone_verified_at=CASE WHEN COALESCE(phone,'')<>COALESCE(?,'') THEN NULL ELSE phone_verified_at END,updated_at=? WHERE id=?").bind(fullName,phone,phone,now(),u.id).run();
  await audit(env,u.id,"profile_updated","account",u.id,{phoneChanged:phone!==u.phone});
  return json({ok:true,account:{id:u.id,email:u.email,fullName,phone,language:u.preferred_language}});
 }
 if(path==="/api/logout"&&method==="POST"){
  const u=await requireUser(request,env);if(u)await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE id=?").bind(now(),u.session_id).run();
  return json({ok:true});
 }
 const passMatch=path.match(/^\/api\/me\/pass\/([0-9a-f-]+)$/i);
 if(passMatch&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const r=await env.DB.prepare(PASS_ROW_SQL+"WHERE r.id=? AND r.account_id=?").bind(passMatch[1],u.id).first();
  if(!r||r.status!=="approved")return fail("An approved registration is required for a pass.",404);
  const legacyToken=await passToken(r.id,r.event_id,env),currentToken=await passToken(r.id,r.event_id,env,r.pass_code);
  const qrToken=(await digest(legacyToken))===r.qr_token_hash?legacyToken:currentToken;
  const templates=await loadPassTemplates(env);
  const attendance=(await env.DB.prepare("SELECT checkpoint,scanned_at FROM eventhub_web_attendance WHERE registration_id=? ORDER BY scanned_at DESC").bind(r.id).all()).results||[];
  return json({ok:true,pass:passView(r,qrToken,passTemplateFor(r.event_id,templates),attendance)});
 }
 if(path==="/api/me/passes"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rows=await env.DB.prepare(PASS_ROW_SQL+"WHERE r.account_id=? AND r.status='approved' ORDER BY r.created_at DESC").bind(u.id).all();
  const templates=await loadPassTemplates(env);
  const attendanceRows=(await env.DB.prepare("SELECT a.registration_id,a.checkpoint,a.scanned_at FROM eventhub_web_attendance a JOIN eventhub_web_registrations r ON r.id=a.registration_id WHERE r.account_id=? AND r.status='approved' ORDER BY a.scanned_at DESC").bind(u.id).all()).results||[];
  const attendanceBy=new Map();
  for(const item of attendanceRows){if(!attendanceBy.has(item.registration_id))attendanceBy.set(item.registration_id,[]);attendanceBy.get(item.registration_id).push({checkpoint:item.checkpoint,scanned_at:item.scanned_at});}
  const passes=[];
  for(const r of rows.results||[]){
   const legacyToken=await passToken(r.id,r.event_id,env),currentToken=await passToken(r.id,r.event_id,env,r.pass_code);
   const qrToken=(await digest(legacyToken))===r.qr_token_hash?legacyToken:currentToken;
   passes.push(passView(r,qrToken,passTemplateFor(r.event_id,templates),attendanceBy.get(r.id)||[]));
  }
  return json({ok:true,passes});
 }
 if(path==="/api/me/registrations"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rows=await env.DB.prepare("SELECT r.*,e.event_date,e.event_time,e.venue,c.title_en,c.title_ru FROM eventhub_web_registrations r JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.account_id=? ORDER BY r.created_at DESC").bind(u.id).all();
  return json({ok:true,registrations:(rows.results||[]).map(r=>({...r,form_data:parseJson(r.form_data_json,[]),title_en:r.title_en||"",title_ru:r.title_ru||""}))});
 }
 if(path==="/api/register"&&method==="POST"){
  const pause=await env.DB.prepare("SELECT value_json FROM eventhub_platform_settings WHERE setting_key=?").bind("registration_paused").first().catch(()=>null);
  if(pause&&parseJson(pause.value_json,false)===true)return fail("Registrations are temporarily paused by the platform owner.",503);
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  if(!await enforceRateLimit(env,request,"register",20,60))return fail("Too many registration attempts. Try again shortly.",429);
  const body=await request.json().catch(()=>null),eventId=Number(body?.eventId),formData=body?.formData;
  if(!await verifyTurnstile(request,env,body))return fail("Complete the security check and try again.");
  if(!Number.isInteger(eventId)||!formData||typeof formData!=="object"||Array.isArray(formData))return fail("Complete the registration form.");
  const e=await eventById(env,eventId,true);if(!e||!e.registration_open)return fail("Registration is closed for this event.",409);
  const schema=parseJson(e.registration_schema,[]);
  if(Object.keys(formData).length>30||JSON.stringify(formData).length>12000)return fail("Registration details are too large.");
  if(schema.length&&Object.keys(formData).some(key=>!schema.some(field=>field.key===key)))return fail("The form contains an unexpected field.");
  for(const field of schema){
   const value=formData[field.key];
   if(field.required&&!String(value??"").trim())return fail("Required field: "+(field.label||field.key));
   if(field.maxLength&&String(value??"").length>field.maxLength)return fail("A field is too long.");
   if(field.options&&!field.options.includes(value))return fail("Invalid selection for "+field.key);
   if(value!=null&&field.type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)))return fail("Enter a valid email address.");
   if(value!=null&&field.type==="number"&&!Number.isFinite(Number(value)))return fail("Enter a valid number for "+(field.label||field.key)+".");
  }
  const rawSelections=Array.isArray(body?.ticketSelections)?body.ticketSelections:(body?.ticketTypeId?[{sessionId:body.sessionId||null,ticketTypeId:body.ticketTypeId}]:[]);
  if(!rawSelections.length)return fail("The event team has not configured ticket inventory yet. Please contact EventHub Support before registering.",409);
  if(rawSelections.length>20)return fail("Select no more than 20 sessions per registration.");
  const selections=[],seenSessions=new Set();
  for(const raw of rawSelections){
   const ticketTypeId=String(raw?.ticketTypeId||"").trim(),requestedSession=raw?.sessionId?String(raw.sessionId):null;
   if(!ticketTypeId)return fail("Choose a ticket for every selected session.");
   const type=await env.DB.prepare("SELECT id,event_id,session_id,name,price_minor,currency,quantity,sales_start,sales_end FROM eventhub_web_ticket_types WHERE id=? AND event_id=? AND active=1").bind(ticketTypeId,eventId).first();
   if(!type)return fail("A selected ticket is no longer available.",409);
   const sessionId=requestedSession||type.session_id||null;
   if(type.session_id&&sessionId!==type.session_id)return fail("The selected ticket belongs to a different session.");
   let session=null;
   if(sessionId){
    session=await env.DB.prepare("SELECT id,event_id,title,starts_at,ends_at,capacity FROM eventhub_web_sessions WHERE id=? AND event_id=? AND status='active'").bind(sessionId,eventId).first();
    if(!session)return fail("A selected session is no longer available.",409);
    if(seenSessions.has(sessionId))return fail("A session can only be selected once.");
    seenSessions.add(sessionId);
   }else if(seenSessions.has("__general__"))return fail("A general ticket can only be selected once.");
   else seenSessions.add("__general__");
   const time=Date.now();
   if(type.sales_start&&Date.parse(type.sales_start)>time)return fail("Ticket sales have not opened yet.",409);
   if(type.sales_end&&Date.parse(type.sales_end)<time)return fail("Ticket sales have closed.",409);
   const sold=await env.DB.prepare("SELECT COALESCE(SUM(rt.quantity),0) AS total FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r ON r.id=rt.registration_id WHERE rt.ticket_type_id=? AND r.status IN ('pending','approved')").bind(type.id).first();
   if(type.quantity!==null&&Number(sold?.total||0)>=Number(type.quantity))return fail("That ticket type has sold out.",409);
   if(session?.capacity!==null&&session?.capacity!==undefined){
    const reserved=await env.DB.prepare("SELECT COALESCE(SUM(rt.quantity),0) AS total FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r ON r.id=rt.registration_id WHERE rt.session_id=? AND r.status IN ('pending','approved')").bind(sessionId).first();
    if(Number(reserved?.total||0)>=Number(session.capacity))return fail("That session is full.",409);
   }
   selections.push({type,sessionId,session});
  }
  const regId=id(),stamp=now(),capacity=e.capacity==null?null:Number(e.capacity);
  const statements=[env.DB.prepare("INSERT INTO eventhub_web_registrations(id,event_id,account_id,status,form_data_json,created_at,updated_at) SELECT ?,?,?,CASE WHEN ? IS NOT NULL AND (SELECT COUNT(*) FROM eventhub_web_registrations WHERE event_id=? AND status IN ('pending','approved'))>=? THEN 'waitlisted' ELSE 'pending' END,?,?,?").bind(regId,eventId,u.id,capacity,eventId,capacity,JSON.stringify(formData),stamp,stamp)];
  const issued=[];
  for(const selection of selections){
   const ticketId=id(),type=selection.type,sessionId=selection.sessionId,sessionCapacity=selection.session?.capacity??null;
   statements.push(env.DB.prepare("INSERT INTO eventhub_web_registration_tickets(id,registration_id,ticket_type_id,session_id,quantity,unit_price_minor,currency,holder_account_id,created_at) SELECT ?,?,?,?,?,?,?,?,? WHERE (? IS NULL OR (SELECT COALESCE(SUM(rt.quantity),0) FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r ON r.id=rt.registration_id WHERE rt.ticket_type_id=? AND r.status IN ('pending','approved')) < ?) AND (? IS NULL OR (SELECT COALESCE(SUM(rt.quantity),0) FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r ON r.id=rt.registration_id WHERE rt.session_id=? AND r.status IN ('pending','approved')) < ?)").bind(ticketId,regId,type.id,sessionId,1,type.price_minor,type.currency,u.id,stamp,type.quantity,type.id,type.quantity,sessionCapacity,sessionId,sessionCapacity));
   issued.push(ticketId);
  }
  try{
   const results=await env.DB.batch(statements);
   if(selections.some((_,index)=>Number(results?.[index+1]?.meta?.changes||0)!==1)){
    await env.DB.prepare("DELETE FROM eventhub_web_registrations WHERE id=? AND account_id=?").bind(regId,u.id).run();
    return fail("Ticket or session capacity was reached while completing your registration. Please review your selections.",409);
   }
  }catch(error){
   const duplicate=await env.DB.prepare("SELECT id FROM eventhub_web_registrations WHERE event_id=? AND account_id=?").bind(eventId,u.id).first();
   if(duplicate)return fail("You already have a registration for this event.",409);
   throw error;
  }
  const saved=await env.DB.prepare("SELECT status FROM eventhub_web_registrations WHERE id=? AND account_id=?").bind(regId,u.id).first();
  if(!saved)return fail("Your registration could not be saved. Please try again.",500);
  const status=saved.status;
  await audit(env,u.id,"registration_created","registration",regId,{eventId,status,ticketCount:issued.length});
  await sendRegistrationEmails(env,regId,u,e,status);
  return json({ok:true,registration:{id:regId,status,eventId,ticketIds:issued},message:status==="waitlisted"?"You are on the waitlist.":"Your registration was submitted for approval."},201);
 }
 if(path==="/api/admin/pass-templates"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rawEvent=url.searchParams.get("eventId"),eventId=rawEvent==null||rawEvent===""?null:Number(rawEvent);
  if(eventId!==null&&(!Number.isInteger(eventId)||eventId<1))return fail("Enter a valid event ID.");
  if(eventId===null){if(!isAdmin(u))return fail("Administrator permission required.",403);}
  else if(!hasRole(u,["admin","super_admin"],eventId))return fail("Event organizer permission required.",403);
  const templates=await loadPassTemplates(env),globalView=passTemplateView(templates.global);
  let event=null,effective=globalView,preview=null;
  if(eventId!==null){
   const e=await eventById(env,eventId,false);if(!e)return fail("Event not found.",404);
   event=passTemplateView(templates.byEvent.get(eventId)||null);
   effective=passTemplateView(templates.byEvent.get(eventId)||templates.global||null);
   const cover=await env.DB.prepare("SELECT m.id FROM eventhub_web_event_media m JOIN eventhub_web_storage_objects o ON o.id=m.object_id WHERE m.event_id=? AND m.is_cover=1 AND o.status='active' LIMIT 1").bind(eventId).first();
   preview={eventId:e.id,title_en:e.title_en||e.name||"",title_ru:e.title_ru||e.name||"",category:e.category||"community",coverUrl:cover?.id?"/api/public/event-media/"+cover.id:"",event_date:e.event_date||"",event_time:e.event_time||"",venue:e.venue||""};
  }
  return json({ok:true,global:globalView,event,effective,preview,canEditGlobal:isSuperAdmin(u),layouts:[...PASS_LAYOUTS],defaults:passTemplateView(null)});
 }
 if(path==="/api/admin/pass-templates"&&method==="PUT"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null);if(!b||typeof b!=="object")return fail("Invalid pass template.");
  const rawEvent=b.eventId??null,eventId=rawEvent==null||rawEvent===""?null:Number(rawEvent);
  if(eventId!==null&&(!Number.isInteger(eventId)||eventId<1))return fail("Enter a valid event ID.");
  if(eventId===null){if(!isSuperAdmin(u))return fail("Only a Super Admin can change the global pass style.",403);}
  else{if(!await eventById(env,eventId,false))return fail("Event not found.",404);if(!hasRole(u,["admin","super_admin"],eventId))return fail("Event organizer permission required.",403);}
  const layout=String(b.layout||"");if(!PASS_LAYOUTS.has(layout))return fail("Choose a valid pass layout.");
  const accentColor=String(b.accentColor||"").trim();if(!/^#[0-9a-f]{6}$/i.test(accentColor))return fail("Enter a six-digit accent color such as #6de3ec.");
  const instructionsEn=String(b.instructions_en??"").trim(),instructionsRu=String(b.instructions_ru??"").trim(),footerEn=String(b.footer_en??"").trim(),footerRu=String(b.footer_ru??"").trim();
  if(instructionsEn.length>300||instructionsRu.length>300)return fail("Pass instructions must be 300 characters or fewer.");
  if(footerEn.length>200||footerRu.length>200)return fail("Pass footer text must be 200 characters or fewer.");
  const checkObject=async(raw,purpose,label)=>{
   const objectId=String(raw||"").trim();if(!objectId)return {id:null};
   if(!/^[0-9a-f-]{36}$/i.test(objectId))return {error:"Choose a valid uploaded "+label+"."};
   const object=await storageObject(env,objectId);if(!object||object.status!=="active"||object.purpose!==purpose)return {error:"The uploaded "+label+" is not available."};
   if(eventId===null){if(object.event_id!=null)return {error:"The "+label+" must be uploaded for the global pass style."};}
   else if(object.event_id!=null&&Number(object.event_id)!==eventId)return {error:"The "+label+" must be uploaded for this event."};
   return {id:objectId};
  };
  const background=await checkObject(b.backgroundObjectId,"pass_background","background image");if(background.error)return fail(background.error);
  const logo=await checkObject(b.logoObjectId,"pass_logo","logo");if(logo.error)return fail(logo.error);
  const stamp=now(),scopeKey=eventId===null?"global":"event:"+eventId;
  const current=await env.DB.prepare("SELECT id FROM eventhub_web_pass_templates WHERE scope_key=?").bind(scopeKey).first(),templateId=current?.id||id();
  await env.DB.prepare("INSERT INTO eventhub_web_pass_templates(id,scope_key,scope_event_id,layout,accent_color,background_object_id,logo_object_id,show_name,show_pass_code,show_venue,show_instructions,show_footer,instructions_en,instructions_ru,footer_en,footer_ru,updated_by,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(scope_key) DO UPDATE SET scope_event_id=excluded.scope_event_id,layout=excluded.layout,accent_color=excluded.accent_color,background_object_id=excluded.background_object_id,logo_object_id=excluded.logo_object_id,show_name=excluded.show_name,show_pass_code=excluded.show_pass_code,show_venue=excluded.show_venue,show_instructions=excluded.show_instructions,show_footer=excluded.show_footer,instructions_en=excluded.instructions_en,instructions_ru=excluded.instructions_ru,footer_en=excluded.footer_en,footer_ru=excluded.footer_ru,updated_by=excluded.updated_by,updated_at=excluded.updated_at").bind(templateId,scopeKey,eventId,layout,accentColor.toLowerCase(),background.id,logo.id,b.showName===false?0:1,b.showPassCode===false?0:1,b.showVenue===false?0:1,b.showInstructions===false?0:1,b.showFooter===false?0:1,instructionsEn||PASS_DEFAULT_TEMPLATE.instructions_en,instructionsRu||PASS_DEFAULT_TEMPLATE.instructions_ru,footerEn||PASS_DEFAULT_TEMPLATE.footer_en,footerRu||PASS_DEFAULT_TEMPLATE.footer_ru,u.id,stamp,stamp).run();
  await audit(env,u.id,"pass_template_updated","pass_template",templateId,{eventId,layout,accentColor:accentColor.toLowerCase(),backgroundObjectId:background.id,logoObjectId:logo.id});
  const templates=await loadPassTemplates(env);
  return json({ok:true,event:eventId===null?null:passTemplateView(templates.byEvent.get(eventId)||null),global:passTemplateView(templates.global),effective:passTemplateView(templates.byEvent.get(eventId)||templates.global||null)});
 }
 if(path==="/api/admin/pass-templates"&&method==="DELETE"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const body=await request.json().catch(()=>null),rawEvent=url.searchParams.has("eventId")?url.searchParams.get("eventId"):(body?.eventId??""),eventId=rawEvent===""||rawEvent==null?null:Number(rawEvent);
  if(eventId!==null&&(!Number.isInteger(eventId)||eventId<1))return fail("Enter a valid event ID.");
  if(eventId===null){if(!isSuperAdmin(u))return fail("Only a Super Admin can reset the global pass style.",403);}
  else{if(!await eventById(env,eventId,false))return fail("Event not found.",404);if(!hasRole(u,["admin","super_admin"],eventId))return fail("Event organizer permission required.",403);}
  const scopeKey=eventId===null?"global":"event:"+eventId;
  const existing=await env.DB.prepare("SELECT id FROM eventhub_web_pass_templates WHERE scope_key=?").bind(scopeKey).first();
  if(existing){await env.DB.prepare("DELETE FROM eventhub_web_pass_templates WHERE scope_key=?").bind(scopeKey).run();await audit(env,u.id,"pass_template_reset","pass_template",existing.id,{eventId});}
  const templates=await loadPassTemplates(env);
  return json({ok:true,global:passTemplateView(templates.global),event:eventId===null?null:passTemplateView(templates.byEvent.get(eventId)||null),effective:passTemplateView(templates.byEvent.get(eventId)||templates.global||null)});
 }
 if(path==="/api/admin/events"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rows=await env.DB.prepare("SELECT e.*,c.title_en,c.title_ru,c.description_en,c.description_ru,c.category,c.capacity,c.payment_mode,(SELECT a.action FROM eventhub_web_audit a WHERE a.target_type='event' AND a.target_id=CAST(e.id AS TEXT) AND a.action IN ('event_submitted_for_approval','event_approved','event_rejected','event_published','event_updated') ORDER BY a.created_at DESC LIMIT 1) AS approval_action FROM events e LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id ORDER BY e.id DESC").all();
  return json({ok:true,events:(rows.results||[]).map(eventView)});
 }
 if(path==="/api/admin/events"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null);if(!b)return fail("Invalid event details.");
  const titleEn=String(b.title_en||"").trim(),titleRu=String(b.title_ru||"").trim(),date=String(b.event_date||"").trim(),time=String(b.event_time||"").trim(),venue=String(b.venue||"").trim();
  const descriptionEn=String(b.description_en||""),descriptionRu=String(b.description_ru||"");
  if(titleEn.length<3||titleEn.length>160||titleRu.length>160||descriptionEn.length>12000||descriptionRu.length>12000||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||venue.length<2||venue.length>250)return fail("Provide valid titles, descriptions, date, time and venue.");
  const dateTime=Date.parse(date+"T"+time+":00");if(!Number.isFinite(dateTime)||dateTime<=Date.now())return fail("Event date and time must be in the future.");
  const schema=Array.isArray(b.registration_schema)?b.registration_schema:null;if(!schema||schema.length>30)return fail("Registration schema must be a JSON array with at most 30 fields.");
  const seen=new Set();
  for(const field of schema){
   if(!field||typeof field!=="object"||!/^[a-z][a-z0-9_]{1,39}$/.test(String(field.key||""))||seen.has(field.key)||String(field.label||"").trim().length>120||!["text","email","tel","number","select","textarea","date"].includes(String(field.type||"text"))||(field.options!==undefined&&(!Array.isArray(field.options)||field.options.length>40||field.options.some(x=>typeof x!=="string"||x.length>120))))return fail("One or more registration fields are invalid.");
   seen.add(field.key);
  }
  const capRaw=b.capacity,capacity=capRaw===""||capRaw===null||capRaw===undefined?null:Number(capRaw);
  if(capacity!==null&&(!Number.isInteger(capacity)||capacity<1||capacity>50000))return fail("Capacity must be blank or an integer from 1 to 50,000.");
  const paymentMode=String(b.payment_mode||"free");if(!["free","manual"].includes(paymentMode))return fail("Only free and manual-payment events are supported. Online payments are not configured.");
  const registrationOpen=b.registration_open===false?0:1,category=String(b.category??"other").trim().toLowerCase(),stamp=now();
  if(!["social","sports","cultural","workshops","academic","other"].includes(category))return fail("Choose one of the supported event categories.");
  const result=await env.DB.prepare("INSERT INTO events(name,description,event_date,event_time,venue,registration_schema,status,active,registration_open,created_by,created_at,entry_enabled,proof_storage_enabled,exit_enabled) VALUES(?,?,?,?,?,?,'draft',0,?,?,?,?,?,?)").bind(titleEn,descriptionEn,date,time,venue,JSON.stringify(schema),registrationOpen,u.email,stamp,b.entry_enabled===false?0:1,b.proof_storage_enabled===false?0:1,b.exit_enabled===false?0:1).run();
  const eventId=result.meta.last_row_id;
  await env.DB.prepare("INSERT INTO eventhub_web_event_content(event_id,title_en,title_ru,description_en,description_ru,category,capacity,payment_mode,payment_instructions_en,payment_instructions_ru,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(eventId,titleEn,titleRu,descriptionEn,descriptionRu,category,capacity,paymentMode,String(b.payment_instructions_en||"").slice(0,2000),String(b.payment_instructions_ru||"").slice(0,2000),stamp).run();
  await audit(env,u.id,"event_created","event",eventId,{titleEn});
  return json({ok:true,eventId,status:"draft"},201);
 }
 const submitApprovalMatch=path.match(/^\/api\/admin\/events\/(\d+)\/submit-for-approval$/);
 if(submitApprovalMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const eventId=Number(submitApprovalMatch[1]),event=await eventById(env,eventId,false);
  if(!event||event.archived_at)return fail("Event not found or archived.",404);
  if(event.status!=="draft")return fail("Only draft events can be submitted for publication approval.",409);
  if(!event.name||!event.event_date||!event.event_time||!event.venue)return fail("Complete the event details before requesting approval.");
  if(Date.parse(event.event_date+"T"+event.event_time)<=Date.now())return fail("Only future events can be submitted for approval.");
  const latest=await env.DB.prepare("SELECT action FROM eventhub_web_audit WHERE target_type='event' AND target_id=? AND action IN ('event_submitted_for_approval','event_approved','event_rejected','event_updated') ORDER BY created_at DESC LIMIT 1").bind(String(eventId)).first();
  if(latest?.action==="event_submitted_for_approval")return fail("This event is already awaiting Super Admin approval.",409);
  if(latest?.action==="event_approved")return fail("This event has already been approved. Publish it to make it public.",409);
  await audit(env,u.id,"event_submitted_for_approval","event",eventId,{title:event.name});
  return json({ok:true,eventId,approval_status:"submitted"});
 }
 const eventApprovalMatch=path.match(/^\/api\/admin\/events\/(\d+)\/approval$/);
 if(eventApprovalMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  if(!isSuperAdmin(u))return fail("Only a Super Admin can approve or reject event publication.",403);
  const eventId=Number(eventApprovalMatch[1]),event=await eventById(env,eventId,false);
  if(!event||event.archived_at)return fail("Event not found or archived.",404);
  if(event.status!=="draft")return fail("Only draft events can be approved for publication.",409);
  const b=await request.json().catch(()=>null),decision=String(b?.decision||"");
  if(!["approve","reject"].includes(decision))return fail("Choose approve or reject.",400);
  const reason=String(b?.reason||"").trim();
  if(decision==="reject"&&(reason.length<5||reason.length>1000))return fail("A rejection reason of 5 to 1,000 characters is required.",400);
  const latest=await env.DB.prepare("SELECT action FROM eventhub_web_audit WHERE target_type='event' AND target_id=? AND action IN ('event_submitted_for_approval','event_approved','event_rejected','event_updated') ORDER BY created_at DESC LIMIT 1").bind(String(eventId)).first();
  if(latest?.action!=="event_submitted_for_approval")return fail("This event has not been submitted for approval or has changed since submission.",409);
  await audit(env,u.id,decision==="approve"?"event_approved":"event_rejected","event",eventId,decision==="reject"?{reason}:{});
  return json({ok:true,eventId,approval_status:decision==="approve"?"approved":"rejected",reason:decision==="reject"?reason:undefined});
 }
 const publishMatch=path.match(/^\/api\/admin\/events\/(\d+)\/publish$/);
 if(publishMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const eventId=Number(publishMatch[1]),e=await eventById(env,eventId,false);if(!e)return fail("Event not found.",404);
  if(e.status!=="draft")return fail("Only draft events can be published.",409);
  if(!e.name||!e.event_date||!e.event_time||!e.venue)return fail("Complete the event details before publishing.");
  if(Date.parse(e.event_date+"T"+e.event_time)<=Date.now())return fail("Only future events can be published.");
  const approval=await env.DB.prepare("SELECT action FROM eventhub_web_audit WHERE target_type='event' AND target_id=? AND action IN ('event_submitted_for_approval','event_approved','event_rejected','event_updated') ORDER BY created_at DESC LIMIT 1").bind(String(eventId)).first();
  if(approval?.action!=="event_approved")return fail("Super Admin approval is required before an event can be published.",409);
  await env.DB.prepare("UPDATE events SET status='active',active=1 WHERE id=?").bind(eventId).run();
  await audit(env,u.id,"event_published","event",eventId);
  return json({ok:true,status:"active"});
 }
 if(path==="/api/admin/registrations"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rows=await env.DB.prepare("SELECT r.id,r.event_id,r.account_id,r.status,r.form_data_json,r.created_at,e.name,e.event_date,a.email,a.full_name FROM eventhub_web_registrations r JOIN events e ON e.id=r.event_id JOIN accounts a ON a.id=r.account_id ORDER BY r.created_at DESC LIMIT 500").all();
  return json({ok:true,registrations:(rows.results||[]).map(r=>({...r,form_data:parseJson(r.form_data_json,{})}))});
 }
 const decisionMatch=path.match(/^\/api\/admin\/registrations\/([0-9a-f-]+)\/decision$/i);
 if(decisionMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),decision=b?.decision;if(!["approve","reject"].includes(decision))return fail("Invalid decision.");
  const r=await env.DB.prepare("SELECT id,event_id,status FROM eventhub_web_registrations WHERE id=?").bind(decisionMatch[1]).first();if(!r)return fail("Registration not found.",404);
  if(!["pending","waitlisted"].includes(r.status))return fail("Only pending or waitlisted registrations can be approved or rejected.",409);
  if(decision==="approve"){
    const capacityRow=await env.DB.prepare("SELECT capacity FROM eventhub_web_event_content WHERE event_id=?").bind(r.event_id).first();
    if(capacityRow?.capacity!==null&&capacityRow?.capacity!==undefined){const active=await env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_registrations WHERE event_id=? AND id<>? AND status IN ('pending','approved')").bind(r.event_id,r.id).first();if(Number(active?.n||0)>=Number(capacityRow.capacity))return fail("The event has no remaining places. Keep this registration waitlisted until capacity changes.",409);}
    const reservedTickets=await env.DB.prepare("SELECT rt.ticket_type_id,rt.session_id,rt.quantity,tt.quantity AS ticket_capacity,ss.capacity AS session_capacity FROM eventhub_web_registration_tickets rt JOIN eventhub_web_ticket_types tt ON tt.id=rt.ticket_type_id LEFT JOIN eventhub_web_sessions ss ON ss.id=rt.session_id WHERE rt.registration_id=?").bind(r.id).all();
    for(const ticket of reservedTickets.results||[]){
     if(ticket.ticket_capacity!==null&&ticket.ticket_capacity!==undefined){
      const other=await env.DB.prepare("SELECT COALESCE(SUM(rt.quantity),0) AS total FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r2 ON r2.id=rt.registration_id WHERE rt.ticket_type_id=? AND rt.registration_id<>? AND r2.status IN ('pending','approved')").bind(ticket.ticket_type_id,r.id).first();
      if(Number(other?.total||0)+Number(ticket.quantity)>Number(ticket.ticket_capacity))return fail("A selected ticket type no longer has enough inventory. Update the ticket selection before approving.",409);
     }
     if(ticket.session_id&&ticket.session_capacity!==null&&ticket.session_capacity!==undefined){
      const other=await env.DB.prepare("SELECT COALESCE(SUM(rt.quantity),0) AS total FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r2 ON r2.id=rt.registration_id WHERE rt.session_id=? AND rt.registration_id<>? AND r2.status IN ('pending','approved')").bind(ticket.session_id,r.id).first();
      if(Number(other?.total||0)+Number(ticket.quantity)>Number(ticket.session_capacity))return fail("A selected session no longer has enough capacity. Update the ticket selection before approving.",409);
     }
    }
    const pass="H5-"+token(9).toUpperCase(),qr=await passToken(r.id,r.event_id,env,pass),hash=await digest(qr);
    await env.DB.prepare("UPDATE eventhub_web_registrations SET status='approved',pass_code=?,qr_token_hash=?,approved_at=?,updated_at=? WHERE id=?").bind(pass,hash,now(),now(),r.id).run();
  }else await env.DB.prepare("UPDATE eventhub_web_registrations SET status='rejected',updated_at=? WHERE id=?").bind(now(),r.id).run();
  await audit(env,u.id,"registration_"+decision,"registration",r.id,{});
  const details=await env.DB.prepare("SELECT r.id,r.account_id,r.status,a.email,a.full_name,e.event_date,e.event_time,e.venue,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.id=?").bind(r.id).first();
  if(details)await sendEventNotification(env,r.id,details.account_id,"registration_update_"+details.status,{type:"registration_update",to:details.email,name:details.full_name||details.email,eventTitle:details.event_title,eventDate:details.event_date,eventTime:details.event_time,venue:details.venue,status:details.status});
  const promoted=decision==="reject"?await promoteWaitlist(env,r.event_id,u.id):0;
  return json({ok:true,status:decision==="approve"?"approved":"rejected",promoted});
 }
 const cancelMatch=path.match(/^\/api\/me\/registrations\/([0-9a-f-]+)\/cancel$/i);
 if(cancelMatch&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const r=await env.DB.prepare("SELECT r.id,r.account_id,r.status,r.event_id,e.event_date,e.event_time,e.venue,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.id=? AND r.account_id=?").bind(cancelMatch[1],u.id).first();
  if(!r)return fail("Registration not found.",404);
  if(!["pending","waitlisted","approved"].includes(r.status))return fail("This registration can no longer be cancelled.",409);
  const eventMs=Date.parse(String(r.event_date||"")+"T"+String(r.event_time||"00:00").slice(0,5)+":00+03:00");
  if(Number.isFinite(eventMs)&&eventMs<=Date.now())return fail("This event has already started.",409);
  await env.DB.prepare("UPDATE eventhub_web_registrations SET status='cancelled',pass_code=NULL,qr_token_hash=NULL,updated_at=? WHERE id=? AND account_id=?").bind(now(),r.id,u.id).run();
  await audit(env,u.id,"registration_cancelled","registration",r.id,{eventId:r.event_id});
  await sendEventNotification(env,r.id,u.id,"registration_cancelled",{type:"registration_cancelled",to:u.email,name:u.full_name||u.email,eventTitle:r.event_title,eventDate:r.event_date,eventTime:r.event_time,venue:r.venue,status:"cancelled"});
  const promoted=r.status==="waitlisted"?0:await promoteWaitlist(env,r.event_id,u.id);
  return json({ok:true,status:"cancelled",promoted,message:"Your registration was cancelled."});
 }
 if(path==="/api/admin/roles"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),email=String(b?.email||"").trim().toLowerCase(),role=String(b?.role||""),requestedEventId=b?.eventId==null?null:Number(b.eventId);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!["admin","volunteer"].includes(role))return fail("Provide an account email and a supported role.");
  if(role==="admin"&&!await isPrimaryOwner(u,env))return fail("Only the Primary Owner can assign Admin privileges.",403);
  if(role==="volunteer"&&(!Number.isInteger(requestedEventId)||requestedEventId<1))return fail("An event is required for Volunteer assignments.");
  const eventId=role==="admin"?null:requestedEventId;
  const volunteerGrant=role==="volunteer"?normalizeVolunteerAssignment(b):null;
  if(role==="volunteer"&&!volunteerGrant)return fail("Choose valid Volunteer permissions and an assignment expiry within 366 days.");
  if(role==="volunteer"&&await isPrimaryOwner(u,env)){
   if(!await primaryOwnerMfaEnabled(u,env))return fail("Primary Owner authenticator setup is required.",403);
   const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  }
  if(eventId!==null){
   const event=await env.DB.prepare("SELECT id FROM events WHERE id=? AND archived_at IS NULL").bind(eventId).first();
   if(!event)return fail("The selected event does not exist or is archived.",404);
  }
  const target=await env.DB.prepare("SELECT id FROM accounts WHERE email=? AND status='active'").bind(email).first();
  if(!target)return fail("An active account with that email was not found.",404);
  const existing=await env.DB.prepare("SELECT id,active FROM eventhub_web_roles WHERE account_id=? AND role=? AND ((event_id IS NULL AND ? IS NULL) OR event_id=?) ORDER BY active DESC,created_at DESC LIMIT 1").bind(target.id,role,eventId,eventId).first();
  const stamp=now();
  if(existing){
   if(!existing.active)await env.DB.prepare("UPDATE eventhub_web_roles SET active=1,assigned_by=?,created_at=? WHERE id=?").bind(u.id,stamp,existing.id).run();
  }else{
   await env.DB.prepare("INSERT INTO eventhub_web_roles(id,account_id,role,event_id,active,assigned_by,created_at) VALUES(?,?,?,?,1,?,?)").bind(id(),target.id,role,eventId,u.id,stamp).run();
  }
  if(eventId!==null){
   const staff=await env.DB.prepare("SELECT id FROM eventhub_web_staff WHERE event_id=? AND account_id=? AND role=?").bind(eventId,target.id,role).first();
   if(staff)await env.DB.prepare("UPDATE eventhub_web_staff SET permissions_json=?,starts_at=?,expires_at=?,updated_at=?,assigned_by=? WHERE id=?").bind(volunteerGrant.permissionsJson,volunteerGrant.startsAt,volunteerGrant.expiresAt,stamp,u.id,staff.id).run();
   else await env.DB.prepare("INSERT INTO eventhub_web_staff(id,event_id,account_id,role,assigned_by,created_at,permissions_json,starts_at,expires_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(id(),eventId,target.id,role,u.id,stamp,volunteerGrant.permissionsJson,volunteerGrant.startsAt,volunteerGrant.expiresAt,stamp).run();
  }
  await audit(env,u.id,"role_assigned","account",target.id,{email,role,eventId,reactivated:!!existing,...(volunteerGrant?{permissions:JSON.parse(volunteerGrant.permissionsJson),startsAt:volunteerGrant.startsAt,expiresAt:volunteerGrant.expiresAt}:{})});
  return json({ok:true,reactivated:!!existing,...(volunteerGrant?{volunteerAssignment:{permissions:JSON.parse(volunteerGrant.permissionsJson),startsAt:volunteerGrant.startsAt,expiresAt:volunteerGrant.expiresAt}}:{})});
 }
 if(path==="/api/admin/announcements"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null);if(!b||String(b.title_en||"").trim().length<3||String(b.body_en||"").trim().length<3)return fail("Provide an English title and message.");
  const aId=id();await env.DB.prepare("INSERT INTO eventhub_web_announcements(id,event_id,created_by,title_en,title_ru,body_en,body_ru,created_at) VALUES(?,?,?,?,?,?,?,?)").bind(aId,b.eventId?Number(b.eventId):null,u.id,String(b.title_en),String(b.title_ru||""),String(b.body_en),String(b.body_ru||""),now()).run();
  await audit(env,u.id,"announcement_created","announcement",aId);
  return json({ok:true,id:aId},201);
 }
 if(path==="/api/organizer/events"&&method==="GET"){
  return fail("The Organizer workspace has been retired. Use the Admin or Volunteer workspace.",410);
 }
 if(path==="/api/volunteer/events"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  if(!hasRole(u,["volunteer","admin","super_admin"]))return fail("Volunteer permission required.",403);
  if(isAdmin(u)){
   const all=await env.DB.prepare("SELECT e.id,e.name,e.event_date,e.event_time,e.venue,e.entry_enabled,e.proof_storage_enabled,e.exit_enabled,e.status,e.active,e.archived_at,c.title_en,c.title_ru,1 AS scanner_enabled FROM events e LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE e.status='active' AND e.active=1 AND e.archived_at IS NULL ORDER BY e.event_date").all();
   return json({ok:true,events:all.results||[]});
  }
  const stamp=now();
  const rows=await env.DB.prepare("SELECT e.id,e.name,e.event_date,e.event_time,e.venue,e.entry_enabled,e.proof_storage_enabled,e.exit_enabled,e.status,e.active,e.archived_at,c.title_en,c.title_ru,CASE WHEN EXISTS(SELECT 1 FROM json_each(s.permissions_json) WHERE value IN ('qr.entry','qr.proof','qr.exit')) THEN 1 ELSE 0 END AS scanner_enabled FROM eventhub_web_staff s JOIN events e ON e.id=s.event_id JOIN eventhub_web_roles r ON r.account_id=s.account_id AND r.event_id=s.event_id AND r.role='volunteer' AND r.active=1 LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE s.account_id=? AND s.role='volunteer' AND json_array_length(s.permissions_json)>0 AND (s.starts_at IS NULL OR s.starts_at<=?) AND (s.expires_at IS NULL OR s.expires_at>?) ORDER BY e.event_date").bind(u.id,stamp,stamp).all();
  return json({ok:true,events:rows.results||[]});
 }
 if(path==="/api/volunteer/scan"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),raw=String(b?.token||"").trim(),checkpoint=String(b?.checkpoint||"entry");if(raw.length<15||raw.length>200)return fail("Enter a valid QR token or H5 pass code.");
  const eventId=Number(b?.eventId);if(!Number.isInteger(eventId)||!["entry","proof","exit"].includes(checkpoint))return fail("Invalid event or attendance checkpoint.");
  const requiredPermission=checkpoint==="entry"?"qr.entry":checkpoint==="proof"?"qr.proof":"qr.exit";
  if(!await hasVolunteerPermission(u,eventId,requiredPermission,env))return fail("This Volunteer assignment does not include the requested QR checkpoint.",403);
  const eventFlags=await env.DB.prepare("SELECT entry_enabled,proof_storage_enabled,exit_enabled,status,active,archived_at FROM events WHERE id=?").bind(eventId).first();
  if(!eventFlags||eventFlags.status!=="active"||!eventFlags.active||eventFlags.archived_at)return fail("This event is not active for check-in.",409);
  const enabled=checkpoint==="entry"?eventFlags.entry_enabled:checkpoint==="proof"?eventFlags.proof_storage_enabled:eventFlags.exit_enabled;
  if(!enabled)return fail("This checkpoint is disabled for this event.",409);
  const passCode=normalizePassCode(raw);
  let r=null;
  if(passCode){
   r=await env.DB.prepare("SELECT id,event_id,account_id,status,pass_code FROM eventhub_web_registrations WHERE pass_code=? AND event_id=?").bind(passCode,eventId).first();
  }else{
   const signed=await verifyPass(raw,env);if(!signed||signed.eventId!==eventId)return fail("This pass is invalid.",404);
   const hash=await digest(raw);r=await env.DB.prepare("SELECT id,event_id,account_id,status,pass_code FROM eventhub_web_registrations WHERE id=? AND event_id=? AND qr_token_hash=?").bind(signed.registrationId,eventId,hash).first();
  }
  if(!r||r.status!=="approved")return fail("This pass is invalid or not approved.",404);
  try{await env.DB.prepare("INSERT INTO eventhub_web_attendance(id,registration_id,event_id,checkpoint,scanned_by,scanned_at) VALUES(?,?,?,?,?,?)").bind(id(),r.id,eventId,checkpoint,u.id,now()).run();}catch{return fail("This pass has already been scanned at this checkpoint.",409);}
  await audit(env,u.id,"attendance_scanned","registration",r.id,{eventId,checkpoint});
  return json({ok:true,passCode:r.pass_code,checkedIn:true});
 }


 const emailTemplateRoute=path.match(/^\/api\/admin\/email-templates(?:\/([0-9a-f-]{36})(?:\/(publish|rollback|test))?)?$/i);
 if(emailTemplateRoute){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const templateId=emailTemplateRoute[1]||"",operation=emailTemplateRoute[2]||"";
  const allowedKeys=new Set(["registration_confirmation","registration_update","registration_cancelled","event_reminder","feedback_invite","feedback_reminder","admin_new_registration"]);
  const canManage=async scopeEventId=>scopeEventId===null?isSuperAdmin(u):hasRole(u,["admin","super_admin"],Number(scopeEventId));
  const validateFields=b=>{
   const fields=["subject_en","subject_ru","heading_en","heading_ru","body_en","body_ru"];
   for(const field of fields){const value=String(b?.[field]||"").trim();if(!value||value.length>(field.startsWith("body")?3000:180))return false;}
   const allowedPlaceholders=new Set(["name","eventTitle","eventDate","eventTime","venue","status"]);
   for(const field of ["subject_en","subject_ru","heading_en","heading_ru","body_en","body_ru"]){
    const value=String(b[field]||"");for(const match of value.matchAll(/\{\{([^}]+)\}\}/g))if(!allowedPlaceholders.has(match[1]))return false;
    if(/<\/?[a-z][^>]*>/i.test(value))return false;
   }
   return true;
  };
  if(method==="GET"&&!templateId){
   const rows=await env.DB.prepare("SELECT t.*,e.name AS event_name FROM eventhub_web_email_templates t LEFT JOIN events e ON e.id=t.scope_event_id ORDER BY t.template_key,t.scope_event_id,t.version DESC").all();
   const visible=[];for(const row of rows.results||[])if(await canManage(row.scope_event_id))visible.push(row);
   return json({ok:true,templates:visible});
  }
  if(method==="POST"&&!templateId){
   const b=await request.json().catch(()=>null),key=String(b?.template_key||""),scope=b?.eventId==null?null:Number(b.eventId);
   if(!allowedKeys.has(key))return fail("This system template is locked or unsupported.");
   if(scope!==null&&(!Number.isInteger(scope)||scope<1))return fail("Invalid event scope.");
   if(!await canManage(scope))return fail(scope===null?"Only the Primary Owner can create global templates.":"You do not manage this event.",403);
   if(!validateFields(b))return fail("Complete both languages using plain text and approved placeholders only.");
   const cta=String(b.cta_route||"notifications");if(!["notifications","event","feedback","support"].includes(cta))return fail("Choose an approved application link.");
   const prior=await env.DB.prepare("SELECT MAX(version) AS version FROM eventhub_web_email_templates WHERE template_key=? AND ((scope_event_id IS NULL AND ? IS NULL) OR scope_event_id=?)").bind(key,scope,scope).first();
   const version=Number(prior?.version||0)+1,templateIdNew=id(),stamp=now();
   await env.DB.prepare("INSERT INTO eventhub_web_email_templates(id,template_key,version,status,scope_event_id,subject_en,subject_ru,heading_en,heading_ru,body_en,body_ru,cta_label_en,cta_label_ru,cta_route,created_by,created_at,updated_at) VALUES(?,?,?,'draft',?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(templateIdNew,key,version,scope,String(b.subject_en).trim(),String(b.subject_ru).trim(),String(b.heading_en).trim(),String(b.heading_ru).trim(),String(b.body_en).trim(),String(b.body_ru).trim(),String(b.cta_label_en||"").trim().slice(0,80),String(b.cta_label_ru||"").trim().slice(0,80),cta,u.id,stamp,stamp).run();
   await env.DB.prepare("INSERT INTO eventhub_web_email_template_audit(id,template_id,actor_account_id,action,details_json,created_at) VALUES(?,?,?,'draft_created',?,?)").bind(id(),templateIdNew,u.id,JSON.stringify({templateKey:key,version,scopeEventId:scope}),stamp).run();
   return json({ok:true,templateId:templateIdNew,version,status:"draft"},201);
  }
  if(templateId&&operation==="test"&&method==="POST"){
   if(!isSuperAdmin(u))return fail("Only the Primary Owner can send template tests.",403);
   const template=await env.DB.prepare("SELECT id,status,scope_event_id FROM eventhub_web_email_templates WHERE id=?").bind(templateId).first();
   if(!template||!["draft","published"].includes(template.status))return fail("Template version is not available for testing.",404);
   const owner=await env.DB.prepare("SELECT email,email_verified_at,preferred_language,full_name FROM accounts WHERE id=? AND status='active'").bind(u.id).first();
   if(!owner?.email||!owner.email_verified_at)return fail("A verified Primary Owner email address is required for a test send.",409);
   const cutoff=new Date(Date.now()-15*60*1000).toISOString(),recentTests=await env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_email_template_audit WHERE actor_account_id=? AND action='email_template_test_sent' AND created_at>?").bind(u.id,cutoff).first();
   if(Number(recentTests?.n||0)>=5)return fail("Template test-send limit reached. Try again later.",429);
   if(!env.EVENTHUB_INTERNAL_SECRET||!env.AUTH)return fail("Maileroo notification service is not configured.",503);
   const payload={type:"template_preview",to:owner.email,language:owner.preferred_language||"en",name:owner.full_name||"EventHub owner",eventTitle:"Sample Event",eventDate:"20 December 2026",eventTime:"18:00",venue:"Hostel 5",status:"approved",eventId:template.scope_event_id||null,previewTemplateId:template.id};
   const body=JSON.stringify(payload),key=await crypto.subtle.importKey("raw",encoder.encode(env.EVENTHUB_INTERNAL_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
   const signature=b64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(body))));
   const response=await env.AUTH.fetch(new Request("https://eventhub-vk.internal/auth/internal/notify",{method:"POST",headers:{"Content-Type":"application/json","X-EventHub-Signature":signature},body}));
   const result=await response.json().catch(()=>({}));
   if(!response.ok||result.ok!==true)return fail(result.message||"Maileroo did not accept the template test.",502);
   await audit(env,u.id,"email_template_test_sent","email_template",template.id,{version:template.version,recipient:"verified_owner"});
   return json({ok:true,status:"provider_accepted",recipient:owner.email,message:"Mail provider accepted the test message. Inbox delivery is not confirmed by this response."});
  }
  if(templateId&&operation==="publish"&&method==="POST"){
   const row=await env.DB.prepare("SELECT * FROM eventhub_web_email_templates WHERE id=?").bind(templateId).first();if(!row)return fail("Template not found.",404);
   if(!await canManage(row.scope_event_id))return fail("Template permission required.",403);
   if(row.status!=="draft")return fail("Only a draft template can be published.",409);
   const stamp=now();
   await env.DB.batch([
    env.DB.prepare("UPDATE eventhub_web_email_templates SET status='retired',updated_at=? WHERE template_key=? AND ((scope_event_id IS NULL AND ? IS NULL) OR scope_event_id=?) AND status='published'").bind(stamp,row.template_key,row.scope_event_id,row.scope_event_id),
    env.DB.prepare("UPDATE eventhub_web_email_templates SET status='published',published_by=?,published_at=?,updated_at=? WHERE id=? AND status='draft'").bind(u.id,stamp,stamp,row.id)
   ]);
   await env.DB.prepare("INSERT INTO eventhub_web_email_template_audit(id,template_id,actor_account_id,action,details_json,created_at) VALUES(?,?,?,'published',?,?)").bind(id(),row.id,u.id,JSON.stringify({version:row.version}),stamp).run();
   await audit(env,u.id,"email_template_published","email_template",row.id,{templateKey:row.template_key,version:row.version,scopeEventId:row.scope_event_id});
   return json({ok:true,status:"published",version:row.version});
  }
  if(templateId&&operation==="rollback"&&method==="POST"){
   if(!isSuperAdmin(u))return fail("Only the Primary Owner can roll back global email templates.",403);
   const source=await env.DB.prepare("SELECT * FROM eventhub_web_email_templates WHERE id=? AND status='retired'").bind(templateId).first();if(!source)return fail("A retired template version is required for rollback.",404);
   const latest=await env.DB.prepare("SELECT MAX(version) AS version FROM eventhub_web_email_templates WHERE template_key=? AND scope_event_id IS NULL").bind(source.template_key).first();
   const version=Number(latest?.version||0)+1,copyId=id(),stamp=now();
   await env.DB.batch([
    env.DB.prepare("UPDATE eventhub_web_email_templates SET status='retired',updated_at=? WHERE template_key=? AND scope_event_id IS NULL AND status='published'").bind(stamp,source.template_key),
    env.DB.prepare("INSERT INTO eventhub_web_email_templates(id,template_key,version,status,scope_event_id,subject_en,subject_ru,heading_en,heading_ru,body_en,body_ru,cta_label_en,cta_label_ru,cta_route,created_by,published_by,created_at,updated_at,published_at) VALUES(?,?,?,'published',NULL,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(copyId,source.template_key,version,source.subject_en,source.subject_ru,source.heading_en,source.heading_ru,source.body_en,source.body_ru,source.cta_label_en,source.cta_label_ru,source.cta_route,u.id,u.id,stamp,stamp,stamp),
    env.DB.prepare("INSERT INTO eventhub_web_email_template_audit(id,template_id,actor_account_id,action,details_json,created_at) VALUES(?,?,?,'rollback_published',?,?)").bind(id(),copyId,u.id,JSON.stringify({sourceTemplateId:source.id,sourceVersion:source.version,newVersion:version}),stamp)
   ]);
   await audit(env,u.id,"email_template_rolled_back","email_template",copyId,{sourceTemplateId:source.id,version});
   return json({ok:true,status:"published",version,templateId:copyId});
  }
  if(templateId&&method==="PATCH"){
   const row=await env.DB.prepare("SELECT * FROM eventhub_web_email_templates WHERE id=?").bind(templateId).first();if(!row)return fail("Template not found.",404);
   if(!await canManage(row.scope_event_id))return fail("Template permission required.",403);if(row.status!=="draft")return fail("Published templates are immutable. Create a new draft version.",409);
   const b=await request.json().catch(()=>null);if(!b||!validateFields(b))return fail("Complete both languages using plain text and approved placeholders only.");
   const cta=String(b.cta_route||row.cta_route);if(!["notifications","event","feedback","support"].includes(cta))return fail("Choose an approved application link.");
   const stamp=now();await env.DB.prepare("UPDATE eventhub_web_email_templates SET subject_en=?,subject_ru=?,heading_en=?,heading_ru=?,body_en=?,body_ru=?,cta_label_en=?,cta_label_ru=?,cta_route=?,updated_at=? WHERE id=? AND status='draft'").bind(String(b.subject_en).trim(),String(b.subject_ru).trim(),String(b.heading_en).trim(),String(b.heading_ru).trim(),String(b.body_en).trim(),String(b.body_ru).trim(),String(b.cta_label_en||"").trim().slice(0,80),String(b.cta_label_ru||"").trim().slice(0,80),cta,stamp,row.id).run();
   await env.DB.prepare("INSERT INTO eventhub_web_email_template_audit(id,template_id,actor_account_id,action,details_json,created_at) VALUES(?,?,?,'draft_updated','{}',?)").bind(id(),row.id,u.id,stamp).run();
   return json({ok:true,status:"draft"});
  }
  return fail("Template operation not found.",404);
 }
 const adminEventMediaMatch=path.match(/^\/api\/admin\/events\/(\d+)\/media$/);
 if(adminEventMediaMatch&&(method==="GET"||method==="POST")){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const eventId=Number(adminEventMediaMatch[1]);if(!hasRole(u,["admin","super_admin"],eventId))return fail("Event administrator permission required.",403);
  const event=await eventById(env,eventId,false);if(!event||event.archived_at)return fail("Event not found or archived.",404);
  if(method==="GET"){
   const rows=await env.DB.prepare("SELECT m.id,m.object_id,m.sort_order,m.is_cover,m.alt_en,m.alt_ru,m.caption_en,m.caption_ru,m.created_at,o.original_filename,o.content_type,o.size_bytes,o.status FROM eventhub_web_event_media m JOIN eventhub_web_storage_objects o ON o.id=m.object_id WHERE m.event_id=? ORDER BY m.sort_order,m.created_at").bind(eventId).all();
   return json({ok:true,eventId,media:rows.results||[]});
  }
  const b=await request.json().catch(()=>null),objectId=String(b?.objectId||"");if(!/^[0-9a-f-]{36}$/i.test(objectId))return fail("A valid uploaded image is required.");
  const object=await storageObject(env,objectId);if(!object||object.status!=="active"||object.purpose!=="event_image"||Number(object.event_id)!==eventId||object.owner_account_id!==u.id)return fail("Uploaded image is not available for this event.",403);
  const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_event_media WHERE event_id=?").bind(eventId).first();if(Number(count?.n||0)>=20)return fail("An event can contain at most 20 photos.",409);
  const altEn=String(b.alt_en||"").trim().slice(0,250),altRu=String(b.alt_ru||"").trim().slice(0,250),captionEn=String(b.caption_en||"").trim().slice(0,500),captionRu=String(b.caption_ru||"").trim().slice(0,500);
  if(!altEn||!altRu)return fail("Provide accessible image descriptions in English and Russian.");
  const mediaId=id(),stamp=now(),sortOrder=Number(count?.n||0),makeCover=!!b.is_cover||sortOrder===0;
  try{
   const inserted=await env.DB.prepare("INSERT INTO eventhub_web_event_media(id,event_id,object_id,sort_order,is_cover,alt_en,alt_ru,caption_en,caption_ru,created_by,created_at,updated_at) SELECT ?,?,?,?,0,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM eventhub_web_event_media WHERE event_id=?)<20").bind(mediaId,eventId,objectId,sortOrder,altEn,altRu,captionEn,captionRu,u.id,stamp,stamp,eventId).run();
   if(Number(inserted?.meta?.changes||0)!==1)return fail("An event can contain at most 20 photos.",409);
   if(makeCover)await env.DB.batch([
    env.DB.prepare("UPDATE eventhub_web_event_media SET is_cover=0,updated_at=? WHERE event_id=?").bind(stamp,eventId),
    env.DB.prepare("UPDATE eventhub_web_event_media SET is_cover=1,updated_at=? WHERE id=?").bind(stamp,mediaId)
   ]);
  }catch{return fail("This image is already attached or the gallery could not be updated.",409);}
  await audit(env,u.id,"event_media_attached","event_media",mediaId,{eventId,objectId,isCover:makeCover});return json({ok:true,mediaId,isCover:makeCover},201);
 }
 const adminEventMediaFileMatch=path.match(/^\/api\/admin\/event-media\/([0-9a-f-]{36})\/file$/i);
 if(adminEventMediaFileMatch&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const row=await env.DB.prepare("SELECT m.event_id,o.object_key,o.content_type,o.size_bytes,o.status FROM eventhub_web_event_media m JOIN eventhub_web_storage_objects o ON o.id=m.object_id WHERE m.id=?").bind(adminEventMediaFileMatch[1]).first();
  if(!row||row.status!=="active")return fail("Event photo not found.",404);
  if(!hasRole(u,["admin","super_admin"],Number(row.event_id)))return fail("Event administrator permission required.",403);
  const adminGetUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:900});
  // Same redirect as the public photo route: streaming through Cloudflare is cut in Russia.
  return new Response(null,{status:302,headers:{"Location":adminGetUrl,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }
 const eventMediaItemMatch=path.match(/^\/api\/admin\/event-media\/([0-9a-f-]{36})$/i);
 if(eventMediaItemMatch&&(method==="PATCH"||method==="DELETE")){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const row=await env.DB.prepare("SELECT m.*,o.object_key,o.status AS object_status,o.purpose,o.event_id AS object_event_id FROM eventhub_web_event_media m JOIN eventhub_web_storage_objects o ON o.id=m.object_id WHERE m.id=?").bind(eventMediaItemMatch[1]).first();
  if(!row)return fail("Event photo not found.",404);if(!hasRole(u,["admin","super_admin"],Number(row.event_id)))return fail("Event administrator permission required.",403);
  if(method==="PATCH"){
   const b=await request.json().catch(()=>null);if(!b)return fail("Invalid photo settings.");const order=Number(b.sort_order);if(!Number.isInteger(order)||order<0||order>19)return fail("Photo order must be between 0 and 19.");
   const altEn=String(b.alt_en??row.alt_en).trim().slice(0,250),altRu=String(b.alt_ru??row.alt_ru).trim().slice(0,250),captionEn=String(b.caption_en??row.caption_en).trim().slice(0,500),captionRu=String(b.caption_ru??row.caption_ru).trim().slice(0,500);if(!altEn||!altRu)return fail("Both accessible image descriptions are required.");
   const stamp=now(),makeCover=!!b.is_cover,statements=[];if(makeCover)statements.push(env.DB.prepare("UPDATE eventhub_web_event_media SET is_cover=0,updated_at=? WHERE event_id=?").bind(stamp,row.event_id));
   statements.push(env.DB.prepare("UPDATE eventhub_web_event_media SET sort_order=?,is_cover=?,alt_en=?,alt_ru=?,caption_en=?,caption_ru=?,updated_at=? WHERE id=?").bind(order,makeCover?1:Number(row.is_cover),altEn,altRu,captionEn,captionRu,stamp,row.id));
   await env.DB.batch(statements);
   await audit(env,u.id,"event_media_updated","event_media",row.id,{eventId:row.event_id,sortOrder:order,isCover:makeCover||!!row.is_cover});return json({ok:true});
  }
  const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:row.object_key,expiresIn:120}),removed=await fetch(deleteUrl,{method:"DELETE"});if(!removed.ok&&removed.status!==404)return fail("Storage provider could not delete the image. Gallery record was preserved.",502);
  const stamp=now();await env.DB.batch([env.DB.prepare("DELETE FROM eventhub_web_event_media WHERE id=?").bind(row.id),env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='deleted',deleted_at=?,updated_at=? WHERE id=?").bind(stamp,stamp,row.object_id)]);
  await audit(env,u.id,"event_media_deleted","event_media",row.id,{eventId:row.event_id,objectId:row.object_id});return json({ok:true,deleted:true});
 }
 const adminEventMatch=path.match(/^\/api\/admin\/events\/(\d+)$/);
 if(adminEventMatch&&method==="PATCH"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const eventId=Number(adminEventMatch[1]),existing=await eventById(env,eventId,false);
  if(!existing||existing.archived_at)return fail("Event not found or archived.",404);
  const b=await request.json().catch(()=>null);if(!b)return fail("Invalid event details.");
  const titleEn=String(b.title_en??existing.title_en??existing.name??"").trim(),titleRu=String(b.title_ru??existing.title_ru??"").trim();
  const descriptionEn=String(b.description_en??existing.description_en??existing.description??""),descriptionRu=String(b.description_ru??existing.description_ru??"");
  const date=String(b.event_date??existing.event_date??"").trim(),time=String(b.event_time??existing.event_time??"").trim(),venue=String(b.venue??existing.venue??"").trim();
  if(titleEn.length<3||titleEn.length>160||titleRu.length>160||descriptionEn.length>12000||descriptionRu.length>12000||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||venue.length<2||venue.length>250)return fail("Provide valid titles, descriptions, future date, time and venue.");
  const eventTime=Date.parse(date+"T"+time+":00");if(!Number.isFinite(eventTime)||eventTime<=Date.now())return fail("Event date and time must be in the future.");
  const schema=b.registration_schema===undefined?parseJson(existing.registration_schema,[]):b.registration_schema;
  if(!Array.isArray(schema)||schema.length>30)return fail("Registration schema must contain at most 30 fields.");
  const keys=new Set();
  for(const field of schema){
   if(!field||typeof field!=="object"||!/^[a-z][a-z0-9_]{1,39}$/.test(String(field.key||""))||keys.has(field.key)||String(field.label||"").trim().length>120||!["text","email","tel","number","select","textarea","date"].includes(String(field.type||"text"))||(field.options!==undefined&&(!Array.isArray(field.options)||field.options.length>40||field.options.some(x=>typeof x!=="string"||x.length>120))))return fail("One or more registration fields are invalid.");
   keys.add(field.key);
  }
  const capRaw=b.capacity===undefined?existing.capacity:b.capacity,capacity=capRaw===""||capRaw===null?null:Number(capRaw);
  if(capacity!==null&&(!Number.isInteger(capacity)||capacity<1||capacity>50000))return fail("Capacity must be blank or an integer from 1 to 50,000.");
  const paymentMode=String(b.payment_mode??existing.payment_mode??"free");
  if(!["free","manual"].includes(paymentMode))return fail("Only free and manual-payment events are supported. Online payments are not configured.");
  const registrationOpen=b.registration_open===undefined?Number(existing.registration_open||0):b.registration_open?1:0;
  const categoryRaw=String(b.category??existing.category??"other").trim().toLowerCase();
  if(b.category!==undefined&&!["social","sports","cultural","workshops","academic","other"].includes(categoryRaw))return fail("Choose one of the supported event categories.");
  const category=["social","sports","cultural","workshops","academic","other"].includes(categoryRaw)?categoryRaw:"other";
  const paymentEn=String(b.payment_instructions_en??existing.payment_instructions_en??"").slice(0,2000),paymentRu=String(b.payment_instructions_ru??existing.payment_instructions_ru??"").slice(0,2000),stamp=now();
  await env.DB.batch([
   env.DB.prepare("UPDATE events SET name=?,description=?,event_date=?,event_time=?,venue=?,registration_schema=?,registration_open=?,entry_enabled=?,proof_storage_enabled=?,exit_enabled=? WHERE id=? AND archived_at IS NULL").bind(titleEn,descriptionEn,date,time,venue,JSON.stringify(schema),registrationOpen,b.entry_enabled===undefined?Number(existing.entry_enabled!==0):b.entry_enabled?1:0,b.proof_storage_enabled===undefined?Number(existing.proof_storage_enabled!==0):b.proof_storage_enabled?1:0,b.exit_enabled===undefined?Number(existing.exit_enabled!==0):b.exit_enabled?1:0,eventId),
   env.DB.prepare("INSERT INTO eventhub_web_event_content(event_id,title_en,title_ru,description_en,description_ru,category,capacity,payment_mode,payment_instructions_en,payment_instructions_ru,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(event_id) DO UPDATE SET title_en=excluded.title_en,title_ru=excluded.title_ru,description_en=excluded.description_en,description_ru=excluded.description_ru,category=excluded.category,capacity=excluded.capacity,payment_mode=excluded.payment_mode,payment_instructions_en=excluded.payment_instructions_en,payment_instructions_ru=excluded.payment_instructions_ru,updated_at=excluded.updated_at").bind(eventId,titleEn,titleRu,descriptionEn,descriptionRu,category,capacity,paymentMode,paymentEn,paymentRu,stamp)
  ]);
  await audit(env,u.id,"event_updated","event",eventId,{titleEn,registrationOpen});
  return json({ok:true,eventId,status:existing.status});
 }
 const archiveEventMatch=path.match(/^\/api\/admin\/events\/(\d+)\/archive$/);
 if(archiveEventMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const eventId=Number(archiveEventMatch[1]),event=await eventById(env,eventId,false);if(!event)return fail("Event not found.",404);
  if(event.archived_at)return json({ok:true,status:"archived"});
  await env.DB.prepare("UPDATE events SET status='archived',active=0,registration_open=0,archived_at=? WHERE id=? AND archived_at IS NULL").bind(now(),eventId).run();
  await audit(env,u.id,"event_archived","event",eventId);
  return json({ok:true,status:"archived"});
 }
 if(path==="/api/admin/announcements"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rows=await env.DB.prepare("SELECT a.id,a.event_id,a.title_en,a.title_ru,a.body_en,a.body_ru,a.active,a.created_at,e.name AS event_name FROM eventhub_web_announcements a LEFT JOIN events e ON e.id=a.event_id ORDER BY a.created_at DESC LIMIT 200").all();
  return json({ok:true,announcements:rows.results||[]});
 }

 // --- Admin Support Inbox: global Admin/Super Admin access only ---
 if(path==="/api/admin/support"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const status=url.searchParams.get("status")||"",priority=url.searchParams.get("priority")||"";
  if(status&&!["open","in_progress","waiting_guest","resolved","closed"].includes(status))return fail("Invalid support status.");
  if(priority&&!["normal","important","urgent"].includes(priority))return fail("Invalid support priority.");
  const clauses=[],params=[];if(status){clauses.push("t.status=?");params.push(status);}if(priority){clauses.push("t.priority=?");params.push(priority);}
  const where=clauses.length?"WHERE "+clauses.join(" AND "):"";
  const rows=await env.DB.prepare("SELECT t.id,t.reference_code,t.subject,t.category,t.priority,t.status,t.assigned_to,t.created_at,t.updated_at,t.last_message_at,t.sla_due_at,t.sla_paused_at,t.first_response_at,t.resolved_at,t.closed_at,t.guest_rating,a.full_name AS guest_name,a.email AS guest_email,assignee.full_name AS assignee_name,assignee.email AS assignee_email FROM eventhub_support_threads t JOIN accounts a ON a.id=t.account_id LEFT JOIN accounts assignee ON assignee.id=t.assigned_to "+where+" ORDER BY CASE t.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 WHEN 'waiting_guest' THEN 2 ELSE 3 END,CASE t.priority WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END,t.created_at ASC LIMIT 500").bind(...params).all();
  return json({ok:true,threads:rows.results||[]});
 }
 if(path==="/api/admin/support/settings"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const settings=await supportSettings(env);return json({ok:true,settings});
 }
 if(path==="/api/admin/support/settings"&&method==="PATCH"){
  const u=await requireSuperAdmin(request,env);if(!u)return fail("Super Admin permission required.",403);
  const b=await request.json().catch(()=>null);if(!b)return fail("Invalid support settings.");
  const hours={normal:Number(b.normal_sla_hours),important:Number(b.important_sla_hours),urgent:Number(b.urgent_sla_hours)};
  if(Object.values(hours).some(v=>!Number.isInteger(v)||v<1||v>720))return fail("Each SLA target must be an integer from 1 to 720 hours.");
  const timezone=String(b.support_timezone||"Europe/Moscow").trim();
  try{new Intl.DateTimeFormat("en-US",{timeZone:timezone}).format(new Date());}catch{return fail("Choose a valid IANA timezone.");}
  let requestedHours,requestedClosures;
  try{requestedHours=JSON.parse(String(b.business_hours_json||""));}catch{return fail("Business hours must be valid JSON.");}
  if(!requestedHours||typeof requestedHours!=="object"||Array.isArray(requestedHours))return fail("Business hours must be an object keyed by weekday 1 (Monday) through 7 (Sunday).");
  const businessHours={},clock=/^([01]\d|2[0-3]):([0-5]\d)$/;
  let openDays=0;
  for(let day=1;day<=7;day++){
   const slot=requestedHours[String(day)];
   if(slot===null||slot===undefined){businessHours[String(day)]=null;continue;}
   if(!slot||typeof slot!=="object"||Array.isArray(slot))return fail("Each business day must be null or contain open and close times.");
   const open=String(slot.open||""),close=String(slot.close||"");
   if(!clock.test(open)||!clock.test(close))return fail("Business hours must use HH:MM 24-hour times.");
   const minutes=value=>Number(value.slice(0,2))*60+Number(value.slice(3,5));
   if(minutes(close)<=minutes(open))return fail("Each business-day closing time must be after its opening time.");
   businessHours[String(day)]={open,close};openDays++;
  }
  if(!openDays)return fail("At least one business day must be configured.");
  try{requestedClosures=JSON.parse(String(b.closures_json||"[]"));}catch{return fail("Closure dates must be a valid JSON array.");}
  if(!Array.isArray(requestedClosures)||requestedClosures.length>1000)return fail("Provide no more than 1,000 closure dates in a JSON array.");
  const closures=[...new Set(requestedClosures.map(String))];
  for(const date of closures){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return fail("Each closure must be a calendar date in YYYY-MM-DD format.");
   const parsed=new Date(date+"T00:00:00Z");
   if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)return fail("Each closure must be a valid calendar date.");
  }
  const stamp=now();
  await env.DB.prepare("UPDATE eventhub_support_settings SET normal_sla_hours=?,important_sla_hours=?,urgent_sla_hours=?,support_timezone=?,business_hours_json=?,closures_json=?,updated_by=?,updated_at=? WHERE id='default'").bind(hours.normal,hours.important,hours.urgent,timezone,JSON.stringify(businessHours),JSON.stringify(closures),u.id,stamp).run();
  await audit(env,u.id,"support_settings_updated","support_settings","default",{...hours,timezone,businessHours,closureCount:closures.length});
  return json({ok:true,settings:await supportSettings(env)});
 }
const adminSupportThreadMatch=path.match(/^\/api\/admin\/support\/([0-9a-f-]{36})$/i);
 if(adminSupportThreadMatch&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const thread=await env.DB.prepare("SELECT t.*,a.full_name AS guest_name,a.email AS guest_email,assignee.full_name AS assignee_name,assignee.email AS assignee_email FROM eventhub_support_threads t JOIN accounts a ON a.id=t.account_id LEFT JOIN accounts assignee ON assignee.id=t.assigned_to WHERE t.id=?").bind(adminSupportThreadMatch[1]).first();
  if(!thread)return fail("Support request not found.",404);
  const rows=await env.DB.prepare("SELECT m.id,m.sender_kind,m.sender_account_id,m.body,m.internal_only,m.created_at,a.full_name AS sender_name,a.email AS sender_email FROM eventhub_support_messages m LEFT JOIN accounts a ON a.id=m.sender_account_id WHERE m.thread_id=? ORDER BY m.created_at,m.id").bind(thread.id).all();
  const history=await env.DB.prepare("SELECT h.previous_assignee,h.new_assignee,h.reason,h.created_at,actor.full_name AS changed_by_name,old.email AS previous_email,new.email AS new_email FROM eventhub_support_assignment_history h JOIN accounts actor ON actor.id=h.changed_by LEFT JOIN accounts old ON old.id=h.previous_assignee LEFT JOIN accounts new ON new.id=h.new_assignee WHERE h.thread_id=? ORDER BY h.created_at DESC LIMIT 50").bind(thread.id).all();
  const attachments=await env.DB.prepare("SELECT x.id,x.file_name,x.mime_type,x.size_bytes,x.internal_only,x.scan_status,x.created_at,u.full_name AS uploaded_by_name FROM eventhub_support_attachments x JOIN accounts u ON u.id=x.uploaded_by_account_id WHERE x.thread_id=? ORDER BY x.created_at,x.id").bind(thread.id).all();
  return json({ok:true,thread,messages:rows.results||[],assignmentHistory:history.results||[],attachments:attachments.results||[]});
 }
 const adminSupportAssignMatch=path.match(/^\/api\/admin\/support\/([0-9a-f-]{36})\/assign$/i);
 if(adminSupportAssignMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),targetId=String(b?.accountId||u.id),reason=String(b?.reason||"").trim().slice(0,300);
  if(targetId!==u.id&&!isSuperAdmin(u))return fail("Only a Super Admin can assign a support request to another administrator.",403);
  const target=await env.DB.prepare("SELECT a.id FROM accounts a JOIN eventhub_web_roles r ON r.account_id=a.id WHERE a.id=? AND a.status='active' AND r.active=1 AND r.event_id IS NULL AND r.role IN ('admin','super_admin') LIMIT 1").bind(targetId).first();
  if(!target)return fail("The selected assignee is not an active platform administrator.",400);
  const thread=await env.DB.prepare("SELECT id,reference_code,subject,assigned_to,status FROM eventhub_support_threads WHERE id=?").bind(adminSupportAssignMatch[1]).first();
  if(!thread)return fail("Support request not found.",404);
  if(thread.assigned_to&&thread.assigned_to!==u.id&&targetId===u.id&&!isSuperAdmin(u))return fail("Only a Super Admin can take a support request assigned to another administrator.",403);
  const stamp=now();
  await env.DB.batch([
   env.DB.prepare("UPDATE eventhub_support_threads SET assigned_to=?,status=CASE WHEN status='open' THEN 'in_progress' ELSE status END,updated_at=? WHERE id=?").bind(targetId,stamp,thread.id),
   env.DB.prepare("INSERT INTO eventhub_support_assignment_history(id,thread_id,previous_assignee,new_assignee,changed_by,reason,created_at) VALUES(?,?,?,?,?,?,?)").bind(id(),thread.id,thread.assigned_to,targetId,u.id,reason,stamp)
  ]);
  await audit(env,u.id,"support_request_assigned","support_thread",thread.id,{previousAssignee:thread.assigned_to||null,newAssignee:targetId,reason});
  if(targetId!==u.id){
   await supportInbox(env,targetId,"support_assigned","Support request assigned to you",thread.reference_code+" · "+thread.subject,"/admin/support/"+thread.id,"support-assigned:"+thread.id+":"+stamp);
   await queueSupportEmail(env,{threadId:thread.id,recipientAccountId:targetId,notificationType:"assigned",audience:"admin",dedupeKey:"support-assigned-email:"+thread.id+":"+targetId+":"+stamp});
  }
  await processSupportEmailOutbox(env,20);
  return json({ok:true,assignedTo:targetId});
 }
 const adminSupportReplyMatch=path.match(/^\/api\/admin\/support\/([0-9a-f-]{36})\/reply$/i);
 if(adminSupportReplyMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),body=String(b?.message||"").trim(),internalOnly=b?.internalOnly===true;
  if(body.length<1||body.length>5000)return fail("Enter a reply of 1 to 5,000 characters.");
  const thread=await env.DB.prepare("SELECT id,reference_code,subject,account_id,status,first_response_at,sla_due_at,sla_paused_at,sla_remaining_ms FROM eventhub_support_threads WHERE id=?").bind(adminSupportReplyMatch[1]).first();
  if(!thread)return fail("Support request not found.",404);
  if(thread.status==="closed")return fail("This support request is closed. Reopen it before replying.",409);
  const stamp=now(),messageId=id();
  const slaSettings=await supportSettings(env);
  const pausedAt=internalOnly?thread.sla_paused_at:(thread.sla_paused_at||stamp);
  const remaining=internalOnly?thread.sla_remaining_ms:(thread.sla_paused_at?thread.sla_remaining_ms:await supportBusinessMillisecondsBetween(Date.now(),Date.parse(thread.sla_due_at),slaSettings));
  await env.DB.batch([
   env.DB.prepare("INSERT INTO eventhub_support_messages(id,thread_id,sender_account_id,sender_kind,body,internal_only,channel,created_at) VALUES(?,?,?,'admin',?,?,'web',?)").bind(messageId,thread.id,u.id,body,internalOnly?1:0,stamp),
   env.DB.prepare("UPDATE eventhub_support_threads SET first_response_at=CASE WHEN ?=0 THEN COALESCE(first_response_at,?) ELSE first_response_at END,status=CASE WHEN ?=0 THEN 'waiting_guest' ELSE status END,sla_paused_at=?,sla_remaining_ms=?,last_message_at=?,updated_at=? WHERE id=?").bind(internalOnly?1:0,stamp,internalOnly?1:0,pausedAt,remaining,stamp,stamp,thread.id)
  ]);
  if(!internalOnly){
   await supportInbox(env,thread.account_id,"support_reply","KSMU Hostel 5 Support replied",thread.reference_code+" · "+thread.subject,"/me/support/"+thread.id,"support-reply:"+messageId);
   await queueSupportEmail(env,{threadId:thread.id,messageId,recipientAccountId:thread.account_id,notificationType:"admin_reply",audience:"guest",message:body,dedupeKey:"support-admin-reply-email:"+messageId});
  }
  if(!internalOnly&&!thread.sla_paused_at)await audit(env,u.id,"support_sla_paused","support_thread",thread.id,{remainingBusinessMs:remaining,reason:"public_admin_reply_waiting_for_guest"});
  await audit(env,u.id,internalOnly?"support_internal_note_added":"support_admin_replied","support_thread",thread.id,{messageId});
  if(!internalOnly)await processSupportEmailOutbox(env,20);
  return json({ok:true,internalOnly});
 }
 const adminSupportStatusMatch=path.match(/^\/api\/admin\/support\/([0-9a-f-]{36})\/status$/i);
 if(adminSupportStatusMatch&&method==="PATCH"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),status=String(b?.status||""),requestedPriority=b?.priority===undefined?null:String(b.priority);
  if(!["open","in_progress","waiting_guest","resolved","closed"].includes(status))return fail("Invalid support status.");
  if(requestedPriority!==null&&!["normal","important","urgent"].includes(requestedPriority))return fail("Invalid support priority.");
  const thread=await env.DB.prepare("SELECT id,reference_code,subject,account_id,priority,status,assigned_to,sla_due_at,sla_paused_at,sla_remaining_ms FROM eventhub_support_threads WHERE id=?").bind(adminSupportStatusMatch[1]).first();
  if(!thread)return fail("Support request not found.",404);
  const stamp=now(),nextPriority=requestedPriority||thread.priority,settings=await supportSettings(env);
  let due=thread.sla_due_at,pausedAt=thread.sla_paused_at,remaining=thread.sla_remaining_ms,resumedBusinessMs=0,pausedBusinessMs=0;
  if(status==="waiting_guest"&&!pausedAt){
   const last=await env.DB.prepare("SELECT sender_kind,internal_only FROM eventhub_support_messages WHERE thread_id=? ORDER BY created_at DESC,id DESC LIMIT 1").bind(thread.id).first();
   if(last?.sender_kind!=="admin"||Number(last?.internal_only)!==0)return fail("SLA can pause only after a public Admin reply that is waiting for the Guest.",409);
   pausedBusinessMs=await supportBusinessMillisecondsBetween(Date.now(),Date.parse(due),settings);remaining=pausedBusinessMs;pausedAt=stamp;
  }
  else if(status!=="waiting_guest"&&pausedAt){resumedBusinessMs=Math.max(0,Number(remaining||0));due=await supportBusinessDeadline(Date.now(),resumedBusinessMs/3600000,settings);pausedAt=null;remaining=null;}
  if(requestedPriority&&requestedPriority!==thread.priority&&!pausedAt)due=await supportBusinessDeadline(Date.now(),supportPriorityHours(nextPriority,settings),settings);
  await env.DB.prepare("UPDATE eventhub_support_threads SET status=?,priority=?,sla_due_at=?,sla_paused_at=?,sla_remaining_ms=?,resolved_at=CASE WHEN ?='resolved' THEN COALESCE(resolved_at,?) ELSE NULL END,closed_at=CASE WHEN ?='closed' THEN COALESCE(closed_at,?) ELSE NULL END,updated_at=? WHERE id=?").bind(status,nextPriority,due,pausedAt,remaining,status,stamp,status,stamp,stamp,thread.id).run();
  if(pausedBusinessMs>0)await audit(env,u.id,"support_sla_paused","support_thread",thread.id,{remainingBusinessMs:pausedBusinessMs,reason:"admin_marked_waiting_guest"});
  if(resumedBusinessMs>0)await audit(env,u.id,"support_sla_resumed","support_thread",thread.id,{remainingBusinessMs:resumedBusinessMs,reason:"admin_reopened_or_guest_follow_up"});
  await audit(env,u.id,"support_status_changed","support_thread",thread.id,{previousStatus:thread.status,status,previousPriority:thread.priority,priority:nextPriority});
  if(status!==thread.status){
   await supportInbox(env,thread.account_id,"support_status","Support request status updated",thread.reference_code+" · "+status,"/me/support/"+thread.id,"support-status:"+thread.id+":"+stamp);
   await queueSupportEmail(env,{threadId:thread.id,recipientAccountId:thread.account_id,notificationType:"status_changed",audience:"guest",dedupeKey:"support-status-email:"+thread.id+":"+stamp});
   await processSupportEmailOutbox(env,20);
  }
  return json({ok:true,status,priority:nextPriority,sla_due_at:due,sla_paused_at:pausedAt});
 }


 const adminSupportAttachmentUpload=path.match(/^\/api\/admin\/support\/([0-9a-f-]{36})\/attachments$/i);
 if(adminSupportAttachmentUpload&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const thread=await env.DB.prepare("SELECT id,status FROM eventhub_support_threads WHERE id=?").bind(adminSupportAttachmentUpload[1]).first();
  if(!thread)return fail("Support request not found.",404);
  if(thread.status==="closed")return fail("Closed support requests cannot accept new attachments.",409);
  const form=await request.clone().formData().catch(()=>null);
  const internalOnly=form?.get("internalOnly")==="true";
  return uploadSupportAttachment(request,env,thread,u,internalOnly);
 }
 const adminSupportAttachmentDownload=path.match(/^\/api\/admin\/support\/([0-9a-f-]{36})\/attachments\/([0-9a-f-]{36})$/i);
 if(adminSupportAttachmentDownload&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const row=await env.DB.prepare("SELECT * FROM eventhub_support_attachments WHERE id=? AND thread_id=?").bind(adminSupportAttachmentDownload[2],adminSupportAttachmentDownload[1]).first();
  return downloadSupportAttachment(request,env,row,true);
 }

 // --- Admin view of accountless Guest Support requests from the Help page ---
 if(path==="/api/admin/support/guest-requests"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const status=url.searchParams.get("status")||"";
  if(status&&!["open","in_progress","resolved","closed"].includes(status))return fail("Invalid guest support status.");
  const rows=status?await env.DB.prepare("SELECT id,reference_code,full_name,email,subject,category,message,status,created_at,updated_at FROM eventhub_guest_support_requests WHERE status=? ORDER BY created_at DESC LIMIT 500").bind(status).all():await env.DB.prepare("SELECT id,reference_code,full_name,email,subject,category,message,status,created_at,updated_at FROM eventhub_guest_support_requests ORDER BY CASE status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 WHEN 'resolved' THEN 2 ELSE 3 END,created_at DESC LIMIT 500").all();
  return json({ok:true,requests:rows.results||[]});
 }
 const adminGuestSupportStatusMatch=path.match(/^\/api\/admin\/support\/guest-requests\/([0-9a-f-]{36})$/i);
 if(adminGuestSupportStatusMatch&&method==="PATCH"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),status=String(b?.status||"");
  if(!["open","in_progress","resolved","closed"].includes(status))return fail("Invalid guest support status.");
  const row=await env.DB.prepare("SELECT id,reference_code,status FROM eventhub_guest_support_requests WHERE id=?").bind(adminGuestSupportStatusMatch[1]).first();
  if(!row)return fail("Guest support request not found.",404);
  const stamp=now();
  await env.DB.prepare("UPDATE eventhub_guest_support_requests SET status=?,updated_at=? WHERE id=?").bind(status,stamp,row.id).run();
  await audit(env,u.id,"guest_support_status_changed","guest_support_request",row.id,{reference:row.reference_code,previousStatus:row.status,status});
  return json({ok:true,status});
 }

 if(path==="/api/admin/audit"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const q=String(url.searchParams.get("q")||"").trim().toLowerCase().slice(0,100),actionFilter=String(url.searchParams.get("action")||"").trim().slice(0,100),from=String(url.searchParams.get("from")||"").trim(),to=String(url.searchParams.get("to")||"").trim();
  const conditions=[],params=[];
  if(q){const needle="%"+q.replace(/[%_]/g,"")+"%";conditions.push("(lower(l.action) LIKE ? OR lower(l.target_type) LIKE ? OR lower(COALESCE(l.target_id,'')) LIKE ? OR lower(COALESCE(a.email,'')) LIKE ? OR lower(COALESCE(a.full_name,'')) LIKE ? OR lower(COALESCE(l.details_json,'')) LIKE ?)");params.push(needle,needle,needle,needle,needle,needle);}
  if(actionFilter){conditions.push("l.action=?");params.push(actionFilter);}
  if(/^\d{4}-\d{2}-\d{2}$/.test(from)){conditions.push("l.created_at>=?");params.push(from+"T00:00:00.000Z");}
  if(/^\d{4}-\d{2}-\d{2}$/.test(to)){conditions.push("l.created_at<=?");params.push(to+"T23:59:59.999Z");}
  const sql="SELECT l.id,l.action,l.target_type,l.target_id,l.details_json,l.created_at,a.email,a.full_name FROM eventhub_web_audit l LEFT JOIN accounts a ON a.id=l.actor_account_id "+(conditions.length?"WHERE "+conditions.join(" AND ")+" ":"")+"ORDER BY l.created_at DESC LIMIT 1000";
  const rows=params.length?await env.DB.prepare(sql).bind(...params).all():await env.DB.prepare(sql).all();
  return json({ok:true,audit:(rows.results||[]).map(row=>({...row,details:parseJson(row.details_json,{})}))});
 }
 if(path==="/api/admin/attendance"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const raw=url.searchParams.get("eventId"),eventId=raw?Number(raw):null;
  if(raw&&(!Number.isInteger(eventId)||eventId<1))return fail("Invalid event ID.");
  const checkpoint=String(url.searchParams.get("checkpoint")||"").trim().toLowerCase(),q=String(url.searchParams.get("q")||"").trim().toLowerCase().slice(0,100);
  if(checkpoint&&!["entry","proof","exit"].includes(checkpoint))return fail("Invalid checkpoint.");
  const conditions=[],params=[];
  if(eventId){conditions.push("a.event_id=?");params.push(eventId);}
  if(checkpoint){conditions.push("a.checkpoint=?");params.push(checkpoint);}
  if(q){const needle="%"+q.replace(/[%_]/g,"")+"%";conditions.push("(lower(COALESCE(ac.full_name,'')) LIKE ? OR lower(COALESCE(ac.email,'')) LIKE ? OR lower(COALESCE(r.pass_code,'')) LIKE ?)");params.push(needle,needle,needle);}
  const sql="SELECT a.id,a.event_id,a.registration_id,a.checkpoint,a.scanned_at,r.pass_code,ac.full_name,ac.email,COALESCE(c.title_en,e.name) AS event_title,e.event_date FROM eventhub_web_attendance a JOIN eventhub_web_registrations r ON r.id=a.registration_id JOIN accounts ac ON ac.id=r.account_id JOIN events e ON e.id=a.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id "+(conditions.length?"WHERE "+conditions.join(" AND ")+" ":"")+"ORDER BY a.scanned_at DESC LIMIT 1000";
  const rows=params.length?await env.DB.prepare(sql).bind(...params).all():await env.DB.prepare(sql).all();
  let summary=null;
  if(eventId){
   const [approved,counts]=await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_registrations WHERE event_id=? AND status='approved'").bind(eventId).first(),
    env.DB.prepare("SELECT checkpoint,COUNT(*) AS scans FROM eventhub_web_attendance WHERE event_id=? GROUP BY checkpoint").bind(eventId).all()
   ]);
   const checkpoints={entry:0,proof:0,exit:0};for(const row of counts.results||[])if(row.checkpoint in checkpoints)checkpoints[row.checkpoint]=Number(row.scans||0);
   summary={eventId,registered:Number(approved?.n||0),checkpoints,totalScans:Object.values(checkpoints).reduce((n,v)=>n+v,0)};
  }
  return json({ok:true,attendance:rows.results||[],summary});
 }
 if(path==="/api/admin/attendance/reset"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),registrationId=String(b?.registrationId||"").trim(),checkpoint=String(b?.checkpoint||""),reason=String(b?.reason||"").trim().slice(0,300);
  if(!/^[0-9a-f-]{36}$/i.test(registrationId)||!["entry","proof","exit"].includes(checkpoint))return fail("Choose a valid registration and checkpoint.");
  const r=await env.DB.prepare("SELECT id,event_id FROM eventhub_web_registrations WHERE id=?").bind(registrationId).first();
  if(!r)return fail("Registration not found.",404);
  const [attendance,offline]=await env.DB.batch([
   env.DB.prepare("DELETE FROM eventhub_web_attendance WHERE registration_id=? AND event_id=? AND checkpoint=?").bind(r.id,r.event_id,checkpoint),
   env.DB.prepare("DELETE FROM eventhub_web_offline_scan_batches WHERE registration_id=? AND event_id=? AND checkpoint=?").bind(r.id,r.event_id,checkpoint)
  ]);
  const deletedAttendance=Number(attendance?.meta?.changes||0),deletedOfflineScans=Number(offline?.meta?.changes||0);
  if(!deletedAttendance&&!deletedOfflineScans)return fail("No attendance record was found for this registration and checkpoint.",404);
  await audit(env,u.id,"attendance_reset","registration",r.id,{eventId:r.event_id,checkpoint,...(reason?{reason}:{}),deletedAttendance,deletedOfflineScans});
  return json({ok:true,registrationId:r.id,eventId:r.event_id,checkpoint,deletedAttendance,deletedOfflineScans,message:"Attendance was reset. Related offline scan records were cleared."});
 }
 if(path==="/api/admin/registrations/lookup"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const q=String(url.searchParams.get("q")||"").trim().toLowerCase().slice(0,100);
  if(q.length<2)return json({ok:true,registrations:[]});
  const needle="%"+q.replace(/[%_]/g,"")+"%";
  const rows=await env.DB.prepare("SELECT r.id,r.event_id,r.status,r.pass_code,r.created_at,e.event_date,COALESCE(c.title_en,e.name) AS event_title,a.full_name,a.email,a.phone FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE lower(COALESCE(a.full_name,'')) LIKE ? OR lower(COALESCE(a.email,'')) LIKE ? OR lower(COALESCE(a.phone,'')) LIKE ? OR lower(COALESCE(r.pass_code,'')) LIKE ? OR lower(r.id) LIKE ? ORDER BY r.created_at DESC LIMIT 20").bind(needle,needle,needle,needle,needle).all();
  const registrations=[];
  for(const row of rows.results||[]){
   const scans=await env.DB.prepare("SELECT checkpoint,scanned_at FROM eventhub_web_attendance WHERE registration_id=? AND event_id=? ORDER BY scanned_at DESC").bind(row.id,row.event_id).all();
   registrations.push({...row,checkpoints:(scans.results||[]).map(s=>s.checkpoint),scans:scans.results||[]});
  }
  return json({ok:true,registrations});
 }
 const resetAllAttendanceMatch=path.match(/^\/api\/admin\/registrations\/([0-9a-f-]+)\/reset-attendance$/i);
 if(resetAllAttendanceMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),reason=String(b?.reason||"").trim().slice(0,300);
  if(reason.length<2)return fail("Enter a short reason for resetting attendance.");
  const r=await env.DB.prepare("SELECT id,event_id FROM eventhub_web_registrations WHERE id=?").bind(resetAllAttendanceMatch[1]).first();
  if(!r)return fail("Registration not found.",404);
  const [attendance,offline]=await env.DB.batch([
   env.DB.prepare("DELETE FROM eventhub_web_attendance WHERE registration_id=? AND event_id=?").bind(r.id,r.event_id),
   env.DB.prepare("DELETE FROM eventhub_web_offline_scan_batches WHERE registration_id=? AND event_id=?").bind(r.id,r.event_id)
  ]);
  const deletedAttendance=Number(attendance?.meta?.changes||0),deletedOfflineScans=Number(offline?.meta?.changes||0);
  if(!deletedAttendance&&!deletedOfflineScans)return fail("No attendance records were found for this registration.",404);
  await audit(env,u.id,"attendance_reset_all","registration",r.id,{eventId:r.event_id,reason,deletedAttendance,deletedOfflineScans});
  return json({ok:true,registrationId:r.id,eventId:r.event_id,deletedAttendance,deletedOfflineScans,message:"All attendance checkpoints were reset for this registration."});
 }
 const reissueRegistrationMatch=path.match(/^\/api\/admin\/registrations\/([0-9a-f-]+)\/reissue-pass$/i);
 if(reissueRegistrationMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),reason=String(b?.reason||"").trim().slice(0,300);
  const r=await env.DB.prepare("SELECT r.id,r.status,r.event_id,r.account_id,a.email,a.full_name,e.event_date,e.event_time,e.venue,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.id=?").bind(reissueRegistrationMatch[1]).first();
  if(!r)return fail("Registration not found.",404);
  if(r.status!=="approved")return fail("Only approved registrations have a pass that can be reissued.",409);
  const pass="H5-"+token(9).toUpperCase(),qr=await passToken(r.id,r.event_id,env,pass),hash=await digest(qr);
  await env.DB.prepare("UPDATE eventhub_web_registrations SET pass_code=?,qr_token_hash=?,updated_at=? WHERE id=? AND status='approved'").bind(pass,hash,now(),r.id).run();
  await audit(env,u.id,"registration_pass_reissued","registration",r.id,{eventId:r.event_id,...(reason?{reason}:{})});
  await sendEventNotification(env,r.id,r.account_id,"registration_pass_reissued",{type:"registration_pass_reissued",to:r.email,name:r.full_name||r.email,eventTitle:r.event_title,eventDate:r.event_date,eventTime:r.event_time,venue:r.venue,status:"approved"});
  return json({ok:true,status:"approved",passCode:pass,message:"A new pass code and QR pass have been issued. The old pass no longer works."});
 }
 const revokeRegistrationMatch=path.match(/^\/api\/admin\/registrations\/([0-9a-f-]+)\/revoke$/i);
 if(revokeRegistrationMatch&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),reason=String(b?.reason||"").trim().slice(0,300);
  const r=await env.DB.prepare("SELECT r.id,r.status,r.event_id,r.account_id,a.email,a.full_name,e.event_date,e.event_time,e.venue,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.id=?").bind(revokeRegistrationMatch[1]).first();
  if(!r)return fail("Registration not found.",404);if(r.status!=="approved")return fail("Only approved registrations have a pass that can be revoked.",409);
  await env.DB.prepare("UPDATE eventhub_web_registrations SET status='cancelled',pass_code=NULL,qr_token_hash=NULL,updated_at=? WHERE id=? AND status='approved'").bind(now(),r.id).run();
  await audit(env,u.id,"registration_pass_revoked","registration",r.id,{eventId:r.event_id,...(reason?{reason}:{})});
  await sendEventNotification(env,r.id,r.account_id,"registration_cancelled",{type:"registration_cancelled",to:r.email,name:r.full_name||r.email,eventTitle:r.event_title,eventDate:r.event_date,eventTime:r.event_time,venue:r.venue,status:"cancelled"});
  const promoted=await promoteWaitlist(env,r.event_id,u.id);
  return json({ok:true,status:"cancelled",promoted,message:"The registration and QR pass have been revoked."});
 }
 const revokeRoleMatch=path.match(/^\/api\/admin\/roles\/([0-9a-f-]+)$/i);
 if(revokeRoleMatch&&method==="DELETE"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const role=await env.DB.prepare("SELECT id,account_id,role,event_id,active FROM eventhub_web_roles WHERE id=?").bind(revokeRoleMatch[1]).first();
  if(!role||!role.active)return fail("Active role assignment not found.",404);
  if(["admin","super_admin"].includes(role.role)&&!await isPrimaryOwner(u,env))return fail("Only the Primary Owner can change Admin privileges.",403);
  if(role.role==="super_admin"){
   const remainingSuperAdmins=await env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_roles WHERE role='super_admin' AND event_id IS NULL AND active=1 AND id<>?").bind(role.id).first();
   if(Number(remainingSuperAdmins?.n||0)<1)return fail("The last active Super Admin cannot be removed.",409);
  }
  const deactivated=await env.DB.prepare("UPDATE eventhub_web_roles SET active=0 WHERE id=? AND (role<>'super_admin' OR (event_id IS NULL AND (SELECT COUNT(*) FROM eventhub_web_roles WHERE role='super_admin' AND event_id IS NULL AND active=1)>1))").bind(role.id).run();
  if(Number(deactivated?.meta?.changes||0)!==1)return fail("The last active Super Admin cannot be removed.",409);
  if(role.event_id!==null&&["organizer","volunteer"].includes(role.role)){const stillAssigned=await env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_web_roles WHERE account_id=? AND event_id=? AND role=? AND active=1").bind(role.account_id,role.event_id,role.role).first();if(Number(stillAssigned?.n||0)===0)await env.DB.prepare("DELETE FROM eventhub_web_staff WHERE event_id=? AND account_id=? AND role=?").bind(role.event_id,role.account_id,role.role).run();}
  await audit(env,u.id,"role_revoked","account",role.account_id,{role:role.role,eventId:role.event_id});
  return json({ok:true,revoked:true});
 }
 if(path==="/api/organizer/registrations"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId)||eventId<1)return fail("A valid event ID is required.");
  if(!isAdmin(u))return fail("Administrator permission required.",403);
  const rows=await env.DB.prepare("SELECT r.id,r.event_id,r.status,r.form_data_json,r.created_at,r.pass_code,a.email,a.full_name,e.event_date,e.event_time,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.event_id=? ORDER BY r.created_at DESC LIMIT 500").bind(eventId).all();
  return json({ok:true,registrations:(rows.results||[]).map(r=>({...r,form_data:parseJson(r.form_data_json,{})}))});
 }
 if(path==="/api/organizer/export/registrations.csv"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId)||eventId<1)return fail("A valid event ID is required.");
  if(!isAdmin(u))return fail("Administrator permission required.",403);
  const rows=await env.DB.prepare("SELECT r.id,r.status,r.form_data_json,r.created_at,a.email,a.full_name,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id WHERE r.event_id=? ORDER BY r.created_at DESC LIMIT 1000").bind(eventId).all();
  const cell=value=>{const raw=String(value??"").replace(/[\r\n]+/g," ");const safe=/^[\t =+\-@]/.test(raw)?"\'"+raw:raw;return '"'+safe.replace(/"/g,'""')+'"';};
  const lines=[["Registration ID","Event","Participant","Email","Status","Created","Form data"],...(rows.results||[]).map(r=>[r.id,r.event_title,r.full_name||"",r.email,r.status,r.created_at,JSON.stringify(parseJson(r.form_data_json,{}))])];
  return new Response("\uFEFF"+lines.map(row=>row.map(cell).join(",")).join("\r\n"),{status:200,headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="eventhub-event-'+eventId+'-registrations.csv"',"Cache-Control":"no-store"}});
 }
 if(path==="/api/admin/export/attendance.csv"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const raw=url.searchParams.get("eventId"),eventId=raw?Number(raw):null;
  if(raw&&(!Number.isInteger(eventId)||eventId<1))return fail("Invalid event ID.");
  const sql="SELECT a.id,a.event_id,a.checkpoint,a.scanned_at,r.pass_code,ac.full_name,ac.email,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_attendance a JOIN eventhub_web_registrations r ON r.id=a.registration_id JOIN accounts ac ON ac.id=r.account_id JOIN events e ON e.id=a.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id "+(eventId?"WHERE a.event_id=? ":"")+"ORDER BY a.scanned_at DESC LIMIT 5000";
  const rows=eventId?await env.DB.prepare(sql).bind(eventId).all():await env.DB.prepare(sql).all();
  const cell=value=>{const raw=String(value??"").replace(/[\r\n]+/g," ");const safe=/^[\t =+\-@]/.test(raw)?"'"+raw:raw;return '"'+safe.replace(/"/g,'""')+'"';};
  const lines=[["Attendance ID","Event ID","Event","Participant","Email","Pass code","Checkpoint","Scanned at"],...(rows.results||[]).map(r=>[r.id,r.event_id,r.event_title,r.full_name||"",r.email,r.pass_code,r.checkpoint,r.scanned_at])];
  return new Response("\uFEFF"+lines.map(row=>row.map(cell).join(",")).join("\r\n"),{status:200,headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="eventhub-attendance.csv"',"Cache-Control":"no-store"}});
 }
 if(path==="/api/admin/export/registrations.csv"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const raw=url.searchParams.get("eventId"),eventId=raw?Number(raw):null;if(raw&&(!Number.isInteger(eventId)||eventId<1))return fail("Invalid event ID.");
  const sql="SELECT r.id,r.event_id,r.status,r.form_data_json,r.created_at,a.email,a.full_name,COALESCE(c.title_en,e.name) AS event_title FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id JOIN events e ON e.id=r.event_id LEFT JOIN eventhub_web_event_content c ON c.event_id=e.id "+(eventId?"WHERE r.event_id=? ":"")+"ORDER BY r.created_at DESC LIMIT 5000";
  const rows=eventId?await env.DB.prepare(sql).bind(eventId).all():await env.DB.prepare(sql).all();
  const cell=value=>{const raw=String(value??"").replace(/[\r\n]+/g," ");const safe=/^[\t =+\-@]/.test(raw)?"\'"+raw:raw;return '"'+safe.replace(/"/g,'""')+'"';};
  const lines=[["Registration ID","Event ID","Event","Participant","Email","Status","Created","Form data"],...(rows.results||[]).map(r=>[r.id,r.event_id,r.event_title,r.full_name||"",r.email,r.status,r.created_at,JSON.stringify(parseJson(r.form_data_json,{}))])];
  return new Response("\uFEFF"+lines.map(row=>row.map(cell).join(",")).join("\r\n"),{status:200,headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="eventhub-registrations.csv"',"Cache-Control":"no-store"}});
 }



 // --- Account session inventory and revocation ---
 if(path==="/api/me/sessions"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rows=await env.DB.prepare("SELECT id,created_at,last_seen_at,expires_at,revoked_at FROM account_sessions WHERE account_id=? AND revoked_at IS NULL AND expires_at>? ORDER BY last_seen_at DESC LIMIT 50").bind(u.id,Math.floor(Date.now()/1000)).all();
  return json({ok:true,sessions:(rows.results||[]).map(s=>({...s,current:s.id===u.session_id}))});
 }
 const revokeSessionMatch=path.match(/^\/api\/me\/sessions\/([A-Za-z0-9_-]+)$/);
 if(revokeSessionMatch&&method==="DELETE"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const result=await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE id=? AND account_id=? AND revoked_at IS NULL").bind(now(),revokeSessionMatch[1],u.id).run();
  return json({ok:true,revoked:Number(result.meta?.changes||0)>0});
 }
 if(path==="/api/me/sessions/revoke-others"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE account_id=? AND id<>? AND revoked_at IS NULL").bind(now(),u.id,u.session_id).run();
  await audit(env,u.id,"sessions_revoked","account",u.id,{scope:"other_sessions"});
  return json({ok:true});
 }
 // --- Event platform extensions: sessions and ticket inventory ---
 if(path.match(/^\/api\/public\/events\/\d+\/(sessions|tickets)$/)&&method==="GET"){
  const eventId=Number(path.split("/")[4]),e=await eventById(env,eventId,true);if(!e)return fail("Event not found.",404);
  if(path.endsWith("/sessions")){
   const rows=await env.DB.prepare("SELECT id,title,starts_at,ends_at,capacity FROM eventhub_web_sessions WHERE event_id=? AND status='active' ORDER BY starts_at").bind(eventId).all();
   return json({ok:true,sessions:rows.results||[]});
  }
  const rows=await env.DB.prepare("SELECT t.id,t.session_id,t.name,t.description,t.price_minor,t.currency,t.quantity,t.sales_start,t.sales_end,(SELECT COALESCE(SUM(rt.quantity),0) FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r ON r.id=rt.registration_id WHERE rt.ticket_type_id=t.id AND r.status IN ('pending','approved')) AS sold,CASE WHEN t.quantity IS NULL THEN NULL ELSE MAX(0,t.quantity-(SELECT COALESCE(SUM(rt.quantity),0) FROM eventhub_web_registration_tickets rt JOIN eventhub_web_registrations r ON r.id=rt.registration_id WHERE rt.ticket_type_id=t.id AND r.status IN ('pending','approved'))) END AS quantity_remaining FROM eventhub_web_ticket_types t WHERE t.event_id=? AND t.active=1 ORDER BY t.price_minor,t.name").bind(eventId).all();
  return json({ok:true,tickets:rows.results||[]});
 }
 if(path==="/api/admin/sessions"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),title=String(b?.title||"").trim(),starts=String(b?.startsAt||""),ends=String(b?.endsAt||""),capacity=b?.capacity==null?null:Number(b.capacity);
  if(!Number.isInteger(eventId)||title.length<2||title.length>120||!Number.isFinite(Date.parse(starts))||!Number.isFinite(Date.parse(ends))||Date.parse(ends)<=Date.parse(starts)||(capacity!==null&&(!Number.isInteger(capacity)||capacity<0)))return fail("Invalid session details.");
  const event=await eventById(env,eventId);if(!event)return fail("Event not found.",404);
  const eventName=String(event.title_en||event.name||("Event #"+eventId));
  const sessionId=id(),stamp=now();
  await env.DB.prepare("INSERT INTO eventhub_web_sessions(id,event_id,title,starts_at,ends_at,capacity,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)").bind(sessionId,eventId,title,starts,ends,capacity,stamp,stamp).run();
  await audit(env,u.id,"session_created","session",sessionId,{eventId});
  return json({ok:true,session:{id:sessionId,eventId,title,startsAt:starts,endsAt:ends,capacity}},201);
 }
 if(path==="/api/admin/ticket-types"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),name=String(b?.name||"").trim(),price=Number(b?.priceMinor??0),qty=b?.quantity==null?null:Number(b.quantity),currency=String(b?.currency||"RUB").toUpperCase();
  if(!Number.isInteger(eventId)||name.length<2||name.length>100||!Number.isSafeInteger(price)||price<0||(qty!==null&&(!Number.isInteger(qty)||qty<0))||!/^[A-Z]{3}$/.test(currency))return fail("Invalid ticket type.");
  if(!await eventById(env,eventId))return fail("Event not found.",404);
  const ticketId=id(),stamp=now();
  await env.DB.prepare("INSERT INTO eventhub_web_ticket_types(id,event_id,session_id,name,description,price_minor,currency,quantity,sales_start,sales_end,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").bind(ticketId,eventId,b.sessionId||null,name,String(b.description||"").slice(0,500),price,currency,qty,b.salesStart||null,b.salesEnd||null,stamp,stamp).run();
  await audit(env,u.id,"ticket_type_created","ticket_type",ticketId,{eventId,priceMinor:price,currency});
  return json({ok:true,ticketType:{id:ticketId,eventId,name,priceMinor:price,currency,quantity:qty}},201);
 }

 if(path==="/api/admin/sessions"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId))return fail("Event ID is required.");
  const rows=await env.DB.prepare("SELECT id,event_id,title,starts_at,ends_at,capacity,status FROM eventhub_web_sessions WHERE event_id=? ORDER BY starts_at").bind(eventId).all();
  return json({ok:true,sessions:rows.results||[]});
 }
 if(path==="/api/admin/ticket-types"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId))return fail("Event ID is required.");
  const rows=await env.DB.prepare("SELECT * FROM eventhub_web_ticket_types WHERE event_id=? ORDER BY name").bind(eventId).all();
  return json({ok:true,ticketTypes:rows.results||[]});
 }
 if(path==="/api/admin/analytics"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const eventIdRaw=url.searchParams.get("eventId"),eventId=eventIdRaw?Number(eventIdRaw):null;
  if(eventIdRaw&&(!Number.isInteger(eventId)||eventId<1))return fail("Invalid event ID.");
  const where=eventId?" WHERE event_id=? ":"",bind=q=>eventId?env.DB.prepare(q).bind(eventId):env.DB.prepare(q);
  const [registrations,attendance,byStatus,byDay]=await Promise.all([
   bind("SELECT COUNT(*) AS total,COUNT(DISTINCT account_id) AS participants FROM eventhub_web_registrations"+where).first(),
   bind("SELECT checkpoint,COUNT(*) AS scans FROM eventhub_web_attendance"+where+" GROUP BY checkpoint ORDER BY checkpoint").all(),
   bind("SELECT status,COUNT(*) AS total FROM eventhub_web_registrations"+where+" GROUP BY status ORDER BY status").all(),
   bind("SELECT substr(created_at,1,10) AS day,COUNT(*) AS total FROM eventhub_web_registrations"+where+" GROUP BY day ORDER BY day DESC LIMIT 90").all()
  ]);
  return json({ok:true,analytics:{registrations:registrations||{total:0,participants:0},attendance:attendance.results||[],byStatus:byStatus.results||[],byDay:(byDay.results||[]).reverse()}});
 }
 // --- Staff invitations ---
 if(path==="/api/admin/staff/invitations"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),email=String(b?.email||"").trim().toLowerCase(),role=String(b?.role||"");
  if(!Number.isInteger(eventId)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!["volunteer"].includes(role))return fail("Provide a valid email, event and staff role.");
  if(!await eventById(env,eventId))return fail("Event not found.",404);
  const volunteerGrant=normalizeVolunteerAssignment(b);
  if(!volunteerGrant)return fail("Choose valid Volunteer permissions and an assignment expiry within 366 days.");
  if(await isPrimaryOwner(u,env)){
   if(!await primaryOwnerMfaEnabled(u,env))return fail("Primary Owner authenticator setup is required.",403);
   const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
  }
  const raw=token(32),invitationId=id(),stamp=now(),expires=new Date(Date.now()+7*86400000).toISOString();
  await env.DB.prepare("INSERT INTO eventhub_web_staff_invitations(id,event_id,invited_email,role,token_hash,invited_by,expires_at,created_at,volunteer_permissions_json,volunteer_starts_at,volunteer_expires_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
   .bind(invitationId,eventId,email,role,await digest(raw),u.id,expires,stamp,volunteerGrant.permissionsJson,volunteerGrant.startsAt,volunteerGrant.expiresAt).run();
  try{await sendAdminInvitationEmail(env,{to:email,name:email,role,eventName,invitationToken:raw});}
  catch(error){await env.DB.prepare("UPDATE eventhub_web_staff_invitations SET revoked_at=? WHERE id=? AND accepted_at IS NULL").bind(now(),invitationId).run();console.error("EventHub Volunteer invitation delivery failed:",error?.message||"unknown");return fail("Invitation email could not be delivered. Check the email service configuration and try again.",503);}
  await audit(env,u.id,"staff_invited","staff_invitation",invitationId,{eventId,role,email,permissions:JSON.parse(volunteerGrant.permissionsJson),assignmentStartsAt:volunteerGrant.startsAt,assignmentExpiresAt:volunteerGrant.expiresAt});
  return json({ok:true,invitation:{id:invitationId,email,role,eventId,expiresAt:expires,assignmentExpiresAt:volunteerGrant.expiresAt},message:"The Volunteer invitation email has been sent to the invited address."},201);
 }
 if(path==="/api/staff/invitations/accept"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),raw=String(b?.token||"");
  if(!/^[A-Za-z0-9_-]{40,60}$/.test(raw))return fail("Invalid invitation token.");
  const tokenHash=await digest(raw),lookupAt=now();
  const inv=await env.DB.prepare("SELECT * FROM eventhub_web_staff_invitations WHERE token_hash=? AND revoked_at IS NULL AND accepted_at IS NULL AND expires_at>?").bind(tokenHash,lookupAt).first();
  if(!inv){
   const managed=await env.DB.prepare("SELECT * FROM eventhub_admin_invitations WHERE token_hash=? AND revoked_at IS NULL AND accepted_at IS NULL AND expires_at>?").bind(tokenHash,lookupAt).first();
   if(!managed||String(managed.email).toLowerCase()!==String(u.email).toLowerCase())return fail("Invitation is invalid, expired or addressed to another account.",403);
   if(!["admin","volunteer"].includes(managed.role))return fail("This invitation role is not supported by the active permission model.",409);
   if((managed.role==="admin"&&managed.event_id!==null)||(managed.role==="volunteer"&&(managed.event_id===null||!Number.isInteger(Number(managed.event_id))||Number(managed.event_id)<1)))return fail("Invitation scope is invalid.",409);
   const verified=await env.DB.prepare("SELECT id,status,email_verified_at FROM accounts WHERE id=? AND lower(email)=lower(?)").bind(u.id,u.email).first();
   if(!verified||verified.status!=="active"||!verified.email_verified_at)return fail("Accepting an invitation requires an active account with a verified matching email address.",403);
   if(managed.role==="volunteer"&&managed.volunteer_expires_at&&(!Number.isFinite(Date.parse(managed.volunteer_expires_at))||Date.parse(managed.volunteer_expires_at)<=Date.now()))return fail("This Volunteer assignment window has expired. Ask the Primary Owner for a new invitation.",409);
   const consumedAt=now();
   const statements=[
    env.DB.prepare("UPDATE eventhub_admin_invitations SET accepted_by=?,accepted_at=? WHERE id=? AND token_hash=? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at>? AND lower(email)=lower(?) AND EXISTS(SELECT 1 FROM accounts WHERE id=? AND status='active' AND email_verified_at IS NOT NULL AND lower(email)=lower(?))").bind(u.id,consumedAt,managed.id,tokenHash,consumedAt,u.email,u.id,u.email),
    env.DB.prepare("UPDATE eventhub_web_roles SET active=1,assigned_by=?,created_at=? WHERE account_id=? AND role=? AND event_id IS ? AND active=0 AND EXISTS(SELECT 1 FROM eventhub_admin_invitations WHERE id=? AND accepted_by=? AND accepted_at=?)").bind(managed.invited_by,consumedAt,u.id,managed.role,managed.event_id,managed.id,u.id,consumedAt),
    env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_roles(id,account_id,role,event_id,active,assigned_by,created_at) SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM eventhub_admin_invitations WHERE id=? AND accepted_by=? AND accepted_at=?) AND NOT EXISTS(SELECT 1 FROM eventhub_web_roles WHERE account_id=? AND role=? AND event_id IS ? AND active=1)").bind(id(),u.id,managed.role,managed.event_id,1,managed.invited_by,consumedAt,managed.id,u.id,consumedAt,u.id,managed.role,managed.event_id)
   ];
   if(managed.role==="volunteer")statements.push(env.DB.prepare("INSERT INTO eventhub_web_staff(id,event_id,account_id,role,assigned_by,created_at,permissions_json,starts_at,expires_at,updated_at) SELECT ?,?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM eventhub_admin_invitations WHERE id=? AND accepted_by=? AND accepted_at=?) ON CONFLICT(event_id,account_id,role) DO UPDATE SET assigned_by=excluded.assigned_by,created_at=excluded.created_at,permissions_json=excluded.permissions_json,starts_at=excluded.starts_at,expires_at=excluded.expires_at,updated_at=excluded.updated_at").bind(id(),managed.event_id,u.id,managed.role,managed.invited_by,consumedAt,managed.volunteer_permissions_json||JSON.stringify(VOLUNTEER_PERMISSION_KEYS),managed.volunteer_starts_at||consumedAt,managed.volunteer_expires_at||new Date(Date.now()+30*86400000).toISOString(),consumedAt,managed.id,u.id,consumedAt));
   const results=await env.DB.batch(statements);
   if(!(results[0]?.meta?.changes>0))return fail("Invitation was already used, expired or revoked.",409);
   await audit(env,u.id,"admin_invitation_accepted","admin_invitation",managed.id,{role:managed.role,eventId:managed.event_id});
   await recordSecurityEvent(env,{actor:u.id,category:"admin_invitation_accepted",severity:"medium",details:{invitationId:managed.id,role:managed.role,eventId:managed.event_id}});
   return json({ok:true,eventId:managed.event_id,role:managed.role});
  }
  if(String(inv.invited_email).toLowerCase()!==String(u.email).toLowerCase())return fail("Invitation is invalid, expired or addressed to another account.",403);
  const verified=await env.DB.prepare("SELECT id,status,email_verified_at FROM accounts WHERE id=? AND lower(email)=lower(?)").bind(u.id,u.email).first();
  if(!verified||verified.status!=="active"||!verified.email_verified_at)return fail("Accepting an invitation requires an active account with a verified matching email address.",403);
  if(inv.role!=="volunteer")return fail("This legacy staff invitation is no longer valid. Ask an Admin for a new Volunteer invitation.",410);
  if(inv.volunteer_expires_at&&(!Number.isFinite(Date.parse(inv.volunteer_expires_at))||Date.parse(inv.volunteer_expires_at)<=Date.now()))return fail("This Volunteer assignment window has expired. Ask an Admin for a new invitation.",409);
  const stamp=now();
  const result=await env.DB.prepare("UPDATE eventhub_web_staff_invitations SET accepted_by=?,accepted_at=? WHERE id=? AND accepted_at IS NULL AND revoked_at IS NULL").bind(u.id,stamp,inv.id).run();
  if(!(result.meta?.changes>0))return fail("Invitation was already used.",409);
  await env.DB.batch([
   env.DB.prepare("INSERT INTO eventhub_web_roles(id,account_id,role,event_id,active,assigned_by,created_at) VALUES(?,?,?,?,1,?,?)").bind(id(),u.id,inv.role,inv.event_id,inv.invited_by,stamp),
   env.DB.prepare("INSERT INTO eventhub_web_staff(id,event_id,account_id,role,assigned_by,created_at,permissions_json,starts_at,expires_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(event_id,account_id,role) DO UPDATE SET assigned_by=excluded.assigned_by,created_at=excluded.created_at,permissions_json=excluded.permissions_json,starts_at=excluded.starts_at,expires_at=excluded.expires_at,updated_at=excluded.updated_at").bind(id(),inv.event_id,u.id,inv.role,inv.invited_by,stamp,inv.volunteer_permissions_json||JSON.stringify(VOLUNTEER_PERMISSION_KEYS),inv.volunteer_starts_at||stamp,inv.volunteer_expires_at||new Date(Date.now()+30*86400000).toISOString(),stamp)
  ]);
  await audit(env,u.id,"staff_invitation_accepted","staff_invitation",inv.id,{eventId:inv.event_id,role:inv.role});
  return json({ok:true,eventId:inv.event_id,role:inv.role});
 }
 // --- In-app inbox and notification preferences ---
 if(path==="/api/me/inbox"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rows=await env.DB.prepare("SELECT id,event_id,notification_type,title,body,target_url,read_at,created_at FROM eventhub_web_inbox WHERE account_id=? ORDER BY created_at DESC LIMIT 100").bind(u.id).all();
  return json({ok:true,notifications:rows.results||[]});
 }
 if(path==="/api/me/inbox/read"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),notificationId=String(b?.id||"");
  if(!notificationId)return fail("Notification ID is required.");
  await env.DB.prepare("UPDATE eventhub_web_inbox SET read_at=? WHERE id=? AND account_id=? AND read_at IS NULL").bind(now(),notificationId,u.id).run();
  return json({ok:true});
 }

 // --- Guest Support Inbox: account-scoped threads and public conversation messages ---
 if(path==="/api/me/support"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rows=await env.DB.prepare("SELECT id,reference_code,subject,category,priority,status,assigned_to,created_at,updated_at,last_message_at,sla_due_at,resolved_at,closed_at,guest_rating FROM eventhub_support_threads WHERE account_id=? ORDER BY updated_at DESC LIMIT 100").bind(u.id).all();
  return json({ok:true,threads:rows.results||[]});
 }
 if(path==="/api/me/support"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  if(!await enforceRateLimit(env,request,"support",10,60))return fail("Too many support requests. Try again shortly.",429);
  const b=await request.json().catch(()=>null),subject=String(b?.subject||"").trim().replace(/\s+/g," "),body=String(b?.message||"").trim();
  if(!await verifyTurnstile(request,env,b))return fail("Complete the security check and try again.");
  const category=String(b?.category||"other"),priority=String(b?.priority||"normal");
  if(subject.length<5||subject.length>160)return fail("Enter a subject between 5 and 160 characters.");
  if(body.length<10||body.length>5000)return fail("Enter a message between 10 and 5,000 characters.");
  if(!["account","registration","ticket","attendance","event","privacy","technical","other"].includes(category))return fail("Choose a supported support category.");
  if(!["normal","important","urgent"].includes(priority))return fail("Choose a supported priority.");
  const cutoff=new Date(Date.now()-60*60*1000).toISOString();
  const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM eventhub_support_threads WHERE account_id=? AND created_at>=?").bind(u.id,cutoff).first();
  if(Number(recent?.n||0)>=5)return fail("You have reached the hourly support-request limit. Please update an existing request or try later.",429);
  const settings=await supportSettings(env),hours=supportPriorityHours(priority,settings),stamp=now(),due=await supportBusinessDeadline(Date.now(),hours,settings);
  const threadId=id(),messageId=id(),reference="H5-"+token(8).replace(/[-_]/g,"").toUpperCase(),admins=await supportAdminAccounts(env);
  const statements=[
   env.DB.prepare("INSERT INTO eventhub_support_threads(id,reference_code,account_id,channel,subject,category,priority,status,sla_due_at,last_message_at,created_at,updated_at) VALUES(?,?,?,'web',?,?,?,'open',?,?,?,?)").bind(threadId,reference,u.id,subject,category,priority,due,stamp,stamp,stamp),
   env.DB.prepare("INSERT INTO eventhub_support_messages(id,thread_id,sender_account_id,sender_kind,body,internal_only,channel,created_at) VALUES(?,?,?,'guest',?,0,'web',?)").bind(messageId,threadId,u.id,body,stamp),
   env.DB.prepare("INSERT INTO eventhub_web_inbox(id,account_id,event_id,notification_type,title,body,target_url,dedupe_key,created_at) VALUES(?,?,NULL,'support_received','Support request received',?,?,?,?)").bind(id(),u.id,"Reference "+reference+" · "+subject,"/me/support/"+threadId,"support-received:"+threadId,stamp)
  ];
  for(const admin of admins)statements.push(env.DB.prepare("INSERT INTO eventhub_web_inbox(id,account_id,event_id,notification_type,title,body,target_url,dedupe_key,created_at) VALUES(?,?,NULL,'support_new_request','New support request',?,?,?,?)").bind(id(),admin.id,reference+" · "+subject,"/admin/support/"+threadId,"support-new:"+threadId+":"+admin.id,stamp));
  await env.DB.batch(statements);
  await audit(env,u.id,"support_request_created","support_thread",threadId,{reference,category,priority,channel:"web"});
  await queueSupportEmail(env,{threadId,messageId,recipientAccountId:u.id,notificationType:"request_received",audience:"guest",message:body,dedupeKey:"support-request-received:"+threadId+":"+u.id});
  for(const admin of admins)await queueSupportEmail(env,{threadId,messageId,recipientAccountId:admin.id,notificationType:"new_request",audience:"admin",message:body,dedupeKey:"support-new-request:"+threadId+":"+admin.id});
  await processSupportEmailOutbox(env,20);
  return json({ok:true,thread:{id:threadId,reference_code:reference,subject,category,priority,status:"open",sla_due_at:due},message:"Your support request has been received."},201);
 }
 const guestSupportThreadMatch=path.match(/^\/api\/me\/support\/([0-9a-f-]{36})$/i);
 if(guestSupportThreadMatch&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const thread=await env.DB.prepare("SELECT id,reference_code,subject,category,priority,status,assigned_to,created_at,updated_at,last_message_at,sla_due_at,sla_paused_at,resolved_at,closed_at,guest_rating,guest_feedback FROM eventhub_support_threads WHERE id=? AND account_id=?").bind(guestSupportThreadMatch[1],u.id).first();
  if(!thread)return fail("Support request not found.",404);
  const rows=await env.DB.prepare("SELECT m.id,m.sender_kind,m.body,m.created_at,a.full_name AS sender_name FROM eventhub_support_messages m LEFT JOIN accounts a ON a.id=m.sender_account_id WHERE m.thread_id=? AND m.internal_only=0 ORDER BY m.created_at,m.id").bind(thread.id).all();
  const attachments=await env.DB.prepare("SELECT id,file_name,mime_type,size_bytes,internal_only,scan_status,created_at FROM eventhub_support_attachments WHERE thread_id=? AND internal_only=0 ORDER BY created_at,id").bind(thread.id).all();
  return json({ok:true,thread,messages:rows.results||[],attachments:attachments.results||[]});
 }
 const guestSupportReplyMatch=path.match(/^\/api\/me\/support\/([0-9a-f-]{36})\/reply$/i);
 if(guestSupportReplyMatch&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),body=String(b?.message||"").trim();
  if(body.length<1||body.length>5000)return fail("Enter a reply of 1 to 5,000 characters.");
  const thread=await env.DB.prepare("SELECT id,reference_code,subject,priority,status,assigned_to,sla_due_at,sla_paused_at,sla_remaining_ms FROM eventhub_support_threads WHERE id=? AND account_id=?").bind(guestSupportReplyMatch[1],u.id).first();
  if(!thread)return fail("Support request not found.",404);
  if(thread.status==="closed")return fail("This support request is closed. Create a new request to continue.",409);
  const stamp=now(),messageId=id();let due=thread.sla_due_at,pausedAt=thread.sla_paused_at,remaining=thread.sla_remaining_ms;
  let resumedBusinessMs=0;
  if(pausedAt){const settings=await supportSettings(env);resumedBusinessMs=Math.max(0,Number(remaining||0));due=await supportBusinessDeadline(Date.now(),resumedBusinessMs/3600000,settings);pausedAt=null;remaining=null;}
  else if(thread.status==="resolved"){const settings=await supportSettings(env);due=await supportBusinessDeadline(Date.now(),supportPriorityHours(thread.priority,settings),settings);}
  await env.DB.batch([
   env.DB.prepare("INSERT INTO eventhub_support_messages(id,thread_id,sender_account_id,sender_kind,body,internal_only,channel,created_at) VALUES(?,?,?,'guest',?,0,'web',?)").bind(messageId,thread.id,u.id,body,stamp),
   env.DB.prepare("UPDATE eventhub_support_threads SET status='open',sla_due_at=?,sla_paused_at=?,sla_remaining_ms=?,resolved_at=NULL,closed_at=NULL,last_message_at=?,updated_at=? WHERE id=? AND account_id=?").bind(due,pausedAt,remaining,stamp,stamp,thread.id,u.id)
  ]);
  const recipients=thread.assigned_to?[{id:thread.assigned_to}]:await supportAdminAccounts(env);
  for(const target of recipients){
   await supportInbox(env,target.id,"support_guest_reply","Guest replied to support request",thread.reference_code+" · "+thread.subject,"/admin/support/"+thread.id,"support-guest-reply:"+messageId+":"+target.id);
   await queueSupportEmail(env,{threadId:thread.id,messageId,recipientAccountId:target.id,notificationType:"guest_reply",audience:"admin",message:body,dedupeKey:"support-guest-reply-email:"+messageId+":"+target.id});
  }
  if(resumedBusinessMs>0)await audit(env,u.id,"support_sla_resumed","support_thread",thread.id,{remainingBusinessMs:resumedBusinessMs,reason:"guest_replied"});
  await audit(env,u.id,"support_guest_replied","support_thread",thread.id,{messageId});
  await processSupportEmailOutbox(env,20);
  return json({ok:true,status:"open"});
 }
 const guestSupportRatingMatch=path.match(/^\/api\/me\/support\/([0-9a-f-]{36})\/rating$/i);
 if(guestSupportRatingMatch&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),rating=Number(b?.rating),feedback=String(b?.feedback||"").trim();
  if(!Number.isInteger(rating)||rating<1||rating>5||feedback.length>1000)return fail("Provide a rating from 1 to 5 and optional feedback up to 1,000 characters.");
  const thread=await env.DB.prepare("SELECT id,status,guest_rating FROM eventhub_support_threads WHERE id=? AND account_id=?").bind(guestSupportRatingMatch[1],u.id).first();
  if(!thread)return fail("Support request not found.",404);
  if(!["resolved","closed"].includes(thread.status))return fail("You can rate a support request after it is resolved.",409);
  if(thread.guest_rating!==null&&thread.guest_rating!==undefined)return fail("This support request has already been rated.",409);
  const stamp=now();
  const saved=await env.DB.prepare("UPDATE eventhub_support_threads SET guest_rating=?,guest_feedback=?,rated_at=?,updated_at=? WHERE id=? AND account_id=? AND guest_rating IS NULL RETURNING id").bind(rating,feedback,stamp,stamp,thread.id,u.id).first();
  if(!saved)return fail("This support request has already been rated.",409);
  await audit(env,u.id,"support_request_rated","support_thread",thread.id,{rating});
  return json({ok:true,rating});
 }


 const guestSupportAttachmentUpload=path.match(/^\/api\/me\/support\/([0-9a-f-]{36})\/attachments$/i);
 if(guestSupportAttachmentUpload&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const thread=await env.DB.prepare("SELECT id,status FROM eventhub_support_threads WHERE id=? AND account_id=?").bind(guestSupportAttachmentUpload[1],u.id).first();
  if(!thread)return fail("Support request not found.",404);
  if(thread.status==="closed")return fail("Closed support requests cannot accept new attachments.",409);
  return uploadSupportAttachment(request,env,thread,u,false);
 }
 const guestSupportAttachmentDownload=path.match(/^\/api\/me\/support\/([0-9a-f-]{36})\/attachments\/([0-9a-f-]{36})$/i);
 if(guestSupportAttachmentDownload&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const row=await env.DB.prepare("SELECT x.*,t.account_id FROM eventhub_support_attachments x JOIN eventhub_support_threads t ON t.id=x.thread_id WHERE x.id=? AND x.thread_id=? AND t.account_id=?").bind(guestSupportAttachmentDownload[2],guestSupportAttachmentDownload[1],u.id).first();
  return downloadSupportAttachment(request,env,row,false);
 }

 if(path==="/api/me/notification-preferences"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const p=await env.DB.prepare("SELECT email_enabled,inbox_enabled,reminders_enabled FROM eventhub_web_notification_preferences WHERE account_id=?").bind(u.id).first();
  return json({ok:true,preferences:p||{email_enabled:1,inbox_enabled:1,reminders_enabled:1}});
 }
 if(path==="/api/me/notification-preferences"&&method==="PATCH"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null);if(!b)return fail("Invalid preferences.");
  const current=await env.DB.prepare("SELECT email_enabled,inbox_enabled,reminders_enabled FROM eventhub_web_notification_preferences WHERE account_id=?").bind(u.id).first();
  const val=(k)=>b[k]===undefined?Number(current?.[k]??1):(b[k]===true?1:b[k]===false?0:null);
  const email=val("email_enabled"),inbox=val("inbox_enabled"),reminders=val("reminders_enabled");
  if([email,inbox,reminders].some(x=>x===null))return fail("Notification preferences must be boolean.");
  await env.DB.prepare("INSERT INTO eventhub_web_notification_preferences(account_id,email_enabled,inbox_enabled,reminders_enabled,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(account_id) DO UPDATE SET email_enabled=excluded.email_enabled,inbox_enabled=excluded.inbox_enabled,reminders_enabled=excluded.reminders_enabled,updated_at=excluded.updated_at").bind(u.id,email,inbox,reminders,now()).run();
  return json({ok:true,preferences:{email_enabled:email,inbox_enabled:inbox,reminders_enabled:reminders}});
 }

 if(path==="/api/admin/announcements/targeted"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),eventId=b?.eventId==null?null:Number(b.eventId),audience=String(b?.audience||"");
  const titleEn=String(b?.title_en||b?.title||"").trim(),titleRu=String(b?.title_ru||titleEn).trim(),bodyEn=String(b?.body_en||b?.body||"").trim(),bodyRu=String(b?.body_ru||bodyEn).trim();
  if(!["participants","volunteers","all"].includes(audience)||titleEn.length<3||titleEn.length>160||titleRu.length<3||titleRu.length>160||bodyEn.length<2||bodyEn.length>3000||bodyRu.length<2||bodyRu.length>3000||(eventId!==null&&(!Number.isInteger(eventId)||eventId<1)))return fail("Invalid targeted announcement.");
  if(eventId!==null&&!await eventById(env,eventId))return fail("Event not found.",404);
  let sql="SELECT DISTINCT a.id AS account_id,a.preferred_language,COALESCE(np.inbox_enabled,1) AS inbox_enabled,COALESCE(np.email_enabled,1) AS email_enabled FROM eventhub_web_registrations r JOIN accounts a ON a.id=r.account_id LEFT JOIN eventhub_web_notification_preferences np ON np.account_id=a.id WHERE a.status='active' AND r.status IN ('pending','approved','waitlisted')";
  if(audience==="volunteers")sql="SELECT DISTINCT a.id AS account_id,a.preferred_language,COALESCE(np.inbox_enabled,1) AS inbox_enabled,COALESCE(np.email_enabled,1) AS email_enabled FROM eventhub_web_staff s JOIN accounts a ON a.id=s.account_id LEFT JOIN eventhub_web_notification_preferences np ON np.account_id=a.id WHERE a.status='active' AND s.role='volunteer'";
  if(audience==="all")sql="SELECT a.id AS account_id,a.preferred_language,COALESCE(np.inbox_enabled,1) AS inbox_enabled,COALESCE(np.email_enabled,1) AS email_enabled FROM accounts a LEFT JOIN eventhub_web_notification_preferences np ON np.account_id=a.id WHERE a.status='active'";
  if(eventId!==null&&audience!=="all")sql+=" AND "+(audience==="volunteers"?"s.event_id=?":"r.event_id=?");
  const query=env.DB.prepare(sql);
  const recipients=eventId!==null&&audience!=="all"?await query.bind(eventId).all():await query.all();
  const accounts=recipients.results||[];
  if(accounts.length>500)return fail("This audience matches more than 500 accounts. Narrow the audience or event scope before sending.",413);
  if(!accounts.length)return json({ok:true,announcementId:null,recipients:0,inboxDelivered:0,emailQueued:0,message:"No matching active recipients were found."});
  const stamp=now(),announcementId=id();
  await env.DB.prepare("INSERT INTO eventhub_web_targeted_announcements(id,event_id,created_by,audience,title_en,title_ru,body_en,body_ru,recipient_count,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(announcementId,eventId,u.id,audience,titleEn,titleRu,bodyEn,bodyRu,accounts.length,stamp).run();
  let inboxDelivered=0,emailQueued=0;const deliveries=[];
  for(const account of accounts){
   const ru=String(account.preferred_language||"").toLowerCase().startsWith("ru"),title=ru?titleRu:titleEn,body=ru?bodyRu:bodyEn;
   if(Number(account.inbox_enabled)!==0){
    deliveries.push(env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_inbox(id,account_id,event_id,notification_type,title,body,target_url,dedupe_key,created_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(id(),account.account_id,eventId,"targeted_announcement",title,body,"/me/notifications","targeted:"+announcementId+":"+account.account_id,stamp));
    inboxDelivered++;
   }
   if(Number(account.email_enabled)!==0){
    deliveries.push(env.DB.prepare("INSERT OR IGNORE INTO eventhub_web_targeted_announcement_email_outbox(id,announcement_id,account_id,status,attempts,created_at,updated_at) VALUES(?,?,?,'pending',0,?,?)").bind(id(),announcementId,account.account_id,stamp,stamp));
    emailQueued++;
   }
  }
  for(let offset=0;offset<deliveries.length;offset+=100)await env.DB.batch(deliveries.slice(offset,offset+100));
  await audit(env,u.id,"targeted_announcement_queued","announcement",announcementId,{audience,recipientCount:accounts.length,inboxDelivered,emailQueued,eventId});
  return json({ok:true,announcementId,recipients:accounts.length,inboxDelivered,emailQueued});
 }
 if(path==="/api/admin/announcements/targeted"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rows=await env.DB.prepare("SELECT a.id,a.event_id,a.audience,a.title_en,a.title_ru,a.body_en,a.body_ru,a.recipient_count,a.created_at,COUNT(q.id) AS email_total,SUM(CASE WHEN q.status='pending' THEN 1 ELSE 0 END) AS email_pending,SUM(CASE WHEN q.status='sent' THEN 1 ELSE 0 END) AS email_sent,SUM(CASE WHEN q.status='failed' THEN 1 ELSE 0 END) AS email_failed,SUM(CASE WHEN q.status='skipped' THEN 1 ELSE 0 END) AS email_skipped FROM eventhub_web_targeted_announcements a LEFT JOIN eventhub_web_targeted_announcement_email_outbox q ON q.announcement_id=a.id GROUP BY a.id ORDER BY a.created_at DESC LIMIT 100").all();
  return json({ok:true,announcements:rows.results||[]});
 }
 // --- Discussions, polls and surveys ---
 if(path==="/api/events/discussions"&&method==="GET"){
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId))return fail("Event ID is required.");
  const rows=await env.DB.prepare("SELECT d.id,d.title,d.body,d.created_at,a.full_name FROM eventhub_web_discussions d JOIN accounts a ON a.id=d.account_id WHERE d.event_id=? AND d.status='published' ORDER BY d.created_at DESC LIMIT 100").bind(eventId).all();
  return json({ok:true,discussions:rows.results||[]});
 }
 if(path==="/api/events/discussions"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),title=String(b?.title||"").trim(),body=String(b?.body||"").trim();
  if(!Number.isInteger(eventId)||title.length<3||title.length>160||body.length<2||body.length>5000)return fail("Invalid discussion post.");
  if(!await eventById(env,eventId,true))return fail("Event not found.",404);
  const postId=id(),stamp=now();
  await env.DB.prepare("INSERT INTO eventhub_web_discussions(id,event_id,account_id,title,body,created_at,updated_at) VALUES(?,?,?,?,?,?,?)").bind(postId,eventId,u.id,title,body,stamp,stamp).run();
  return json({ok:true,discussion:{id:postId,eventId,title,body,createdAt:stamp}},201);
 }
 if(path==="/api/events/discussion-comments"&&method==="GET"){
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId))return fail("Event ID is required.");
  const rows=await env.DB.prepare("SELECT c.id,c.discussion_id,c.body,c.created_at,a.full_name FROM eventhub_web_discussion_comments c JOIN eventhub_web_discussions d ON d.id=c.discussion_id JOIN accounts a ON a.id=c.account_id WHERE d.event_id=? AND d.status='published' AND c.status='published' ORDER BY c.created_at ASC LIMIT 500").bind(eventId).all();
  return json({ok:true,comments:rows.results||[]});
 }
 if(path==="/api/events/discussion-comments"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),discussionId=String(b?.discussionId||""),body=String(b?.body||"").trim();
  if(!discussionId||body.length<2||body.length>2000)return fail("Enter a comment between 2 and 2,000 characters.");
  const discussion=await env.DB.prepare("SELECT d.id,d.event_id FROM eventhub_web_discussions d JOIN events e ON e.id=d.event_id WHERE d.id=? AND d.status='published' AND e.status='active' AND e.active=1").bind(discussionId).first();
  if(!discussion)return fail("Discussion is no longer available.",404);
  const commentId=id(),stamp=now();
  await env.DB.prepare("INSERT INTO eventhub_web_discussion_comments(id,discussion_id,account_id,body,created_at) VALUES(?,?,?,?,?)").bind(commentId,discussionId,u.id,body,stamp).run();
  await audit(env,u.id,"community_comment_created","discussion_comment",commentId,{eventId:discussion.event_id,discussionId});
  return json({ok:true,comment:{id:commentId,discussionId,body,createdAt:stamp}},201);
 }
 if(path==="/api/events/poll-results"&&method==="GET"){
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId))return fail("Event ID is required.");
  const [polls,votes]=await Promise.all([
   env.DB.prepare("SELECT id,event_id,question,options_json,closes_at FROM eventhub_web_polls WHERE event_id=? AND active=1 ORDER BY created_at DESC LIMIT 50").bind(eventId).all(),
   env.DB.prepare("SELECT v.poll_id,v.option_index,COUNT(*) AS votes FROM eventhub_web_poll_votes v JOIN eventhub_web_polls p ON p.id=v.poll_id WHERE p.event_id=? AND p.active=1 GROUP BY v.poll_id,v.option_index").bind(eventId).all()
  ]);
  const totals=new Map((votes.results||[]).map(v=>[v.poll_id+":"+v.option_index,Number(v.votes||0)]));
  return json({ok:true,polls:(polls.results||[]).map(p=>{const options=parseJson(p.options_json,[]).map((label,index)=>({label,votes:totals.get(p.id+":"+index)||0}));return {...p,options,totalVotes:options.reduce((n,x)=>n+x.votes,0)};})});
 }
 if(path==="/api/events/polls"&&method==="GET"){
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId))return fail("Event ID is required.");
  const rows=await env.DB.prepare("SELECT id,question,options_json,closes_at FROM eventhub_web_polls WHERE event_id=? AND active=1 ORDER BY created_at DESC LIMIT 50").bind(eventId).all();
  return json({ok:true,polls:(rows.results||[]).map(p=>({...p,options:parseJson(p.options_json,[])}))});
 }
 if(path==="/api/events/polls/vote"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),pollId=String(b?.pollId||""),option=Number(b?.optionIndex);
  const poll=await env.DB.prepare("SELECT * FROM eventhub_web_polls WHERE id=? AND active=1").bind(pollId).first();
  const options=parseJson(poll?.options_json,[]);
  if(!poll||!Number.isInteger(option)||option<0||option>=options.length||(poll.closes_at&&poll.closes_at<now()))return fail("Poll is closed or the selected option is invalid.",409);
  try{await env.DB.prepare("INSERT INTO eventhub_web_poll_votes(id,poll_id,account_id,option_index,created_at) VALUES(?,?,?,?,?)").bind(id(),pollId,u.id,option,now()).run();}catch{return fail("You have already voted in this poll.",409);}
  return json({ok:true});
 }
 if(path==="/api/events/surveys"&&method==="GET"){
  const eventId=Number(url.searchParams.get("eventId"));if(!Number.isInteger(eventId))return fail("Event ID is required.");
  const rows=await env.DB.prepare("SELECT id,title,description,questions_json,opens_at,closes_at FROM eventhub_web_surveys WHERE event_id=? AND active=1 ORDER BY created_at DESC LIMIT 50").bind(eventId).all();
  return json({ok:true,surveys:(rows.results||[]).map(s=>({...s,questions:parseJson(s.questions_json,[])}))});
 }
 if(path==="/api/events/surveys/respond"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),surveyId=String(b?.surveyId||""),answers=b?.answers;
  const survey=await env.DB.prepare("SELECT s.*,e.event_date,e.event_time,e.timezone FROM eventhub_web_surveys s JOIN events e ON e.id=s.event_id WHERE s.id=? AND s.active=1").bind(surveyId).first();
  if(!survey||!answers||typeof answers!=="object"||Array.isArray(answers)||(survey.opens_at&&survey.opens_at>now())||(survey.closes_at&&survey.closes_at<now()))return fail("Survey is not open or answers are invalid.",409);
  if(!eventHasEnded(survey))return fail("Post-event surveys are available after the event has ended.",409);
  const attended=await env.DB.prepare("SELECT a.id FROM eventhub_web_attendance a JOIN eventhub_web_registrations r ON r.id=a.registration_id WHERE a.event_id=? AND r.account_id=? AND r.status='approved' LIMIT 1").bind(survey.event_id,u.id).first();
  if(!attended)return fail("A verified event check-in is required before submitting this survey.",403);
  const questions=parseJson(survey.questions_json,[]),keys=new Set(questions.map(q=>String(q.key||"")));
  if(Object.keys(answers).length>questions.length||Object.keys(answers).some(key=>!keys.has(key)))return fail("Survey answers do not match the published questions.");
  for(const question of questions){const value=answers[question.key];if(question.required&&!String(value??"").trim())return fail("Required survey question: "+(question.label||question.key));if(value!=null&&String(value).length>2000)return fail("A survey answer is too long.");if(question.options&&value!=null&&!question.options.includes(value))return fail("Invalid selection for "+question.key);}
  if(JSON.stringify(answers).length>10000)return fail("Survey answers are too large.");
  try{await env.DB.prepare("INSERT INTO eventhub_web_survey_responses(id,survey_id,account_id,answers_json,created_at) VALUES(?,?,?,?,?)").bind(id(),surveyId,u.id,JSON.stringify(answers),now()).run();}catch{return fail("You have already submitted this survey.",409);}
  return json({ok:true});
 }
 if(path==="/api/admin/polls"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),question=String(b?.question||"").trim(),options=b?.options;
  if(!Number.isInteger(eventId)||question.length<4||question.length>500||!Array.isArray(options)||options.length<2||options.length>10||options.some(x=>typeof x!=="string"||x.trim().length<1||x.length>120))return fail("Poll requires a question and 2–10 options.");
  const pollId=id();await env.DB.prepare("INSERT INTO eventhub_web_polls(id,event_id,created_by,question,options_json,closes_at,created_at) VALUES(?,?,?,?,?,?,?)").bind(pollId,eventId,u.id,question,JSON.stringify(options),b.closesAt||null,now()).run();
  return json({ok:true,pollId},201);
 }
 if(path==="/api/admin/surveys"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),title=String(b?.title||"").trim(),questions=b?.questions;
  if(!Number.isInteger(eventId)||title.length<3||title.length>160||!Array.isArray(questions)||questions.length<1||questions.length>30||questions.some(q=>!q||typeof q.label!=="string"||q.label.length>300))return fail("Survey requires a title and valid questions.");
  const surveyId=id();await env.DB.prepare("INSERT INTO eventhub_web_surveys(id,event_id,created_by,title,description,questions_json,opens_at,closes_at,created_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(surveyId,eventId,u.id,title,String(b.description||"").slice(0,2000),JSON.stringify(questions),b.opensAt||null,b.closesAt||null,now()).run();
  return json({ok:true,surveyId},201);
 }
 if(path==="/api/admin/community"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rawEvent=url.searchParams.get("eventId"),eventId=rawEvent?Number(rawEvent):null;
  if(rawEvent&&(!Number.isInteger(eventId)||eventId<1))return fail("Invalid event ID.");
  const discussionSql="SELECT d.id,d.event_id,d.title,d.body,d.status,d.created_at,a.full_name,a.email,(SELECT COUNT(*) FROM eventhub_web_discussion_comments c WHERE c.discussion_id=d.id AND c.status='published') AS comment_count FROM eventhub_web_discussions d JOIN accounts a ON a.id=d.account_id"+(eventId?" WHERE d.event_id=?":"")+" ORDER BY d.created_at DESC LIMIT 300";
  const commentSql="SELECT c.id,c.discussion_id,d.event_id,c.body,c.status,c.created_at,a.full_name,a.email FROM eventhub_web_discussion_comments c JOIN eventhub_web_discussions d ON d.id=c.discussion_id JOIN accounts a ON a.id=c.account_id"+(eventId?" WHERE d.event_id=?":"")+" ORDER BY c.created_at DESC LIMIT 500";
  const [discussions,comments]=await Promise.all([eventId?env.DB.prepare(discussionSql).bind(eventId).all():env.DB.prepare(discussionSql).all(),eventId?env.DB.prepare(commentSql).bind(eventId).all():env.DB.prepare(commentSql).all()]);
  return json({ok:true,discussions:discussions.results||[],comments:comments.results||[]});
 }
 if(path==="/api/admin/community/moderate"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),type=String(b?.itemType||""),itemId=String(b?.itemId||""),status=String(b?.status||"");
  if(!itemId||!["discussion","comment"].includes(type)||!["published","hidden","deleted"].includes(status))return fail("Invalid moderation action.");
  const table=type==="discussion"?"eventhub_web_discussions":"eventhub_web_discussion_comments";
  const result=await env.DB.prepare("UPDATE "+table+" SET status=? WHERE id=? AND status<>?").bind(status,itemId,status).run();
  if(!(result.meta?.changes>0))return fail("Community item was not found or already has that status.",404);
  await audit(env,u.id,"community_item_moderated",type,itemId,{status});
  return json({ok:true,itemType:type,itemId,status});
 }
 if(path==="/api/admin/community/results"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rawEvent=url.searchParams.get("eventId"),eventId=rawEvent?Number(rawEvent):null;
  if(rawEvent&&(!Number.isInteger(eventId)||eventId<1))return fail("Invalid event ID.");
  const pollSql="SELECT id,event_id,question,options_json,closes_at,active,created_at FROM eventhub_web_polls"+(eventId?" WHERE event_id=?":"")+" ORDER BY created_at DESC LIMIT 200";
  const voteSql="SELECT v.poll_id,v.option_index,COUNT(*) AS votes FROM eventhub_web_poll_votes v JOIN eventhub_web_polls p ON p.id=v.poll_id"+(eventId?" WHERE p.event_id=?":"")+" GROUP BY v.poll_id,v.option_index";
  const surveySql="SELECT s.id,s.event_id,s.title,s.description,s.questions_json,s.opens_at,s.closes_at,s.active,s.created_at,COUNT(r.id) AS responses FROM eventhub_web_surveys s LEFT JOIN eventhub_web_survey_responses r ON r.survey_id=s.id"+(eventId?" WHERE s.event_id=?":"")+" GROUP BY s.id ORDER BY s.created_at DESC LIMIT 200";
  const [polls,votes,surveys]=await Promise.all([
   eventId?env.DB.prepare(pollSql).bind(eventId).all():env.DB.prepare(pollSql).all(),
   eventId?env.DB.prepare(voteSql).bind(eventId).all():env.DB.prepare(voteSql).all(),
   eventId?env.DB.prepare(surveySql).bind(eventId).all():env.DB.prepare(surveySql).all()
  ]);
  const voteMap=new Map();
  for(const row of votes.results||[])voteMap.set(row.poll_id+":"+row.option_index,Number(row.votes||0));
  return json({ok:true,polls:(polls.results||[]).map(p=>{const options=parseJson(p.options_json,[]).map((label,index)=>({label,votes:voteMap.get(p.id+":"+index)||0}));return {...p,options,totalVotes:options.reduce((n,x)=>n+x.votes,0)};}),surveys:(surveys.results||[]).map(x=>({...x,questions:parseJson(x.questions_json,[])}))});
 }
 // --- Verified-attendee event feedback and moderated public reviews ---
 if(path==="/api/me/feedback"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rows=await env.DB.prepare("SELECT e.id AS event_id,e.name AS event_name,e.event_date,e.event_time,e.venue,e.timezone,r.id AS registration_id,f.id AS feedback_id,f.rating,f.comment,f.suggestion,f.visibility,f.anonymous,f.status,f.created_at AS feedback_created_at FROM eventhub_web_registrations r JOIN events e ON e.id=r.event_id JOIN eventhub_web_attendance a ON a.registration_id=r.id LEFT JOIN eventhub_web_event_feedback f ON f.event_id=e.id AND f.account_id=r.account_id WHERE r.account_id=? AND r.status='approved' GROUP BY r.id ORDER BY e.event_date DESC LIMIT 100").bind(u.id).all();
  const events=(rows.results||[]).filter(eventHasEnded);
  return json({ok:true,events});
 }
 if(path==="/api/me/feedback"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),eventId=Number(b?.eventId),rating=Number(b?.rating),comment=String(b?.comment||"").trim(),suggestion=String(b?.suggestion||"").trim(),visibility=b?.visibility==="public"?"public":"private",anonymous=b?.anonymous===true?1:0;
  if(!Number.isInteger(eventId)||eventId<1||!Number.isInteger(rating)||rating<1||rating>5||comment.length>2000||suggestion.length>2000||(!comment&&!suggestion))return fail("Choose a rating and provide a comment or suggestion.");
  const attendee=await env.DB.prepare("SELECT r.id AS registration_id,e.event_date,e.event_time,e.timezone FROM eventhub_web_registrations r JOIN events e ON e.id=r.event_id JOIN eventhub_web_attendance a ON a.registration_id=r.id WHERE r.event_id=? AND r.account_id=? AND r.status='approved' ORDER BY r.approved_at DESC LIMIT 1").bind(eventId,u.id).first();
  if(!attendee)return fail("Only approved participants with a verified event check-in can submit feedback.",403);
  if(!eventHasEnded(attendee))return fail("Feedback opens after the event has ended.",409);
  const stamp=now(),feedbackId=id(),status=visibility==="public"?"pending":"private";
  try{
   await env.DB.prepare("INSERT INTO eventhub_web_event_feedback(id,event_id,registration_id,account_id,rating,comment,suggestion,visibility,anonymous,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").bind(feedbackId,eventId,attendee.registration_id,u.id,rating,comment,suggestion,visibility,anonymous,status,stamp,stamp).run();
  }catch{return fail("Feedback for this event has already been submitted.",409);}
  await audit(env,u.id,"event_feedback_submitted","event",eventId,{rating,visibility,anonymous:!!anonymous});
  return json({ok:true,feedback:{id:feedbackId,eventId,rating,visibility,anonymous:!!anonymous,status}},201);
 }
 const myFeedbackMatch=path.match(/^\/api\/me\/feedback\/([0-9a-f-]{36})$/i);
 if(myFeedbackMatch&&method==="PUT"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const feedbackId=myFeedbackMatch[1],b=await request.json().catch(()=>null),rating=Number(b?.rating),comment=String(b?.comment||"").trim(),suggestion=String(b?.suggestion||"").trim(),visibility=b?.visibility==="public"?"public":"private",anonymous=b?.anonymous===true?1:0;
  if(!Number.isInteger(rating)||rating<1||rating>5||comment.length>2000||suggestion.length>2000||(!comment&&!suggestion))return fail("Choose a rating and provide a comment or suggestion.");
  const row=await env.DB.prepare("SELECT f.id,f.event_id,f.registration_id,e.event_date,e.event_time,e.timezone FROM eventhub_web_event_feedback f JOIN events e ON e.id=f.event_id JOIN eventhub_web_attendance a ON a.registration_id=f.registration_id AND a.event_id=f.event_id JOIN eventhub_web_registrations r ON r.id=f.registration_id WHERE f.id=? AND f.account_id=? AND r.status='approved' LIMIT 1").bind(feedbackId,u.id).first();
  if(!row)return fail("Feedback was not found or attendance is no longer eligible.",404);
  if(!eventHasEnded(row))return fail("Feedback can only be edited after the event has ended.",409);
  const status=visibility==="public"?"pending":"private";
  await env.DB.prepare("UPDATE eventhub_web_event_feedback SET rating=?,comment=?,suggestion=?,visibility=?,anonymous=?,status=?,updated_at=? WHERE id=? AND account_id=?").bind(rating,comment,suggestion,visibility,anonymous,status,now(),feedbackId,u.id).run();
  await audit(env,u.id,"event_feedback_updated","event_feedback",feedbackId,{eventId:row.event_id,rating,visibility,anonymous:!!anonymous});
  return json({ok:true,feedback:{id:feedbackId,eventId:row.event_id,rating,visibility,anonymous:!!anonymous,status}});
 }
 if(myFeedbackMatch&&method==="DELETE"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const feedbackId=myFeedbackMatch[1],row=await env.DB.prepare("SELECT id,event_id FROM eventhub_web_event_feedback WHERE id=? AND account_id=?").bind(feedbackId,u.id).first();
  if(!row)return fail("Feedback was not found.",404);
  if(row.status==="withdrawn")return json({ok:true,feedbackId,withdrawn:true,unchanged:true});
  await env.DB.prepare("UPDATE eventhub_web_event_feedback SET status='withdrawn',visibility='private',updated_at=? WHERE id=? AND account_id=?").bind(now(),feedbackId,u.id).run();
  await audit(env,u.id,"event_feedback_withdrawn","event_feedback",feedbackId,{eventId:row.event_id});
  return json({ok:true,feedbackId,withdrawn:true});
 }
 if(path==="/api/admin/feedback"&&method==="GET"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const rawEvent=url.searchParams.get("eventId"),eventId=rawEvent?Number(rawEvent):null;
  if(rawEvent&&(!Number.isInteger(eventId)||eventId<1))return fail("Invalid event ID.");
  const where=eventId?" WHERE f.event_id=?":"",bindings=eventId?[eventId]:[];
  const rows=await env.DB.prepare("SELECT f.id,f.event_id,e.name AS event_name,e.event_date,f.rating,f.comment,f.suggestion,f.visibility,f.anonymous,f.status,f.created_at,CASE WHEN f.anonymous=1 THEN NULL ELSE a.full_name END AS participant_name,CASE WHEN f.anonymous=1 THEN NULL ELSE a.email END AS participant_email FROM eventhub_web_event_feedback f JOIN events e ON e.id=f.event_id JOIN accounts a ON a.id=f.account_id"+where+" ORDER BY f.created_at DESC LIMIT 500").bind(...bindings).all();
  const summarySql="SELECT event_id,COUNT(*) AS responses,ROUND(AVG(rating),2) AS average_rating FROM eventhub_web_event_feedback WHERE status<>'withdrawn'"+(eventId?" AND event_id=?":"")+" GROUP BY event_id ORDER BY event_id DESC";
  const summaries=await env.DB.prepare(summarySql).bind(...bindings).all();
  return json({ok:true,feedback:rows.results||[],summaries:summaries.results||[]});
 }
 if(path==="/api/admin/feedback/moderate"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),feedbackId=String(b?.feedbackId||""),status=String(b?.status||"");
  if(!/^[0-9a-f-]{36}$/i.test(feedbackId)||!["published","hidden"].includes(status))return fail("Invalid feedback moderation request.");
  const row=await env.DB.prepare("SELECT id,event_id,visibility,status FROM eventhub_web_event_feedback WHERE id=?").bind(feedbackId).first();
  if(!row)return fail("Feedback was not found.",404);
  if(status==="published"&&row.visibility!=="public")return fail("Private feedback cannot be published without the participant's public-display consent.",409);
  if(row.visibility!=="public"&&status==="hidden")return fail("Private feedback does not require public moderation.",409);
  if(row.status===status)return json({ok:true,feedbackId,status,unchanged:true});
  await env.DB.prepare("UPDATE eventhub_web_event_feedback SET status=?,updated_at=? WHERE id=?").bind(status,now(),feedbackId).run();
  await audit(env,u.id,"event_feedback_moderated","event_feedback",feedbackId,{eventId:row.event_id,status});
  return json({ok:true,feedbackId,status});
 }
 const publicFeedbackMatch=path.match(/^\/api\/public\/events\/(\d+)\/feedback$/);
 if(publicFeedbackMatch&&method==="GET"){
  const eventId=Number(publicFeedbackMatch[1]);
  const event=await env.DB.prepare("SELECT id FROM events WHERE id=? AND status='active' AND active=1 AND archived_at IS NULL").bind(eventId).first();
  if(!event)return fail("Event not found.",404);
  const [summary,rows]=await Promise.all([
   env.DB.prepare("SELECT COUNT(*) AS responses,ROUND(AVG(rating),2) AS average_rating FROM eventhub_web_event_feedback WHERE event_id=? AND visibility='public' AND status='published'").bind(eventId).first(),
   env.DB.prepare("SELECT f.rating,f.comment,f.anonymous,CASE WHEN f.anonymous=1 THEN NULL ELSE a.full_name END AS participant_name,f.created_at FROM eventhub_web_event_feedback f JOIN accounts a ON a.id=f.account_id WHERE f.event_id=? AND f.visibility='public' AND f.status='published' AND f.comment<>'' ORDER BY f.created_at DESC LIMIT 50").bind(eventId).all()
  ]);
  return json({ok:true,summary:summary||{responses:0,average_rating:null},feedback:rows.results||[]});
 }
 // --- Certificates: issue to approved registrations; public verification is privacy-minimal ---
 if(path==="/api/me/certificates"&&method==="GET"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const rows=await env.DB.prepare("SELECT c.id,c.verification_code,c.issued_at,c.revoked_at,e.id AS event_id,e.name AS event_name,e.event_date,e.venue FROM eventhub_web_certificates c JOIN events e ON e.id=c.event_id WHERE c.account_id=? ORDER BY c.issued_at DESC").bind(u.id).all();
  return json({ok:true,certificates:rows.results||[]});
 }
 if(path==="/api/admin/certificates/issue"&&method==="POST"){
  const u=await requireAdmin(request,env);if(!u)return fail("Administrator permission required.",403);
  const b=await request.json().catch(()=>null),registrationId=String(b?.registrationId||"");
  const reg=await env.DB.prepare("SELECT id,event_id,account_id,status FROM eventhub_web_registrations WHERE id=?").bind(registrationId).first();
  if(!reg||reg.status!=="approved")return fail("Only approved registrations can receive certificates.",409);
  const code=token(18).toUpperCase(),certificateId=id(),stamp=now();
  try{await env.DB.prepare("INSERT INTO eventhub_web_certificates(id,registration_id,event_id,account_id,verification_code,issued_by,issued_at) VALUES(?,?,?,?,?,?,?)").bind(certificateId,reg.id,reg.event_id,reg.account_id,code,u.id,stamp).run();}catch{return fail("A certificate has already been issued for this registration.",409);}
  await audit(env,u.id,"certificate_issued","certificate",certificateId,{eventId:reg.event_id});
  return json({ok:true,certificate:{id:certificateId,verificationCode:code,issuedAt:stamp}},201);
 }
 const certificateMatch=path.match(/^\/api\/public\/certificates\/([A-Z0-9_-]+)$/i);
 if(certificateMatch&&method==="GET"){
  const c=await env.DB.prepare("SELECT c.verification_code,c.issued_at,e.name AS event_name,a.full_name FROM eventhub_web_certificates c JOIN events e ON e.id=c.event_id JOIN accounts a ON a.id=c.account_id WHERE c.verification_code=? AND c.revoked_at IS NULL").bind(certificateMatch[1]).first();
  return c?json({ok:true,certificate:{verificationCode:c.verification_code,event:c.event_name,participant:c.full_name,issuedAt:c.issued_at,valid:true}}):fail("Certificate not found or revoked.",404);
 }
 // --- Offline attendance sync: per-scan idempotency key and server-side pass verification ---
 if(path==="/api/volunteer/scan/sync"&&method==="POST"){
  const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
  const b=await request.json().catch(()=>null),scans=b?.scans;
  if(!Array.isArray(scans)||scans.length<1||scans.length>100)return fail("Submit 1–100 offline scans.");
  const results=[];
  for(const s of scans){
   const clientId=String(s?.clientScanId||""),eventId=Number(s?.eventId),checkpoint=String(s?.checkpoint||""),scannedAt=String(s?.scannedAt||""),raw=String(s?.token||"").trim(),passCode=normalizePassCode(raw);
   if(!/^[A-Za-z0-9_-]{16,80}$/.test(clientId)||!Number.isInteger(eventId)||!["entry","proof","exit"].includes(checkpoint)||!Number.isFinite(Date.parse(scannedAt))){results.push({clientScanId:clientId,ok:false,error:"Invalid offline scan."});continue;}
   const requiredPermission=checkpoint==="entry"?"qr.entry":checkpoint==="proof"?"qr.proof":"qr.exit";
   if(!await hasVolunteerPermission(u,eventId,requiredPermission,env)){results.push({clientScanId:clientId,ok:false,error:"This Volunteer assignment does not include the requested QR checkpoint."});continue;}
   let verified=null;
   if(passCode){
    const registration=await env.DB.prepare("SELECT id,event_id FROM eventhub_web_registrations WHERE pass_code=? AND event_id=?").bind(passCode,eventId).first();
    if(registration)verified={registrationId:registration.id,eventId:registration.event_id};
   }else{
    verified=await verifyPass(raw,env);
   }
   if(!verified||verified.eventId!==eventId){results.push({clientScanId:clientId,ok:false,error:"Invalid offline scan."});continue;}
   const prior=await env.DB.prepare("SELECT server_attendance_id,volunteer_account_id,event_id FROM eventhub_web_offline_scan_batches WHERE client_scan_id=?").bind(clientId).first();
   if(prior){if(prior.volunteer_account_id!==u.id||Number(prior.event_id)!==eventId){results.push({clientScanId:clientId,ok:false,error:"Offline scan ID conflicts with another record."});continue;}results.push({clientScanId:clientId,ok:true,attendanceId:prior.server_attendance_id,duplicate:true});continue;}
   const pass=await env.DB.prepare("SELECT r.id,r.pass_code,r.status,r.qr_token_hash,e.entry_enabled,e.proof_storage_enabled,e.exit_enabled,e.status AS event_status,e.active,e.archived_at FROM eventhub_web_registrations r JOIN events e ON e.id=r.event_id WHERE r.id=? AND r.event_id=?").bind(verified.registrationId,eventId).first();
   if(!pass||pass.status!=="approved"||pass.event_status!=="active"||!pass.active||pass.archived_at||(passCode?pass.pass_code!==passCode:(!pass.qr_token_hash||await digest(raw)!==pass.qr_token_hash))||Date.parse(scannedAt)>Date.now()+5*60000||Date.parse(scannedAt)<Date.now()-7*86400000||((checkpoint==="entry"&&pass.entry_enabled===0)||(checkpoint==="proof"&&pass.proof_storage_enabled===0)||(checkpoint==="exit"&&pass.exit_enabled===0))){results.push({clientScanId:clientId,ok:false,error:"Pass or checkpoint is not valid."});continue;}
   const attendanceId=id(),stamp=now();
   try{
    await env.DB.batch([
     env.DB.prepare("INSERT INTO eventhub_web_attendance(id,event_id,registration_id,checkpoint,scanned_by,scanned_at) VALUES(?,?,?,?,?,?)").bind(attendanceId,eventId,verified.registrationId,checkpoint,u.id,scannedAt),
     env.DB.prepare("INSERT INTO eventhub_web_offline_scan_batches(client_scan_id,event_id,registration_id,volunteer_account_id,checkpoint,scanned_at,synced_at,server_attendance_id) VALUES(?,?,?,?,?,?,?,?)").bind(clientId,eventId,verified.registrationId,u.id,checkpoint,scannedAt,stamp,attendanceId)
    ]);
    results.push({clientScanId:clientId,ok:true,attendanceId});
   }catch{results.push({clientScanId:clientId,ok:false,error:"This pass/checkpoint has already been recorded or the scan conflicts with another check-in."});}
  }
  return json({ok:true,results});
 }


  if(path==="/api/storage/uploads"&&method==="POST"){
   const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
   const b=await request.json().catch(()=>null),purpose=String(b?.purpose||""),contentType=String(b?.contentType||"").toLowerCase(),sizeBytes=Number(b?.sizeBytes),eventId=b?.eventId==null?null:Number(b.eventId);
   if(!STORAGE_PURPOSES.has(purpose)||!STORAGE_MIME.has(contentType)||!Number.isSafeInteger(sizeBytes)||sizeBytes<1)return fail("Invalid upload details.");
   const passImagePurpose=purpose==="pass_background"||purpose==="pass_logo";
   const limit=purpose==="profile_image"||purpose==="pass_logo"?5*1024*1024:purpose==="event_image"||purpose==="pass_background"?10*1024*1024:20*1024*1024;
   if(sizeBytes>limit)return fail("The file exceeds the upload limit.",413);
   if((purpose==="event_image"||purpose==="event_attachment")&&(!Number.isInteger(eventId)||eventId<1))return fail("An event is required for this file.");
   if(purpose==="profile_image"&&eventId!==null)return fail("Profile images cannot be attached to an event.");
   if(passImagePurpose&&eventId===null&&!isSuperAdmin(u))return fail("Only a Super Admin can upload global pass style images.",403);
   if(eventId!==null){
    if(!await eventById(env,eventId,false))return fail("Event not found.",404);
    if(!hasRole(u,["admin","super_admin"],eventId))return fail("Event organizer permission required.",403);
   }
   const objectId=id(),filename=storageFilename(b?.filename),key=safeObjectKey("eventhub/"+purpose+"/"+(eventId??("accounts/"+u.id))+"/"+objectId+"/"+filename),stamp=now();
   await env.DB.prepare("INSERT INTO eventhub_web_storage_objects(id,object_key,owner_account_id,event_id,purpose,original_filename,content_type,size_bytes,visibility,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,'pending',?,?)").bind(objectId,key,u.id,eventId,purpose,filename,contentType,sizeBytes,"private",stamp,stamp).run();
   await audit(env,u.id,"storage_upload_created","storage_object",objectId,{purpose,eventId,sizeBytes,contentType});
   if(purpose==="event_image"||passImagePurpose){
    const putUrl=await createB2PresignedUrl(env,{method:"PUT",key,contentType,expiresIn:900});
    // The browser uploads the image straight to Backblaze B2, then asks the Worker to verify it.
    return json({ok:true,upload:{id:objectId,method:"PUT",direct:true,url:putUrl,completeUrl:"/api/storage/objects/"+objectId+"/complete",contentType,expiresIn:900,maxBytes:limit}},201);
   }
   return json({ok:true,upload:{id:objectId,method:"PUT",url:"/api/storage/objects/"+objectId,contentType,expiresIn:1800,maxBytes:limit}},201);
  }
  const storageCompleteMatch=path.match(/^\/api\/storage\/objects\/([0-9a-f-]{36})\/complete$/i);
  if(storageCompleteMatch&&method==="POST"){
   const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
   const row=await storageObject(env,storageCompleteMatch[1]);
   if(!row||row.owner_account_id!==u.id)return fail("Upload not found or no longer available.",404);
   if(row.status==="active")return json({ok:true,object:{id:row.id,status:"active",sizeBytes:Number(row.size_bytes),contentType:row.content_type}});
   if(row.status!=="pending")return fail("Upload not found or no longer available.",404);
   if(Date.now()-Date.parse(row.created_at)>30*60*1000)return fail("Upload request expired. Start a new upload.",410);
   const quarantine=async()=>{await env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='quarantined',updated_at=? WHERE id=? AND status='pending'").bind(now(),row.id).run();};
   const checkUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:120}),checkResponse=await fetch(checkUrl);
   if(!checkResponse.ok){await quarantine();return fail("Uploaded file was not found in storage.",422);}
   const fileBytes=new Uint8Array(await checkResponse.arrayBuffer());
   if(fileBytes.byteLength!==Number(row.size_bytes)){await quarantine();return fail("Uploaded file did not pass storage verification.",422);}
   if(row.purpose==="event_image"||row.purpose==="pass_background"||row.purpose==="pass_logo"){
    const b=fileBytes,content=String(row.content_type||"");
    const jpeg=b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255,png=b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v),webp=b.length>=12&&String.fromCharCode(...b.subarray(0,4))==="RIFF"&&String.fromCharCode(...b.subarray(8,12))==="WEBP";
    if(!((content==="image/jpeg"&&jpeg)||(content==="image/png"&&png)||(content==="image/webp"&&webp))){await quarantine();return fail("The uploaded bytes do not match a supported image format.",415);}
   }
   const checksum=[...new Uint8Array(await crypto.subtle.digest("SHA-256",fileBytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
   const stamp=now();
   await env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='active',checksum_sha256=?,updated_at=? WHERE id=? AND owner_account_id=? AND status='pending'").bind(checksum,stamp,row.id,u.id).run();
   await audit(env,u.id,"storage_upload_completed","storage_object",row.id,{sizeBytes:fileBytes.byteLength,contentType:row.content_type});
   return json({ok:true,object:{id:row.id,status:"active",sizeBytes:fileBytes.byteLength,contentType:row.content_type}});
  }
  const storageMatch=path.match(/^\/api\/storage\/objects\/([0-9a-f-]{36})$/i);
  if(storageMatch&&method==="PUT"){
   const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
   const row=await storageObject(env,storageMatch[1]);if(!row||row.status!=="pending"||row.owner_account_id!==u.id)return fail("Upload not found or no longer available.",404);
   if(Date.now()-Date.parse(row.created_at)>30*60*1000)return fail("Upload request expired. Start a new upload.",410);
   const contentType=String(request.headers.get("Content-Type")||"").toLowerCase(),length=Number(request.headers.get("Content-Length"));
   if(contentType!==row.content_type||!Number.isSafeInteger(length)||length!==Number(row.size_bytes))return fail("Content type or file size does not match the upload request.",400);
   let fileBytes;try{fileBytes=await readBoundedBody(request,Number(row.size_bytes));}catch{return fail("Upload body size is invalid.",400);}
   if(row.purpose==="event_image"||row.purpose==="pass_background"||row.purpose==="pass_logo"){
    const b=fileBytes,content=String(row.content_type||"");
    const jpeg=b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255,png=b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v),webp=b.length>=12&&String.fromCharCode(...b.subarray(0,4))==="RIFF"&&String.fromCharCode(...b.subarray(8,12))==="WEBP";
    if(!((content==="image/jpeg"&&jpeg)||(content==="image/png"&&png)||(content==="image/webp"&&webp))){await env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='quarantined',updated_at=? WHERE id=? AND status='pending'").bind(now(),row.id).run();return fail("The uploaded bytes do not match a supported image format.",415);}
   }
   const checksum=[...new Uint8Array(await crypto.subtle.digest("SHA-256",fileBytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
   const putUrl=await createB2PresignedUrl(env,{method:"PUT",key:row.object_key,contentType:row.content_type,expiresIn:300});
   const uploaded=await fetch(putUrl,{method:"PUT",headers:{"Content-Type":row.content_type},body:fileBytes});
   if(!uploaded.ok){await env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='quarantined',updated_at=? WHERE id=? AND status='pending'").bind(now(),row.id).run();return fail("Storage provider rejected the upload.",502);}
   const headUrl=await createB2PresignedUrl(env,{method:"HEAD",key:row.object_key,expiresIn:120}),head=await fetch(headUrl,{method:"HEAD"});
   const headLength=head.headers.get("Content-Length"),headType=String(head.headers.get("Content-Type")||"").split(";")[0].toLowerCase();
   // Some S3-compatible gateways omit or normalize HEAD metadata. Require the
   // object to exist, validate any metadata they do return, then verify the
   // actual downloaded bytes and digest before marking the object active.
   let verifiedBytes=null,verifiedType="",verifyStatus=null;
   // Some B2 S3-compatible configurations reject signed HEAD requests even
   // when the object is readable. HEAD is diagnostic only; always perform a
   // signed GET and use the downloaded bytes as the authoritative verification.
   const verifyUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:120});
   const verifyResponse=await fetch(verifyUrl);verifyStatus=verifyResponse.status;
   if(verifyResponse.ok){
    verifiedType=String(verifyResponse.headers.get("Content-Type")||"").split(";")[0].toLowerCase();
    verifiedBytes=new Uint8Array(await verifyResponse.arrayBuffer());
   }
   const actualSize=verifiedBytes?.byteLength??0;
   const verifiedChecksum=verifiedBytes?([...new Uint8Array(await crypto.subtle.digest("SHA-256",verifiedBytes))].map(x=>x.toString(16).padStart(2,"0")).join("")):"";
   const verification={headStatus:head.status,headLength:headLength||null,headType:headType||null,downloadStatus:verifyStatus,expectedSize:Number(row.size_bytes),actualSize,checksumMatches:!!verifiedBytes&&verifiedChecksum===checksum,downloadType:verifiedType||null};
   if(actualSize!==Number(row.size_bytes)||verifiedChecksum!==checksum){
    console.error("B2 authenticated upload verification failed",JSON.stringify(verification));
    const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:row.object_key,expiresIn:120});await fetch(deleteUrl,{method:"DELETE"}).catch(()=>{});
    await env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='quarantined',updated_at=? WHERE id=?").bind(now(),row.id).run();
    return json({ok:false,message:"Uploaded file did not pass storage verification.",verification},422);
   }
   const actualType=verifiedType||headType||row.content_type;
   const stamp=now();await env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='active',checksum_sha256=?,updated_at=? WHERE id=? AND owner_account_id=? AND status='pending'").bind(checksum,stamp,row.id,u.id).run();
   await audit(env,u.id,"storage_upload_completed","storage_object",row.id,{sizeBytes:actualSize,contentType:actualType});
   return json({ok:true,object:{id:row.id,status:"active",sizeBytes:actualSize,contentType:actualType}});
  }
  if(storageMatch&&method==="GET"){
   const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
   const row=await storageObject(env,storageMatch[1]);if(!row||row.status!=="active")return fail("File not found.",404);
   if(!await storageAccess(u,row))return fail("You do not have access to this file.",403);
   const getUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:120}),stored=await fetch(getUrl);
   if(!stored.ok)return fail("Stored file is temporarily unavailable.",502);
   const filename=String(row.original_filename||"download").replace(/["\\r\\n]/g,"_");
   return new Response(stored.body,{status:200,headers:{"Content-Type":row.content_type,"Content-Length":String(row.size_bytes),"Content-Disposition":'attachment; filename="'+filename+'"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  }
  if(storageMatch&&method==="DELETE"){
   const u=await requireUser(request,env);if(!u)return fail("Sign in required.",401);
   const row=await storageObject(env,storageMatch[1]);if(!row||row.status==="deleted")return fail("File not found.",404);
   if(!await storageAccess(u,row))return fail("You do not have permission to delete this file.",403);
   const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:row.object_key,expiresIn:120}),removed=await fetch(deleteUrl,{method:"DELETE"});
   if(!removed.ok&&removed.status!==404)return fail("Storage provider could not delete the file.",502);
   const stamp=now();await env.DB.prepare("UPDATE eventhub_web_storage_objects SET status='deleted',deleted_at=?,updated_at=? WHERE id=? AND status<>'deleted'").bind(stamp,stamp,row.id).run();
   await audit(env,u.id,"storage_object_deleted","storage_object",row.id,{purpose:row.purpose,eventId:row.event_id});
   return json({ok:true,id:row.id,status:"deleted"});
  }


  if(path==="/api/admin/storage/backups"&&method==="POST"){
   const u=await requireSuperAdmin(request,env);if(!u)return fail("Super Admin permission required.",403);
   const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
   if(!env.BACKUP_ENCRYPTION_KEY)return fail("Encrypted backup key is not configured.",503);
   const tablesResult=await env.DB.prepare("SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all();
   const tableDefinitions=tablesResult.results||[],tables=[];let totalRows=0;
   for(const definition of tableDefinitions){
    const tableName=String(definition.name||"");
    if(!/^[A-Za-z0-9_]+$/.test(tableName))continue;
    const columns=await env.DB.prepare("SELECT name,type FROM pragma_table_info(?)").bind(tableName).all();
    const blobColumns=(columns.results||[]).filter(column=>/BLOB/i.test(column.type||"")).map(column=>column.name);
    const rows=await env.DB.prepare('SELECT * FROM "'+tableName+'"').all();
    const records=(rows.results||[]).map(record=>{
     const copy={...record};
     for(const column of blobColumns)if(copy[column]!=null)copy[column]={$eventhubBlob:backupBlobToBase64(copy[column])};
     return copy;
    });
    totalRows+=records.length;
    tables.push({name:tableName,createSql:definition.sql||null,blobColumns,rows:records});
   }
   const schemaResult=await env.DB.prepare("SELECT type,name,sql FROM sqlite_master WHERE type IN ('index','view','trigger') AND sql IS NOT NULL ORDER BY CASE type WHEN 'view' THEN 1 WHEN 'index' THEN 2 ELSE 3 END,name").all();
   const archive={format:"eventhub-d1-backup",version:1,createdAt:now(),tableCount:tables.length,rowCount:totalRows,tables,schemaObjects:schemaResult.results||[]};
   const plaintext=JSON.stringify(archive);
   if(encoder.encode(plaintext).byteLength>15*1024*1024)return fail("Database backup exceeds the safe 15 MB Worker export limit.",413);
   const envelope=await encryptBackup(env,plaintext),payload=JSON.stringify(envelope),payloadBytes=encoder.encode(payload),backupId=id();
   const date=now().slice(0,10),key=safeObjectKey("backups/"+date+"/"+backupId+".ehb"),contentType="application/vnd.eventhub.backup+json";
   const putUrl=await createB2PresignedUrl(env,{method:"PUT",key,contentType,expiresIn:300});
   const uploaded=await fetch(putUrl,{method:"PUT",headers:{"Content-Type":contentType},body:payloadBytes});
   if(!uploaded.ok)return fail("Backblaze rejected the encrypted backup.",502);
   const headUrl=await createB2PresignedUrl(env,{method:"HEAD",key,expiresIn:120}),head=await fetch(headUrl,{method:"HEAD"});
   if(!head.ok||Number(head.headers.get("Content-Length"))!==payloadBytes.byteLength){
    const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key,expiresIn:120});await fetch(deleteUrl,{method:"DELETE"}).catch(()=>{});
    return fail("Encrypted backup did not pass storage verification.",502);
   }
   const checksum=await digest(payload),stamp=now();
   await env.DB.prepare("INSERT INTO eventhub_web_storage_objects(id,object_key,owner_account_id,event_id,purpose,original_filename,content_type,size_bytes,checksum_sha256,visibility,status,created_at,updated_at) VALUES(?,?,?,NULL,'backup',?,?,?,?,'private','active',?,?)").bind(backupId,key,u.id,"eventhub-backup-"+date+".ehb",contentType,payloadBytes.byteLength,checksum,stamp,stamp).run();
   await audit(env,u.id,"encrypted_database_backup_created","storage_object",backupId,{tableCount:tables.length,rowCount:totalRows,sizeBytes:payloadBytes.byteLength,keyVersion:envelope.keyVersion});
   return json({ok:true,backup:{id:backupId,status:"active",createdAt:stamp,tableCount:tables.length,rowCount:totalRows,sizeBytes:payloadBytes.byteLength,encrypted:true,algorithm:envelope.algorithm,keyVersion:envelope.keyVersion}},201);
  }
  const backupVerifyMatch=path.match(/^\/api\/admin\/storage\/backups\/([0-9a-f-]{36})\/verify$/i);
  if(backupVerifyMatch&&method==="GET"){
   const u=await requireSuperAdmin(request,env);if(!u)return fail("Super Admin permission required.",403);
   if(!env.BACKUP_ENCRYPTION_KEY)return fail("Encrypted backup key is not configured.",503);
   const row=await storageObject(env,backupVerifyMatch[1]);if(!row||row.purpose!=="backup"||row.status!=="active")return fail("Backup not found.",404);
   const getUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:120}),stored=await fetch(getUrl);
   if(!stored.ok)return fail("Backup archive is unavailable.",502);
   const payload=await stored.text();if(payload.length>22*1024*1024)return fail("Backup archive exceeds the verification limit.",413);
   const envelope=JSON.parse(payload),plaintext=await decryptBackup(env,envelope),archive=JSON.parse(plaintext);
   if(archive.format!=="eventhub-d1-backup"||archive.version!==1||!Array.isArray(archive.tables))return fail("Backup archive format is invalid.",422);
   const rowCount=archive.tables.reduce((sum,table)=>sum+(Array.isArray(table.rows)?table.rows.length:0),0);
   if(rowCount!==Number(archive.rowCount)||archive.tables.length!==Number(archive.tableCount))return fail("Backup manifest counts do not match.",422);
   return json({ok:true,verified:true,backup:{id:row.id,algorithm:envelope.algorithm,keyVersion:envelope.keyVersion,tableCount:archive.tables.length,rowCount,createdAt:archive.createdAt}});
  }


  if(path==="/api/internal/storage/probe"&&method==="GET"){
   const supplied=url.searchParams.get("token")||"",configured=env.B2_HEALTHCHECK_SECRET||"";
   if(!configured||!supplied||await digest(supplied)!==await digest(configured))return fail("Not found.",404);
   const objectKey=safeObjectKey("healthcheck/"+id()+".txt"),body="EventHub private B2 connectivity probe",contentType="text/plain";
   let uploaded=false,downloaded=false,deleted=false;
   try{
    const putUrl=await createB2PresignedUrl(env,{method:"PUT",key:objectKey,contentType,expiresIn:120});
    const put=await fetch(putUrl,{method:"PUT",headers:{"Content-Type":contentType},body});
    if(!put.ok)throw new Error("B2 PUT failed");
    uploaded=true;
    const headUrl=await createB2PresignedUrl(env,{method:"HEAD",key:objectKey,expiresIn:120}),head=await fetch(headUrl,{method:"HEAD"});
    if(!head.ok||Number(head.headers.get("Content-Length"))!==encoder.encode(body).byteLength)throw new Error("B2 HEAD verification failed");
    const getUrl=await createB2PresignedUrl(env,{method:"GET",key:objectKey,expiresIn:120}),get=await fetch(getUrl);
    if(!get.ok||await get.text()!==body)throw new Error("B2 GET verification failed");
    downloaded=true;
    const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:objectKey,expiresIn:120}),remove=await fetch(deleteUrl,{method:"DELETE"});
    if(!remove.ok)throw new Error("B2 DELETE failed");
    deleted=true;
    return json({ok:true,checks:{put:uploaded,head:true,get:downloaded,delete:deleted}});
   }catch(error){
    if(uploaded&&!deleted){const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:objectKey,expiresIn:120}).catch(()=>null);if(deleteUrl)await fetch(deleteUrl,{method:"DELETE"}).catch(()=>{});}
    console.error("B2 connectivity probe failed:",error?.message||"unknown");
    return fail("B2 connectivity probe failed.",502);
   }
  }


    const backupRestoreMatch=path.match(/^\/api\/admin\/storage\/backups\/([0-9a-f-]{36})\/restore-test$/i);
  if(backupRestoreMatch&&method==="POST"){
   const u=await requireSuperAdmin(request,env);if(!u)return fail("Super Admin permission required.",403);
   const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
   const row=await storageObject(env,backupRestoreMatch[1]);if(!row||row.purpose!=="backup"||row.status!=="active")return fail("Backup not found.",404);
   try{
    const result=await restoreBackupToIsolatedDatabase(env,row);
    await audit(env,u.id,"encrypted_database_restore_test_passed","storage_object",row.id,{tableCount:result.tableCount,rowCount:result.rowCount});
    return json({ok:true,restoreTest:true,...result});
   }catch(error){
    console.error("EventHub isolated restore rehearsal failed",error?.message||"unknown");
    return fail(String(error?.message||"Isolated restore rehearsal failed").slice(0,400),422);
   }
  }


  if(path==="/api/admin/storage/provider-check"&&method==="POST"){
   const u=await requireSuperAdmin(request,env);if(!u)return fail("Super Admin permission required.",403);
   const stepUp=ownerStepUpRequired(u);if(stepUp)return stepUp;
   const objectKey=safeObjectKey("eventhub-healthcheck/"+id()+".txt");
   const payload="EventHub B2 provider check "+now(),bytes=encoder.encode(payload),contentType="text/plain";
   let uploaded=false,headVerified=false,downloadVerified=false,deleted=false;
   try{
    const putUrl=await createB2PresignedUrl(env,{method:"PUT",key:objectKey,contentType,expiresIn:120});
    const put=await fetch(putUrl,{method:"PUT",headers:{"Content-Type":contentType},body:bytes});
    if(!put.ok)throw new Error("B2 PUT failed with status "+put.status);
    uploaded=true;
    const headUrl=await createB2PresignedUrl(env,{method:"HEAD",key:objectKey,expiresIn:120}),head=await fetch(headUrl,{method:"HEAD"});
    if(!head.ok||Number(head.headers.get("Content-Length"))!==bytes.byteLength||String(head.headers.get("Content-Type")||"").split(";")[0].toLowerCase()!==contentType)throw new Error("B2 HEAD verification failed");
    headVerified=true;
    const getUrl=await createB2PresignedUrl(env,{method:"GET",key:objectKey,expiresIn:120}),get=await fetch(getUrl);
    if(!get.ok||await get.text()!==payload)throw new Error("B2 GET verification failed");
    downloadVerified=true;
    const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:objectKey,expiresIn:120}),remove=await fetch(deleteUrl,{method:"DELETE"});
    if(!remove.ok&&remove.status!==404)throw new Error("B2 DELETE failed with status "+remove.status);
    deleted=true;
    await audit(env,u.id,"b2_provider_check_passed","storage_provider",objectKey,{uploaded,headVerified,downloadVerified,deleted});
    return json({ok:true,provider:"Backblaze B2",checks:{uploaded,headVerified,downloadVerified,deleted},cleanedUp:true});
   }catch(error){
    if(uploaded&&!deleted){
     try{const deleteUrl=await createB2PresignedUrl(env,{method:"DELETE",key:objectKey,expiresIn:120});const remove=await fetch(deleteUrl,{method:"DELETE"});deleted=remove.ok||remove.status===404;}catch{}
    }
    await audit(env,u.id,"b2_provider_check_failed","storage_provider",objectKey,{uploaded,headVerified,downloadVerified,deleted,error:String(error?.message||"unknown").slice(0,160)});
    return fail("B2 provider check failed; temporary object cleanup was attempted.",502);
   }
  }

 return fail("Route not found.",404);
}
async function runTrackedOperation(env,automationKey,work,track=true){
 if(!track)return await work();
 const runId=id(),started=now();let tracked=false;
 // A run stays 'running' when its final status update fails (for example, when
 // the D1 daily write limit is reached). Close old rows for this automation
 // before adding a new run so stale rows cannot pile up.
 const staleBefore=new Date(Date.parse(started)-60*60*1000).toISOString();
 try{
  await env.DB.prepare("UPDATE eventhub_ops_runs SET status='failed',completed_at=?,summary=?,details_json=? WHERE automation_key=? AND status='running' AND started_at<?")
   .bind(now(),"Previous run did not record a final status",JSON.stringify({error:"Stale running run closed by a later run"}),automationKey,staleBefore).run();
 }catch{}
 try{
  await env.DB.prepare("INSERT INTO eventhub_ops_runs(id,automation_key,status,started_at,summary,details_json) VALUES(?,?,'running',?,'', '{}')").bind(runId,automationKey,started).run();
  tracked=true;
 }catch{}
 try{
  const result=await work();
  if(tracked)await env.DB.prepare("UPDATE eventhub_ops_runs SET status='succeeded',completed_at=?,summary=?,details_json=? WHERE id=?")
   .bind(now(),String(result?.status||"Completed").slice(0,240),JSON.stringify(result&&typeof result==="object"?result:{}).slice(0,4000),runId).run();
  try{await env.DB.prepare("UPDATE eventhub_ops_alerts SET status='resolved',updated_at=?,resolved_at=? WHERE source=? AND status='open'").bind(now(),now(),automationKey).run();}catch{}
  return result;
 }catch(error){
  if(tracked)try{await env.DB.prepare("UPDATE eventhub_ops_runs SET status='failed',completed_at=?,summary=?,details_json=? WHERE id=?")
   .bind(now(),String(error?.message||"Operation failed").slice(0,240),JSON.stringify({error:String(error?.message||"unknown").slice(0,300)}),runId).run();}catch{}
  try{
   const existing=await env.DB.prepare("SELECT id FROM eventhub_ops_alerts WHERE source=? AND status='open' LIMIT 1").bind(automationKey).first();
   if(!existing)await env.DB.prepare("INSERT INTO eventhub_ops_alerts(id,source,severity,status,title,message,details_json,created_at,updated_at) VALUES(?,?,'error','open',?,?,?, ?,?)")
    .bind(id(),automationKey,automationKey+" failed",String(error?.message||"Operation failed").slice(0,500),JSON.stringify({runId}),now(),now()).run();
  }catch{}
  throw error;
 }
}

export default {async fetch(request,env){
 const requestUrl=new URL(request.url);
 if(requestUrl.protocol==="http:"){
  const secureUrl=new URL(request.url);secureUrl.protocol="https:";
  return new Response(null,{status:308,headers:{"Location":secureUrl.toString(),"Strict-Transport-Security":HSTS,"Cache-Control":"no-store"}});
 }
 const origin=request.headers.get("Origin");
 if(origin&&origin!==ORIGIN){const denied=fail("Origin not allowed.",403);return new Response(denied.body,{status:denied.status,headers:cors(request,denied.headers)});}
 if(request.method==="OPTIONS"){if(origin!==ORIGIN)return fail("Origin not allowed.",403);return new Response(null,{status:204,headers:cors(request,{"Cache-Control":"no-store"})});}
 try{const response=await handle(request,env);const headers=cors(request,response.headers);return new Response(response.body,{status:response.status,headers});}
 catch(error){
  if(isD1QuotaExceeded(error)){
   console.error("EventHub web API temporarily unavailable: D1 daily row-read quota exceeded.");
   return d1QuotaUnavailable();
  }
  console.error("EventHub web API error:",error?.message||"unknown");
  return fail("The service could not complete this request.",500);
 }
},async scheduled(controller,env){
 const scheduledAt=Number(controller?.scheduledTime)||Date.now();
 const scheduledDate=new Date(scheduledAt),monitorTick=scheduledDate.getUTCMinutes()%15===0,hourlyTick=scheduledDate.getUTCMinutes()===0;
 // Run heavy database work only on the 15-minute tick so D1 row reads stay
 // well under the free-tier daily limit. Time-critical retries are delayed by
 // at most 15 minutes, which is acceptable for background email jobs.
 if(monitorTick){
  try{await processOwnerAlertEmailOutbox(env,25);}catch(error){console.error("EventHub owner alert email outbox failed:",error?.message||"unknown");}
  try{await runTrackedOperation(env,"security-anomaly-monitor",()=>monitorSecurityAndOperations(env,scheduledAt),true);}catch(error){console.error("EventHub security and operations monitor failed:",error?.message||"unknown");}
 }
 // Non-urgent retry and outbox jobs run hourly. Their tracking rows in
 // eventhub_ops_runs are a large share of daily D1 writes, and a delay of up
 // to one hour is acceptable for these background emails.
 if(hourlyTick){
  try{await runTrackedOperation(env,"notification-retries",async()=>{await retryFailedNotifications(env);await sendEventReminders(env);return {status:"completed"};},false);}catch(error){console.error("EventHub scheduled email job failed:",error?.message||"unknown");}
  try{await runTrackedOperation(env,"feedback-invitations",()=>processFeedbackInvitations(env),false);}catch(error){console.error("EventHub feedback invitation job failed:",error?.message||"unknown");}
  try{await runTrackedOperation(env,"support-sla-monitor",()=>processSupportSlaAlerts(env),false);}catch(error){console.error("EventHub support SLA check failed:",error?.message||"unknown");}
  try{await runTrackedOperation(env,"support-email-outbox",()=>processSupportEmailOutbox(env,100),false);}catch(error){console.error("EventHub Support email outbox failed:",error?.message||"unknown");}
  try{await runTrackedOperation(env,"announcement-email-outbox",()=>processTargetedAnnouncementEmailOutbox(env,100),false);}catch(error){console.error("EventHub targeted announcement outbox failed:",error?.message||"unknown");}
 }
 // A full restore is intentionally weekly: it rewrites the isolated rehearsal
 // database and must not consume the Free plan's daily D1 write allowance.
 // Encrypted production backups remain on their existing daily schedule.
 if(scheduledDate.getUTCDay()===0&&scheduledDate.getUTCHours()===3&&scheduledDate.getUTCMinutes()===15){
  try{await runTrackedOperation(env,"weekly-isolated-restore-rehearsal",()=>runScheduledRestoreRehearsal(env,scheduledAt),true);}catch(error){console.error("EventHub scheduled weekly isolated restore rehearsal failed:",error?.message||"unknown");}
 }
 if(scheduledDate.getUTCHours()===2&&[15,30,45].includes(scheduledDate.getUTCMinutes())){
  try{await runTrackedOperation(env,"daily-encrypted-backup",()=>runScheduledBackup(env,scheduledAt),monitorTick);}catch(error){console.error("EventHub scheduled backup failed:",error?.message||"unknown");}
 }
}};
