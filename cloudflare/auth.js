import { encodeBase32, decryptTotpSecret, encryptTotpSecret, verifyTotp } from "./mfa-crypto.js";
import { computeSessionExpiry, shouldTouchSession } from "./session-expiry.js";
const encoder = new TextEncoder();
const HSTS = "max-age=31536000; includeSubDomains";
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-frame-options":"DENY","referrer-policy":"strict-origin-when-cross-origin","content-security-policy":"default-src 'none'; frame-ancestors 'none'",...headers}});
const fail = (message,status=400) => json({ok:false,message},status);
function isD1QuotaExceeded(error){
  const message=String(error?.message||error||"");
  return /\b7500\b|daily row read limit/i.test(message);
}
function d1QuotaUnavailable(){
  return json({ok:false,code:"D1_QUOTA_EXCEEDED",message:"EventHub is temporarily unable to reach its database. Please try again shortly."},503,{"retry-after":"60"});
}

const now = () => new Date().toISOString();
const hex = bytes => [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
const random = (n=32) => crypto.getRandomValues(new Uint8Array(n));
async function digest(value){ return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value))); }
async function passwordHash(password,salt=random(16)){
  const material=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:100000},material,256);
  return "pbkdf2-sha256$100000$"+b64url(salt)+"$"+b64url(bits);
}
async function passwordVerify(password,stored){
  const [scheme,rounds,salt,expected]=String(stored||"").split("$");
  if(scheme!=="pbkdf2-sha256"||Number(rounds)!==100000||!salt||!expected)return false;
  const material=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  const actual=b64url(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:Uint8Array.from(atob(salt.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((salt.length+3)%4)),c=>c.charCodeAt(0)),iterations:100000},material,256));
  return actual.length===expected.length && [...actual].reduce((n,c,i)=>n|(c.charCodeAt(0)^expected.charCodeAt(i)),0)===0;
}
const cookieName="eh_session";
function cookie(token, maxAge){return `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;}
function clearCookie(){return `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;}
function originAllowed(request,env){
  const origin=request.headers.get("Origin");
  if(!origin)return false;
  const configured=[env.APP_ORIGIN,env.APP_ORIGINS].filter(Boolean).join(",");
  const allowed=new Set(configured.split(",").map(value=>value.trim()).filter(Boolean));
  return allowed.has(origin);
}
function escapeEmailHtml(value){
 return String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function verificationEmailHtml(code,purpose){
 const reset=purpose==="password_reset";
 const title=reset?"Reset your EventHub password":"Verify your EventHub email";
 const intro=reset?"Use this one-time code to reset your password.":"Use this one-time code to verify your email address and activate your EventHub account.";
 const safeCode=escapeEmailHtml(code);
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#14243a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden"><tr><td style="padding:28px 32px;background:#10243e;color:#ffffff"><div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:#8ee8ee">KSMU HOSTEL 5</div><div style="font-size:26px;font-weight:bold;margin-top:8px">EventHub</div></td></tr><tr><td style="padding:32px"><h1 style="font-size:22px;line-height:1.3;margin:0 0 12px;color:#10243e">'+title+'</h1><p style="font-size:15px;line-height:1.65;color:#53657b;margin:0 0 24px">'+intro+'</p><div style="padding:20px;text-align:center;background:#f0f8fb;border:1px solid #d5edf0;border-radius:12px"><div style="font-size:11px;letter-spacing:1.5px;color:#567080;text-transform:uppercase">Your verification code</div><div style="font-size:34px;letter-spacing:8px;font-weight:bold;color:#087e91;margin-top:8px">'+safeCode+'</div></div><p style="font-size:13px;line-height:1.6;color:#53657b;margin:22px 0 0">This code expires in 10 minutes and can only be used once. If you did not request it, you can safely ignore this message.</p></td></tr><tr><td style="padding:18px 32px;background:#f8fafc;color:#8190a3;font-size:11px;line-height:1.5">KSMU Hostel 5 EventHub · Automated security message. Please do not reply.</td></tr></table></body></html>';
}
async function sendMail(env,to,subject,textBody,htmlBody){
  if(!env.MAILEROO_API_KEY||!env.AUTH_EMAIL_FROM)throw new Error("Email delivery is not configured.");
  const sender=String(env.AUTH_EMAIL_FROM);
  const match=sender.match(/^\s*(?:"?([^"<]*)"?\s*)<([^<>\s]+)>\s*$/);
  const fromAddress=match?match[2]:sender;
  const displayName=match?match[1].trim():"EventHub";
  const res=await fetch("https://smtp.maileroo.com/api/v2/emails",{
    method:"POST",
    headers:{"X-API-Key":env.MAILEROO_API_KEY,"content-type":"application/json"},
    body:JSON.stringify({
      from:{address:fromAddress,display_name:displayName},
      to:[{address:to}],
      subject,
      plain:textBody,
      html:htmlBody,
      tracking:false
    })
  });
  let result=null;
  try{result=await res.json();}catch{}
  if(!res.ok||result?.success!==true)throw new Error("Email delivery failed.");
}
function targetedAnnouncementEmail(payload){
 const ru=String(payload.language||"").toLowerCase().startsWith("ru"),title=String(payload.title||""),body=String(payload.body||""),name=String(payload.name||"EventHub participant");
 const subject=ru?"KSMU Hostel 5 · "+title:"EventHub · "+title;
 const plain=(ru?"Здравствуйте":"Hello")+" "+name+",\n\n"+body+"\n\n"+(ru?"Откройте EventHub, чтобы посмотреть объявление и другие обновления.":"Open EventHub to view this announcement and other updates.")+"\nhttps://ksmuhostel5.cc.cd/#/me/notifications";
 const html='<!doctype html><html lang="'+(ru?"ru":"en")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#14243a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="padding:28px 32px;background:#10243e;color:#fff"><div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:#8ee8ee">KSMU HOSTEL 5</div><div style="font-size:26px;font-weight:bold;margin-top:8px">EventHub</div></td></tr><tr><td style="padding:32px"><h1 style="font-size:22px;margin:0 0 16px;color:#10243e">'+escapeEmailHtml(title)+'</h1><p style="font-size:15px;line-height:1.6;color:#53657b">'+(ru?"Здравствуйте":"Hello")+' '+escapeEmailHtml(name)+',</p><p style="font-size:14px;line-height:1.75;color:#53657b;white-space:pre-wrap">'+escapeEmailHtml(body)+'</p><p style="margin:24px 0"><a href="https://ksmuhostel5.cc.cd/#/me/notifications" style="display:inline-block;background:#10243e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">'+(ru?"Открыть EventHub":"Open EventHub")+'</a></p></td></tr></table></body></html>';
 return {subject,plain,html};
}
function eventNotificationEmail(type,payload){
 const name=String(type==="admin_new_registration"?"EventHub administrator":payload.name||"EventHub participant"),eventTitle=String(payload.eventTitle||"Event"),eventDate=String(payload.eventDate||""),eventTime=String(payload.eventTime||""),venue=String(payload.venue||""),status=String(payload.status||"");
 let title="EventHub update",intro="There is an update about your event registration.",subject="EventHub event update";
 if(type==="registration_confirmation"){title="Registration received";intro="Your registration has been saved. The event organiser will review your request.";subject="EventHub · Registration received";}
 else if(type==="registration_update"){title=status==="approved"?"Registration approved":status==="rejected"?"Registration not approved":"Registration updated";intro=status==="approved"?"Your registration has been approved. Your secure QR pass is available in My Hub.":status==="rejected"?"Your registration was not approved. Contact the event team if you need more information.":"Your registration status has changed to "+status+".";subject="EventHub · "+title;}
 else if(type==="registration_cancelled"){title="Registration cancelled";intro="Your registration has been cancelled. Any issued pass is no longer valid.";subject="EventHub · Registration cancelled";}
 else if(type==="registration_pass_reissued"){title="Pass reissued";intro="A new QR pass and H5 pass code were issued. Your old pass no longer works. Open My Hub to view the new pass.";subject="EventHub · Pass reissued";}
 else if(type==="event_reminder"){title="Your event is tomorrow";intro="A friendly reminder about your upcoming Hostel 5 event.";subject="EventHub · Event reminder";}
 else if(type==="feedback_invite"||type==="feedback_reminder"){
  const ru=String(payload.language||"").toLowerCase().startsWith("ru");
  title=type==="feedback_invite"?(ru?"Поделитесь впечатлениями о мероприятии":"Share your event feedback"):(ru?"Напоминание: отзыв о мероприятии":"Reminder: share your event feedback");
  intro=type==="feedback_invite"?(ru?"Спасибо, что посетили мероприятие KSMU Hostel 5. Оцените его и помогите нам сделать следующие события лучше.":"Thank you for attending this KSMU Hostel 5 event. Share your feedback to help us improve future events."):(ru?"Вы ещё не оставили отзыв о посещённом мероприятии. Поделитесь впечатлениями — это займёт всего минуту.":"You have not shared feedback about the event you attended. Let us know how it went — it only takes a moment.");
  subject=type==="feedback_invite"?(ru?"KSMU Hostel 5 · Оставьте отзыв":"EventHub · Share your event feedback"):(ru?"KSMU Hostel 5 · Напоминание об отзыве":"EventHub · Feedback reminder");
 }
 else if(type==="admin_new_registration"){title="New event registration";intro="A participant has submitted a registration that needs organiser review.";subject="EventHub · New registration";}
 const details=[["Event",eventTitle],["Date",eventDate],["Time",eventTime],["Venue",venue],...(type==="admin_new_registration"?[["Participant",payload.participantName||""],["Participant email",payload.participantEmail||""]]:[]),...(status?[["Status",status]]:[])];
 const rows=details.map(([label,value])=>'<tr><td style="padding:9px 0;color:#6b7b90;font-size:12px;border-bottom:1px solid #e8eef5">'+escapeEmailHtml(label)+'</td><td style="padding:9px 0;color:#14243a;font-size:13px;font-weight:600;text-align:right;border-bottom:1px solid #e8eef5">'+escapeEmailHtml(value)+'</td></tr>').join("");
 const feedbackAction=type==="feedback_invite"||type==="feedback_reminder"?'<p style="margin:24px 0"><a href="https://ksmuhostel5.cc.cd/#/me/feedback" style="display:inline-block;background:#10243e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">'+(String(payload.language||"").toLowerCase().startsWith("ru")?"Оставить отзыв":"Share feedback")+'</a></p>':"";
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#14243a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="padding:28px 32px;background:#10243e;color:#fff"><div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:#8ee8ee">KSMU HOSTEL 5</div><div style="font-size:26px;font-weight:bold;margin-top:8px">EventHub</div></td></tr><tr><td style="padding:32px"><h1 style="font-size:22px;margin:0 0 12px;color:#10243e">'+escapeEmailHtml(title)+'</h1><p style="font-size:15px;line-height:1.65;color:#53657b;margin:0 0 12px">Hello '+escapeEmailHtml(name)+',</p><p style="font-size:14px;line-height:1.65;color:#53657b;margin:0 0 20px">'+escapeEmailHtml(intro)+'</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0">'+rows+'</table>'+feedbackAction+'<p style="font-size:12px;line-height:1.6;color:#718096;margin:22px 0 0">'+(type.startsWith("feedback_")?(String(payload.language||"").toLowerCase().startsWith("ru")?"Войдите в EventHub, чтобы изменить или отозвать свой отзыв.":"Sign in to EventHub to edit or withdraw your feedback."):"Sign in to EventHub to view your registration status and any available QR pass.")+'</p></td></tr><tr><td style="padding:18px 32px;background:#f8fafc;color:#8190a3;font-size:11px;line-height:1.5">KSMU Hostel 5 EventHub · Automated message. Please do not reply.</td></tr></table></body></html>';
 const plain='Hello '+name+',\n\n'+intro+'\n\n'+details.map(([k,v])=>k+": "+v).join("\n")+'\n\n'+(type.startsWith("feedback_")?"Open https://ksmuhostel5.cc.cd/#/me/feedback to submit or manage your review.":"Sign in to EventHub to view your registration status.");
 return {subject,plain,html};
}

function supportNotificationEmail(payload){
 const ru=String(payload.language||"").toLowerCase().startsWith("ru");
 const audience=payload.audience==="admin"?"admin":"guest";
 const kind=String(payload.notification_type||"");
 const name=String(payload.name||(audience==="admin"?"EventHub administrator":"EventHub participant")).slice(0,100);
 const reference=String(payload.reference_code||"").slice(0,32);
 const requestSubject=String(payload.thread_subject||"Support request").slice(0,160);
 const message=String(payload.message||"").slice(0,5000);
 const priority=String(payload.priority||"normal");
 const status=String(payload.status||"open");
 const threadId=String(payload.thread_id||"");
 if(!/^[0-9a-f-]{36}$/i.test(threadId))throw new Error("Invalid support thread reference.");
 const targetPath=(audience==="admin"?"/admin/support/":"/me/support/")+threadId;
 const link="https://ksmuhostel5.cc.cd/#"+targetPath;
 let title,intro,subject;
 if(ru){
  const guestTitles={request_received:"Обращение получено",admin_reply:"Ответ службы поддержки",status_changed:"Статус обращения изменён"};
  const adminTitles={new_request:"Новое обращение поддержки",guest_reply:"Гость ответил",assigned:"Обращение назначено вам"};
  title=(audience==="admin"?adminTitles[kind]:guestTitles[kind])||"Обновление обращения";
  intro=audience==="admin"?(kind==="new_request"?"Поступило новое обращение от участника.":kind==="guest_reply"?"Участник ответил в обращении.":"Обращение назначено вам."):(kind==="request_received"?"Мы получили ваше обращение и сохранили переписку в EventHub.":kind==="admin_reply"?"Служба поддержки ответила на ваше обращение.":"Статус вашего обращения изменён.");
  subject="EventHub · "+title;
 }else{
  const guestTitles={request_received:"Support request received",admin_reply:"Support replied to your request",status_changed:"Support request status updated"};
  const adminTitles={new_request:"New Support request",guest_reply:"Guest replied to Support",assigned:"Support request assigned to you"};
  title=(audience==="admin"?adminTitles[kind]:guestTitles[kind])||"Support request update";
  intro=audience==="admin"?(kind==="new_request"?"A participant has submitted a new Support request.":kind==="guest_reply"?"A participant replied to a Support request.":"A Support request has been assigned to you."):(kind==="request_received"?"We received your request. You can follow the conversation securely in EventHub.":kind==="admin_reply"?"KSMU Hostel 5 Support has replied to your request.":"The status of your Support request has changed.");
  subject="EventHub · "+title;
 }
 const labels=ru?{reference:"Номер",request:"Тема",priority:"Приоритет",status:"Статус",link:"Открыть обращение"}:{reference:"Reference",request:"Subject",priority:"Priority",status:"Status",link:"Open support request"};
 const details=[[labels.reference,reference],[labels.request,requestSubject],[labels.priority,priority],[labels.status,status]];
 const rows=details.map(([label,value])=>'<tr><td style="padding:8px 0;color:#6b7b90;font-size:12px;border-bottom:1px solid #e8eef5">'+escapeEmailHtml(label)+'</td><td style="padding:8px 0;color:#14243a;font-size:13px;font-weight:600;text-align:right;border-bottom:1px solid #e8eef5">'+escapeEmailHtml(value)+'</td></tr>').join("");
 const messageBlock=message?'<div style="margin-top:20px;padding:14px 16px;background:#f8fafc;border:1px solid #e8eef5;border-radius:12px"><div style="font-size:11px;font-weight:700;color:#6b7b90;margin-bottom:8px">'+(ru?"СООБЩЕНИЕ":"MESSAGE")+'</div><p style="font-size:13px;line-height:1.6;color:#14243a;white-space:pre-wrap;margin:0">'+escapeEmailHtml(message)+'</p></div>':"";
 const html='<!doctype html><html lang="'+(ru?"ru":"en")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#14243a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="padding:26px 30px;background:#101015;color:#fff"><div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:#B8B8C2">KSMU HOSTEL 5</div><div style="font-size:25px;font-weight:bold;margin-top:8px">EventHub · Support</div></td></tr><tr><td style="padding:30px"><h1 style="font-size:22px;margin:0 0 12px;color:#101015">'+escapeEmailHtml(title)+'</h1><p style="font-size:14px;line-height:1.65;color:#53657b;margin:0 0 18px">'+escapeEmailHtml((ru?"Здравствуйте, ":"Hello ")+name+". "+intro)+'</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0">'+rows+'</table>'+messageBlock+'<p style="margin:24px 0 0"><a href="'+escapeEmailHtml(link)+'" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#B8B8C2;color:#101015;text-decoration:none;font-weight:700">'+escapeEmailHtml(labels.link)+'</a></p></td></tr><tr><td style="padding:18px 30px;background:#f8fafc;color:#8190a3;font-size:11px;line-height:1.5">KSMU Hostel 5 EventHub · '+(ru?"Автоматическое уведомление о поддержке.":"Automated Support notification.")+'</td></tr></table></body></html>';
 const plain=(ru?"Здравствуйте, ":"Hello ")+name+".\n\n"+intro+"\n\n"+details.map(([k,v])=>k+": "+v).join("\n")+(message?"\n\n"+(ru?"Сообщение":"Message")+":\n"+message:"")+"\n\n"+labels.link+": "+link;
 return {subject,plain,html};
}

async function verifyInternalSignature(env,raw,signature){
 if(!env.EVENTHUB_INTERNAL_SECRET||!signature)return false;
 try{
  const key=await crypto.subtle.importKey("raw",encoder.encode(env.EVENTHUB_INTERNAL_SECRET),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  const value=signature.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-signature.length%4)%4);
  const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
  return await crypto.subtle.verify("HMAC",key,bytes,encoder.encode(raw));
 }catch{return false;}
}
async function managedEventNotificationEmail(env,type,payload){
 const templateKey=({registration_confirmation:"registration_confirmation",registration_update:"registration_update",registration_cancelled:"registration_cancelled",event_reminder:"event_reminder",feedback_invite:"feedback_invite",feedback_reminder:"feedback_reminder",admin_new_registration:"admin_new_registration"})[type];
 if(type!=="template_preview"&&!templateKey)return null;
 const eventId=Number(payload.eventId||payload.event_id||0)||null;
 const row=type==="template_preview"
  ?await env.DB.prepare("SELECT subject_en,subject_ru,heading_en,heading_ru,body_en,body_ru,cta_label_en,cta_label_ru,cta_route FROM eventhub_web_email_templates WHERE id=? AND status IN ('draft','published')").bind(String(payload.previewTemplateId||"")).first()
  :await env.DB.prepare("SELECT subject_en,subject_ru,heading_en,heading_ru,body_en,body_ru,cta_label_en,cta_label_ru,cta_route FROM eventhub_web_email_templates WHERE template_key=? AND status='published' AND (scope_event_id IS NULL OR scope_event_id=?) ORDER BY CASE WHEN scope_event_id=? THEN 0 ELSE 1 END,version DESC LIMIT 1").bind(templateKey,eventId,eventId).first();
 if(!row)return null;
 const ru=String(payload.language||"en").toLowerCase().startsWith("ru");
 const values={name:String(payload.name||"EventHub participant"),eventTitle:String(payload.eventTitle||"Event"),eventDate:String(payload.eventDate||""),eventTime:String(payload.eventTime||""),venue:String(payload.venue||""),status:String(payload.status||"")};
 const fill=value=>String(value||"").replace(/\{\{(name|eventTitle|eventDate|eventTime|venue|status)\}\}/g,(_,key)=>values[key]);
 const subject=fill(ru?row.subject_ru:row.subject_en),heading=fill(ru?row.heading_ru:row.heading_en),body=fill(ru?row.body_ru:row.body_en);
 const labels={notifications:ru?"Открыть EventHub":"Open EventHub",event:ru?"Открыть событие":"View event",feedback:ru?"Оставить отзыв":"Share feedback",support:ru?"Поддержка":"Support"};
 const route=row.cta_route==="event"&&eventId?"/events/"+eventId:row.cta_route==="feedback"?"/me/feedback":row.cta_route==="support"?"/me/support":"/me/notifications";
 const label=fill((ru?row.cta_label_ru:row.cta_label_en)||labels[row.cta_route]||labels.notifications);
 const href="https://ksmuhostel5.cc.cd/#"+route;
 const html='<!doctype html><html lang="'+(ru?"ru":"en")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#14243a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="padding:28px 32px;background:#10243e;color:#fff"><div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:#8ee8ee">KSMU HOSTEL 5</div><div style="font-size:26px;font-weight:bold;margin-top:8px">EventHub</div></td></tr><tr><td style="padding:32px"><h1 style="font-size:22px;line-height:1.3;margin:0 0 16px;color:#10243e">'+escapeEmailHtml(heading)+'</h1><p style="font-size:14px;line-height:1.75;color:#53657b;white-space:pre-wrap">'+escapeEmailHtml(body)+'</p><p style="margin:24px 0"><a href="'+escapeEmailHtml(href)+'" style="display:inline-block;background:#10243e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">'+escapeEmailHtml(label)+'</a></p></td></tr><tr><td style="padding:18px 32px;background:#f8fafc;color:#8190a3;font-size:11px;line-height:1.5">KSMU Hostel 5 EventHub · Automated message. Please do not reply.</td></tr></table></body></html>';
 const plain=body+"\n\n"+label+": "+href;
 return {subject,plain,html};
}
function adminInvitationEmail(payload){
 const token=String(payload.token||""),role=String(payload.role||""),eventName=String(payload.eventName||"All events"),name=String(payload.name||"EventHub account");
 if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)||!["admin","volunteer"].includes(role))throw new Error("Invalid administrator invitation.");
 const inviteUrl="https://ksmuhostel5.cc.cd/#/invite?token="+encodeURIComponent(token);
 const roleLabel=role==="admin"?"EventHub Administrator":"Event Volunteer";
 const scope=role==="admin"?"This invitation grants global EventHub Admin access across events.":"This invitation grants Volunteer access only for the selected event: "+eventName+".";
 const subject="EventHub · Invitation to join as "+roleLabel;
 const intro="You have been invited to join KSMU Hostel 5 EventHub.";
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#14243a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden"><tr><td style="padding:28px 32px;background:#10243e;color:#fff"><div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:#8ee8ee">KSMU HOSTEL 5</div><div style="font-size:26px;font-weight:bold;margin-top:8px">EventHub</div></td></tr><tr><td style="padding:32px"><h1 style="font-size:22px;line-height:1.3;margin:0 0 16px;color:#10243e">You are invited</h1><p style="font-size:14px;line-height:1.65;color:#53657b">Hello '+escapeEmailHtml(name)+',</p><p style="font-size:14px;line-height:1.65;color:#53657b">'+escapeEmailHtml(intro)+'</p><p style="font-size:15px;font-weight:bold;color:#10243e">'+escapeEmailHtml(roleLabel)+'</p><p style="font-size:14px;line-height:1.65;color:#53657b">'+escapeEmailHtml(scope)+'</p><p style="font-size:14px;line-height:1.65;color:#53657b">Sign in or create an EventHub account using this exact email address, verify it, and then accept the invitation. The link can be used once and expires in 7 days.</p><p style="margin:24px 0"><a href="'+escapeEmailHtml(inviteUrl)+'" style="display:inline-block;background:#10243e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">Review invitation</a></p><p style="font-size:12px;color:#718096;line-height:1.6">If you were not expecting this invitation, you can ignore this email. Do not forward the link; it is a one-time access token.</p></td></tr><tr><td style="padding:18px 32px;background:#f8fafc;color:#8190a3;font-size:11px;line-height:1.5">KSMU Hostel 5 EventHub · Automated message. Please do not reply.</td></tr></table></body></html>';
 const plain=["Hello "+name+",","",intro,"","Role: "+roleLabel,scope,"","Sign in or create an EventHub account with this exact email address, verify it, then accept the invitation within 7 days: "+inviteUrl,"","Do not forward this one-time link."].join("\n");
 return {subject,plain,html};
}
function aiAlertEmail(payload){
 const title=String(payload.title||"EventHub platform alert").slice(0,180);
 const message=String(payload.message||"A platform health condition requires attention.").slice(0,1200);
 const severity=String(payload.severity||"warning").toUpperCase();
 const subject=("EventHub · "+severity+" · "+title).slice(0,190);
 const plain="EventHub Super Admin alert\n\n"+severity+": "+title+"\n\n"+message+"\n\nOpen the Super Admin Control Centre to investigate. Approval is required before any production change.";
 const html='<!doctype html><html lang="en"><body style="font-family:Arial,sans-serif;background:#f4f7fb;padding:24px;color:#17283d"><table role="presentation" style="max-width:600px;margin:auto;background:#fff;border-radius:14px;padding:28px;width:100%"><tr><td><p style="color:#62748a;font-size:12px;letter-spacing:2px">EVENTHUB · SUPER ADMIN</p><h1 style="font-size:22px">'+escapeEmailHtml(title)+'</h1><p style="display:inline-block;padding:6px 10px;background:#fff3dc;border-radius:8px;font-weight:bold">'+escapeEmailHtml(severity)+'</p><p style="line-height:1.6">'+escapeEmailHtml(message)+'</p><p style="color:#62748a;font-size:13px">Open the Super Admin Control Centre to investigate. Approval is required before any production change.</p></td></tr></table></body></html>';
 return {subject,plain,html};
}
async function handleInternalNotification(request,env){
 const raw=await request.text();
 if(!await verifyInternalSignature(env,raw,request.headers.get("x-eventhub-signature")||""))return fail("Unauthorized internal notification.",401);
 let payload;try{payload=JSON.parse(raw);}catch{return fail("Invalid notification payload.");}
 const type=String(payload.type||"");
 if(!["registration_confirmation","registration_update","registration_cancelled","registration_pass_reissued","event_reminder","feedback_invite","feedback_reminder","targeted_announcement","admin_new_registration","support_notification","template_preview","admin_invitation","ai_alert"].includes(type))return fail("Unsupported notification type.");
 const to=String(payload.to||"").trim().toLowerCase();if(!validEmail(to))return fail("Invalid notification recipient.");
 const managed=await managedEventNotificationEmail(env,type,payload);
 if(type==="template_preview"&&!managed)return fail("Template preview was not found.",404);
 const mail=managed||(type==="admin_invitation"?adminInvitationEmail(payload):type==="ai_alert"?aiAlertEmail(payload):type==="support_notification"?supportNotificationEmail(payload):type==="targeted_announcement"?targetedAnnouncementEmail(payload):eventNotificationEmail(type,payload));
 await sendMail(env,to,mail.subject,mail.plain,mail.html);
 return json({ok:true});
}
async function requestIpHash(request){
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  return digest("eventhub-auth-ip:"+ip);
}
async function attemptAllowed(env,subject,action,ipHash){
  const cutoff=Math.floor(Date.now()/1000)-900;
  const row=await env.DB.prepare("SELECT COUNT(*) AS n FROM account_auth_attempts WHERE subject_hash IN (?,?) AND action=? AND created_at>?").bind(subject,ipHash,action,cutoff).first();
  return Number(row?.n||0)<16;
}
async function recordAttempt(env,subject,action,success=0,ipHash){
  const stamp=Math.floor(Date.now()/1000);
  await env.DB.prepare("INSERT INTO account_auth_attempts(id,subject_hash,action,created_at,success) VALUES(?,?,?,?,?),(?,?,?,?,?)")
    .bind(crypto.randomUUID(),subject,action,stamp,success,crypto.randomUUID(),ipHash,action,stamp,success).run();
}
function randomSixDigitCode(){
  const limit=Math.floor(0x100000000/900000)*900000;
  const value=new Uint32Array(1);
  do{crypto.getRandomValues(value);}while(value[0]>=limit);
  return String(100000+(value[0]%900000));
}
async function issueChallenge(env,email,purpose,accountId=null){
  const code=randomSixDigitCode();
  const id=crypto.randomUUID(), created=now(), expires=Math.floor(Date.now()/1000)+600;
  await env.DB.prepare("UPDATE account_challenges SET consumed_at=? WHERE email=? AND purpose=? AND consumed_at IS NULL").bind(created,email,purpose).run();
  await env.DB.prepare("INSERT INTO account_challenges(id,account_id,email,purpose,code_hash,expires_at,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,accountId,email,purpose,await digest(id+":"+code),expires,created).run();
  const reset=purpose==="password_reset";
  const subject=reset?"Reset your EventHub password":"Your EventHub verification code";
  const plain=reset?`Your password reset code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`:`Your verification code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`;
  await sendMail(env,email,subject,plain,verificationEmailHtml(code,purpose));
}
async function verifyChallenge(env,email,purpose,code){
  const row=await env.DB.prepare("SELECT * FROM account_challenges WHERE email=? AND purpose=? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1").bind(email,purpose).first();
  const current=Math.floor(Date.now()/1000);
  if(!row||row.expires_at<current||row.attempts>=5)return null;
  const counted=await env.DB.prepare("UPDATE account_challenges SET attempts=attempts+1 WHERE id=? AND consumed_at IS NULL AND expires_at>? AND attempts<5").bind(row.id,current).run();
  if(!(counted.meta?.changes>0))return null;
  if(await digest(row.id+":"+code)!==row.code_hash)return null;
  const consumed=await env.DB.prepare("UPDATE account_challenges SET consumed_at=? WHERE id=? AND consumed_at IS NULL AND expires_at>?").bind(now(),row.id,current).run();
  return consumed.meta?.changes>0?row:null;
}
async function createSession(env,accountId,request,remember){
  const token=b64url(random(32)),sessionId=crypto.randomUUID(),created=now(),ttl=remember?2592000:86400,expires=Math.floor(Date.now()/1000)+ttl;
  await env.DB.prepare("INSERT INTO account_sessions(id,account_id,token_hash,created_at,expires_at,last_seen_at,user_agent) VALUES(?,?,?,?,?,?,?)").bind(sessionId,accountId,await digest(token),created,expires,created,(request.headers.get("User-Agent")||"").slice(0,300)).run();
  return {id:sessionId,token,ttl};
}
async function isPrimaryOwnerAccount(accountId,env){
 let owner=null;
 try{owner=await env.DB.prepare("SELECT account_id FROM eventhub_primary_owner WHERE singleton=1").first();}catch{}
 if(owner?.account_id)return owner.account_id===accountId;
 const grants=await env.DB.prepare("SELECT account_id FROM eventhub_web_roles WHERE role='super_admin' AND event_id IS NULL AND active=1").all();
 const rows=grants.results||[];
 return rows.length===1&&rows[0].account_id===accountId;
}
async function createMfaChallenge(accountId,purpose,env,sessionId=null){
 const raw=b64url(random(32)),created=Math.floor(Date.now()/1000);
 await env.DB.prepare("DELETE FROM account_mfa_challenges WHERE expires_at<? OR consumed_at IS NOT NULL").bind(created).run();
 await env.DB.prepare("INSERT INTO account_mfa_challenges(token_hash,account_id,purpose,created_at,expires_at,attempts,session_id) VALUES(?,?,?,?,?,0,?)")
  .bind(await digest(raw),accountId,purpose,created,created+(purpose==="login"?300:purpose==="step_up"&&sessionId?300:600),sessionId).run();
 return raw;
}
async function ownerMfaGate(accountId,email,env){
 if(!await isPrimaryOwnerAccount(accountId,env))return null;
 if(!env.MFA_ENCRYPTION_KEY)return fail("Owner MFA encryption is not configured. Contact the platform operator.",503);
 const factor=await env.DB.prepare("SELECT enabled_at FROM account_totp WHERE account_id=?").bind(accountId).first();
 if(factor?.enabled_at){
  const challengeToken=await createMfaChallenge(accountId,"login",env);
  return json({ok:true,mfaRequired:true,challengeToken,expiresIn:300,account:{email}});
 }
 const setupToken=await createMfaChallenge(accountId,"step_up",env);
 return json({ok:true,mfaSetupRequired:true,setupToken,expiresIn:600,account:{email}});
}
async function readMfaChallenge(raw,purpose,env){
 if(!/^[A-Za-z0-9_-]{40,60}$/.test(raw))return null;
 const stamp=Math.floor(Date.now()/1000),hash=await digest(raw);
 const row=await env.DB.prepare("SELECT token_hash,account_id,purpose,expires_at,attempts,session_id FROM account_mfa_challenges WHERE token_hash=? AND purpose=? AND consumed_at IS NULL AND expires_at>? AND attempts<5")
  .bind(hash,purpose,stamp).first();
 if(!row)return null;
 const bumped=await env.DB.prepare("UPDATE account_mfa_challenges SET attempts=attempts+1 WHERE token_hash=? AND consumed_at IS NULL AND expires_at>? AND attempts<5")
  .bind(hash,stamp).run();
 return bumped.meta?.changes>0?{...row,token_hash:hash}:null;
}
function normalizedRecoveryCode(value){return String(value||"").toUpperCase().replace(/[\s-]/g,"");}
function createRecoveryCodes(){
 const format=value=>value.match(/.{1,5}/g).join("-");
 return Array.from({length:10},()=>format(encodeBase32(random(12))));
}
async function mfaSetupStart(data,env){
 const raw=String(data.setupToken||""),challenge=await readMfaChallenge(raw,"step_up",env);
 if(!challenge||!await isPrimaryOwnerAccount(challenge.account_id,env))return fail("MFA setup session expired. Sign in again.",401);
 const account=await env.DB.prepare("SELECT email FROM accounts WHERE id=? AND status='active'").bind(challenge.account_id).first();
 if(!account)return fail("Account is not active.",403);
 const seed=random(20),secret=encodeBase32(seed),encrypted=await encryptTotpSecret(env.MFA_ENCRYPTION_KEY,challenge.account_id,seed);
 await env.DB.prepare("INSERT INTO account_totp(account_id,secret_ciphertext,enabled_at,created_at,last_counter) VALUES(?,?,NULL,?,NULL) ON CONFLICT(account_id) DO UPDATE SET secret_ciphertext=excluded.secret_ciphertext,enabled_at=NULL,created_at=excluded.created_at,last_counter=NULL")
  .bind(challenge.account_id,encrypted,now()).run();
 const label=encodeURIComponent("EventHub:"+account.email);
 const otpauthUri="otpauth://totp/"+label+"?secret="+secret+"&issuer=EventHub&algorithm=SHA1&digits=6&period=30";
 return json({ok:true,secret,otpauthUri,issuer:"EventHub",account:account.email});
}
async function mfaSetupConfirm(data,env){
 const raw=String(data.setupToken||""),code=String(data.code||"");
 const challenge=await readMfaChallenge(raw,"step_up",env);
 if(!challenge||!await isPrimaryOwnerAccount(challenge.account_id,env))return fail("MFA setup session expired. Sign in again.",401);
 const row=await env.DB.prepare("SELECT secret_ciphertext,enabled_at,last_counter FROM account_totp WHERE account_id=?").bind(challenge.account_id).first();
 if(!row||row.enabled_at)return fail("Start a new MFA setup session.",409);
 let secret;
 try{secret=await decryptTotpSecret(env.MFA_ENCRYPTION_KEY,challenge.account_id,row.secret_ciphertext);}catch{return fail("MFA secret could not be decrypted. Setup must be restarted.",503);}
 const counter=await verifyTotp(secret,code,row.last_counter);
 if(counter===null)return fail("The authenticator code is incorrect or expired.",401);
 const consumed=await env.DB.prepare("UPDATE account_mfa_challenges SET consumed_at=? WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?")
  .bind(now(),challenge.token_hash,Math.floor(Date.now()/1000)).run();
 if(!(consumed.meta?.changes>0))return fail("MFA setup session was already used.",401);
 const recoveryCodes=createRecoveryCodes(),created=now();
 const statements=[
  env.DB.prepare("DELETE FROM account_recovery_codes WHERE account_id=?").bind(challenge.account_id),
  ...await Promise.all(recoveryCodes.map(async code=>env.DB.prepare("INSERT INTO account_recovery_codes(id,account_id,code_hash,used_at,created_at) VALUES(?,?,?,NULL,?)").bind(crypto.randomUUID(),challenge.account_id,await digest(challenge.account_id+":"+normalizedRecoveryCode(code)),created))),
  env.DB.prepare("UPDATE account_totp SET enabled_at=?,last_counter=? WHERE account_id=? AND enabled_at IS NULL").bind(created,counter,challenge.account_id)
 ];
 const results=await env.DB.batch(statements);
 const enabled=results[results.length-1];
 if(!(enabled?.meta?.changes>0))return fail("MFA could not be activated. Restart setup.",409);
 return json({ok:true,mfaEnabled:true,recoveryCodes,message:"Save these recovery codes now. They will not be shown again."});
}
async function mfaLoginVerify(data,request,env){
 const raw=String(data.challengeToken||""),code=String(data.code||"").trim();
 const challenge=await readMfaChallenge(raw,"login",env);
 if(!challenge||!await isPrimaryOwnerAccount(challenge.account_id,env))return fail("MFA sign-in expired or unavailable. Sign in again.",401);
 const factor=await env.DB.prepare("SELECT secret_ciphertext,enabled_at,last_counter FROM account_totp WHERE account_id=?").bind(challenge.account_id).first();
 if(!factor?.enabled_at)return fail("Owner MFA is not enabled. Restart sign-in to complete setup.",403);
 let accepted=false;
 if(/^\d{6}$/.test(code)){
  let secret;
  try{secret=await decryptTotpSecret(env.MFA_ENCRYPTION_KEY,challenge.account_id,factor.secret_ciphertext);}catch{return fail("Owner MFA is temporarily unavailable. Contact the platform operator.",503);}
  const counter=await verifyTotp(secret,code,factor.last_counter);
  if(counter!==null){
   const updated=await env.DB.prepare("UPDATE account_totp SET last_counter=? WHERE account_id=? AND enabled_at IS NOT NULL AND (last_counter IS NULL OR last_counter<?)")
    .bind(counter,challenge.account_id,counter).run();
   accepted=updated.meta?.changes>0;
  }
 }else{
  const recovery=normalizedRecoveryCode(code);
  if(/^[A-Z2-7]{20}$/.test(recovery)){
   const codeHash=await digest(challenge.account_id+":"+recovery);
   const used=await env.DB.prepare("UPDATE account_recovery_codes SET used_at=? WHERE id=(SELECT id FROM account_recovery_codes WHERE account_id=? AND code_hash=? AND used_at IS NULL LIMIT 1) AND used_at IS NULL")
    .bind(now(),challenge.account_id,codeHash).run();
   accepted=used.meta?.changes>0;
  }
 }
 if(!accepted)return fail("The authenticator or recovery code is incorrect, expired, or already used.",401);
 const consumed=await env.DB.prepare("UPDATE account_mfa_challenges SET consumed_at=? WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?")
  .bind(now(),challenge.token_hash,Math.floor(Date.now()/1000)).run();
 if(!(consumed.meta?.changes>0))return fail("MFA sign-in session was already used.",401);
 const account=await env.DB.prepare("SELECT email FROM accounts WHERE id=? AND status='active'").bind(challenge.account_id).first();
 if(!account)return fail("Account is not active.",403);
 const session=await createSession(env,challenge.account_id,request,true);
 const verifiedAt=Math.floor(Date.now()/1000);
 await env.DB.prepare("UPDATE account_sessions SET mfa_step_up_at=? WHERE id=? AND account_id=?").bind(verifiedAt,session.id,challenge.account_id).run();
 await env.DB.prepare("UPDATE accounts SET last_login_at=?,updated_at=? WHERE id=?").bind(now(),now(),challenge.account_id).run();
 const remaining=await env.DB.prepare("SELECT COUNT(*) AS n FROM account_recovery_codes WHERE account_id=? AND used_at IS NULL").bind(challenge.account_id).first();
 return json({ok:true,account:{email:account.email},mfaVerified:true,recoveryCodesRemaining:Number(remaining?.n||0)},200,{"set-cookie":cookie(session.token,session.ttl)});
}


async function mfaStepUpStart(request,env){
 const session=await accountFromSession(request,env);
 if(!session)return fail("Sign in required.",401);
 if(!await isPrimaryOwnerAccount(session.id,env))return fail("Primary Owner access required.",403);
 if(!env.MFA_ENCRYPTION_KEY)return fail("Owner MFA encryption is not configured.",503);
 const factor=await env.DB.prepare("SELECT enabled_at FROM account_totp WHERE account_id=?").bind(session.id).first();
 if(!factor?.enabled_at)return fail("Owner authenticator setup must be completed before sensitive operations.",403);
 const challengeToken=await createMfaChallenge(session.id,"step_up",env,session.session_id);
 return json({ok:true,challengeToken,expiresIn:300,account:{email:session.email},purpose:"sensitive_operation"});
}
async function mfaStepUpVerify(data,request,env){
 const raw=String(data.challengeToken||""),code=String(data.code||"").trim();
 const session=await accountFromSession(request,env);
 if(!session)return fail("Sign in required.",401);
 const challenge=await readMfaChallenge(raw,"step_up",env);
 if(!challenge||challenge.account_id!==session.id||!challenge.session_id||challenge.session_id!==session.session_id)
  return fail("MFA verification request is invalid, expired or belongs to another session.",401);
 if(!await isPrimaryOwnerAccount(session.id,env))return fail("Primary Owner access required.",403);
 const factor=await env.DB.prepare("SELECT secret_ciphertext,enabled_at,last_counter FROM account_totp WHERE account_id=?").bind(session.id).first();
 if(!factor?.enabled_at)return fail("Owner MFA is not enabled.",403);
 let accepted=false;
 if(/^\d{6}$/.test(code)){
  let secret;
  try{secret=await decryptTotpSecret(env.MFA_ENCRYPTION_KEY,session.id,factor.secret_ciphertext);}catch{return fail("Owner MFA is temporarily unavailable.",503);}
  const counter=await verifyTotp(secret,code,factor.last_counter);
  if(counter!==null){
   const updated=await env.DB.prepare("UPDATE account_totp SET last_counter=? WHERE account_id=? AND enabled_at IS NOT NULL AND (last_counter IS NULL OR last_counter<?)")
    .bind(counter,session.id,counter).run();
   accepted=updated.meta?.changes>0;
  }
 }else{
  const recovery=normalizedRecoveryCode(code);
  if(/^[A-Z2-7]{20}$/.test(recovery)){
   const codeHash=await digest(session.id+":"+recovery);
   const used=await env.DB.prepare("UPDATE account_recovery_codes SET used_at=? WHERE id=(SELECT id FROM account_recovery_codes WHERE account_id=? AND code_hash=? AND used_at IS NULL LIMIT 1) AND used_at IS NULL")
    .bind(now(),session.id,codeHash).run();
   accepted=used.meta?.changes>0;
  }
 }
 if(!accepted)return fail("The authenticator or recovery code is incorrect, expired, or already used.",401);
 const stamp=Math.floor(Date.now()/1000);
 const consumed=await env.DB.prepare("UPDATE account_mfa_challenges SET consumed_at=? WHERE token_hash=? AND session_id=? AND consumed_at IS NULL AND expires_at>?")
  .bind(stamp,challenge.token_hash,session.session_id,stamp).run();
 if(!(consumed.meta?.changes>0))return fail("MFA verification request was already used.",401);
 const marked=await env.DB.prepare("UPDATE account_sessions SET mfa_step_up_at=? WHERE id=? AND account_id=? AND revoked_at IS NULL AND expires_at>?")
  .bind(stamp,session.session_id,session.id,stamp).run();
 if(!(marked.meta?.changes>0))return fail("The sign-in session has expired. Sign in again.",401);
 const remaining=await env.DB.prepare("SELECT COUNT(*) AS n FROM account_recovery_codes WHERE account_id=? AND used_at IS NULL").bind(session.id).first();
 return json({ok:true,mfaVerified:true,stepUpVerified:true,recoveryCodesRemaining:Number(remaining?.n||0),validForSeconds:300});
}

async function accountFromSession(request,env){
  const bearer=(request.headers.get("Authorization")||"").match(/^Bearer\\s+([A-Za-z0-9_-]{30,})$/i)?.[1];
  const cookie=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(cookieName+"="))?.slice(cookieName.length+1);
  const token=bearer||cookie;if(!token)return null;
  const currentSeconds=Math.floor(Date.now()/1000);
  const row=await env.DB.prepare("SELECT a.id,a.email,a.preferred_language,s.id AS session_id,s.created_at,s.expires_at,s.last_seen_at FROM account_sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND a.status='active'").bind(await digest(token),currentSeconds).first();
  if(!row)return null;
  const createdSeconds=row.created_at?Math.floor(Date.parse(row.created_at)/1000):null;
  const {shouldSlide,nextExpires}=computeSessionExpiry(createdSeconds,Number(row.expires_at),currentSeconds);
  if(shouldSlide){
   await env.DB.prepare("UPDATE account_sessions SET last_seen_at=?,expires_at=? WHERE id=?").bind(now(),nextExpires,row.session_id).run();
  }else if(shouldTouchSession(row.last_seen_at)){
   await env.DB.prepare("UPDATE account_sessions SET last_seen_at=? WHERE id=?").bind(now(),row.session_id).run();
  }
  return row||null;
}
async function readBody(request){try{return await request.json();}catch{return null;}}
function validEmail(value){return typeof value==="string"&&value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);}
function normalizePhone(value){const raw=String(value||"").trim();if(!/^\+[0-9\s().-]+$/.test(raw))return null;const digits=raw.replace(/\D/g,"");if(digits.length<8||digits.length>15)return null;return "+"+digits;}

const OAUTH_REDIRECT_BASE="https://api.ksmuhostel5.cc.cd/auth/oauth";
const APP_URL="https://ksmuhostel5.cc.cd";
const OAUTH_PROVIDERS={
 google:{client:"GOOGLE_CLIENT_ID",secret:"GOOGLE_CLIENT_SECRET",authorize:"https://accounts.google.com/o/oauth2/v2/auth",token:"https://oauth2.googleapis.com/token",jwks:"https://www.googleapis.com/oauth2/v3/certs",issuer:["https://accounts.google.com","accounts.google.com"]},
 telegram:{client:"TELEGRAM_CLIENT_ID",secret:"TELEGRAM_CLIENT_SECRET",authorize:"https://oauth.telegram.org/auth",token:"https://oauth.telegram.org/token",jwks:"https://oauth.telegram.org/.well-known/jwks.json",issuer:["https://oauth.telegram.org"]}
};
function oauthRedirect(provider){return OAUTH_REDIRECT_BASE+"/"+provider+"/callback";}
function oauthFlowId(state){const parts=String(state||"").split(".");const id=parts.length===2?parts[1]:"";return /^[A-Za-z0-9_-]{16,80}$/.test(id)?id:"";}
function oauthError(code,flowId=""){const query=new URLSearchParams({oauth_error:code});if(/^[A-Za-z0-9_-]{16,80}$/.test(flowId))query.set("oauth_flow",flowId);return Response.redirect(APP_URL+"/?"+query.toString()+"#/login",303);}
async function oauthJson(url,init){const r=await fetch(url,init);let d={};try{d=await r.json();}catch{}return r.ok&&!d.error?d:null;}
function decodeJwtPart(v){const p=v.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-v.length%4)%4);return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p),c=>c.charCodeAt(0))));}
async function verifyOidc(token,cfg,clientId,nonce){
 const p=String(token||"").split(".");if(p.length!==3)throw new Error("Invalid ID token.");
 const h=decodeJwtPart(p[0]),c=decodeJwtPart(p[1]);if(h.alg!=="RS256"||!h.kid)throw new Error("Unsupported ID token algorithm.");
 const jwks=await oauthJson(cfg.jwks,{}),jwk=jwks?.keys?.find(k=>k.kid===h.kid&&(!k.use||k.use==="sig")&&(!k.alg||k.alg==="RS256"));if(!jwk)throw new Error("OIDC signing key unavailable.");
 const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
 const sig=Uint8Array.from(atob(p[2].replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-p[2].length%4)%4)),x=>x.charCodeAt(0));
 const valid=await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,sig,encoder.encode(p[0]+"."+p[1]));
 const t=Math.floor(Date.now()/1000),aud=c.aud,okAud=aud===clientId||(Array.isArray(aud)&&aud.includes(clientId));
 if(!valid||!cfg.issuer.includes(c.iss)||!okAud||(Array.isArray(aud)&&c.azp!==clientId)||!Number.isFinite(c.exp)||c.exp<=t||!Number.isFinite(c.iat)||c.iat>t+300||c.iat<t-86400||c.nonce!==nonce||typeof c.sub!=="string"||!c.sub)throw new Error("OIDC ID token validation failed.");
 return c;
}
async function oauthStart(provider,env,url){
 const cfg=OAUTH_PROVIDERS[provider];if(!cfg||!env[cfg.client]||!env[cfg.secret])return new Response("Provider not configured.",{status:503});
 const flowId=String(url?.searchParams.get("flow_id")||"");if(flowId&&!/^[A-Za-z0-9_-]{16,80}$/.test(flowId))return new Response("Invalid OAuth flow.",{status:400});
 const state=b64url(random(32))+(flowId?"."+flowId:""),verifier=b64url(random(48)),challenge=b64url(await crypto.subtle.digest("SHA-256",encoder.encode(verifier))),nonce=b64url(random(24)),created=Math.floor(Date.now()/1000);
 await env.DB.prepare("DELETE FROM account_oauth_states WHERE expires_at<?").bind(created).run();
 await env.DB.prepare("INSERT INTO account_oauth_states(state_hash,provider,verifier,nonce,created_at,expires_at) VALUES(?,?,?,?,?,?)").bind(await digest(state),provider,verifier,nonce,created,created+600).run();
 const u=new URL(cfg.authorize);u.searchParams.set("client_id",String(env[cfg.client]));u.searchParams.set("redirect_uri",oauthRedirect(provider));u.searchParams.set("response_type","code");u.searchParams.set("response_mode","query");u.searchParams.set("scope",provider==="google"?"openid email profile":"openid profile phone");u.searchParams.set("state",state);u.searchParams.set("nonce",nonce);u.searchParams.set("code_challenge",challenge);u.searchParams.set("code_challenge_method","S256");if(provider==="google")u.searchParams.set("prompt","select_account");
 return Response.redirect(u.toString(),302);
}
async function createProviderSession(accountId,request,env,flowId=""){
 const handoff=b64url(random(32)),created=Math.floor(Date.now()/1000);
 await env.DB.prepare("DELETE FROM account_oauth_handoffs WHERE expires_at<? OR consumed_at IS NOT NULL").bind(created).run();
 await env.DB.prepare("INSERT INTO account_oauth_handoffs(token_hash,account_id,created_at,expires_at) VALUES(?,?,?,?)").bind(await digest(handoff),accountId,created,created+120).run();
 await env.DB.prepare("UPDATE accounts SET last_login_at=?,updated_at=? WHERE id=?").bind(now(),now(),accountId).run();
 return Response.redirect(APP_URL+"/?oauth_code="+encodeURIComponent(handoff)+(flowId?"&oauth_flow="+encodeURIComponent(flowId):"")+"#/login",303);
}
async function createProviderSessionJson(accountId,email,request,env){
 const mfa=await ownerMfaGate(accountId,email,env);if(mfa)return mfa;
 const s=await createSession(env,accountId,request,true);await env.DB.prepare("UPDATE accounts SET last_login_at=?,updated_at=? WHERE id=?").bind(now(),now(),accountId).run();
 return json({ok:true,account:{email}},200,{"set-cookie":cookie(s.token,s.ttl)});
}
async function oauthCallback(provider,url,request,env){
 const state=url.searchParams.get("state")||"",flowId=oauthFlowId(state),code=url.searchParams.get("code")||"";
 const cfg=OAUTH_PROVIDERS[provider];if(!cfg||!env[cfg.client]||!env[cfg.secret])return oauthError("not_configured",flowId);
 if(url.searchParams.has("error")||!state||!code)return oauthError("cancelled",flowId);
 const stamp=Math.floor(Date.now()/1000),saved=await env.DB.prepare("UPDATE account_oauth_states SET consumed_at=? WHERE state_hash=? AND provider=? AND consumed_at IS NULL AND expires_at>? RETURNING verifier,nonce").bind(stamp,await digest(state),provider,stamp).first();
 if(!saved)return oauthError("state",flowId);
 const form=new URLSearchParams({grant_type:"authorization_code",code,client_id:String(env[cfg.client]),redirect_uri:oauthRedirect(provider),code_verifier:saved.verifier});
 const headers={"content-type":"application/x-www-form-urlencoded"};
 if(provider==="telegram")headers.authorization="Basic "+btoa(String(env[cfg.client])+":"+String(env[cfg.secret]));
 else form.set("client_secret",String(env[cfg.secret]));
 const tokens=await oauthJson(cfg.token,{method:"POST",headers,body:form});
 if(!tokens?.id_token)return oauthError("provider",flowId);
 const claims=await verifyOidc(tokens.id_token,cfg,String(env[cfg.client]),saved.nonce);
 if(provider==="google"){
  const email=String(claims.email||"").trim().toLowerCase();if(claims.email_verified!==true||!validEmail(email))return oauthError("email",flowId);
  const existing=await env.DB.prepare("SELECT a.id,a.status FROM account_identities i JOIN accounts a ON a.id=i.account_id WHERE i.provider='google' AND i.provider_subject=?").bind(claims.sub).first();
  if(existing)return existing.status==="active"?createProviderSession(existing.id,request,env,flowId):oauthError("inactive",flowId);
  const emailAccount=await env.DB.prepare("SELECT id,status,email_verified_at FROM accounts WHERE email=?").bind(email).first();
  if(emailAccount){
   if(emailAccount.status!=="active")return oauthError("inactive",flowId);
   if(!emailAccount.email_verified_at)return oauthError("link_required",flowId);
   try{
    await env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'google',?,?,?)").bind(crypto.randomUUID(),emailAccount.id,claims.sub,email,now()).run();
   }catch(error){
    const raced=await env.DB.prepare("SELECT account_id FROM account_identities WHERE provider='google' AND provider_subject=?").bind(claims.sub).first();
    if(raced?.account_id===emailAccount.id)return createProviderSession(emailAccount.id,request,env,flowId);
    return oauthError("link_required",flowId);
   }
   return createProviderSession(emailAccount.id,request,env,flowId);
  }
  const id=crypto.randomUUID(),created=now(),name=String(claims.name||"").trim().slice(0,100)||null;
  try{await env.DB.batch([
   env.DB.prepare("INSERT INTO accounts(id,email,password_hash,email_verified_at,status,preferred_language,created_at,updated_at,full_name) VALUES(?,?,NULL,?,'active','ru',?,?,?)").bind(id,email,created,created,created,name),
   env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'google',?,?,?)").bind(crypto.randomUUID(),id,claims.sub,email,created)
  ]);}catch(e){const raced=await env.DB.prepare("SELECT a.id,a.status FROM account_identities i JOIN accounts a ON a.id=i.account_id WHERE i.provider='google' AND i.provider_subject=?").bind(claims.sub).first();if(raced?.status==="active")return createProviderSession(raced.id,request,env,flowId);if(await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first())return oauthError("link_required",flowId);throw e;}
  return createProviderSession(id,request,env,flowId);
 }
 const existing=await env.DB.prepare("SELECT a.id,a.status FROM account_identities i JOIN accounts a ON a.id=i.account_id WHERE i.provider='telegram' AND i.provider_subject=?").bind(claims.sub).first();
 if(existing)return existing.status==="active"?createProviderSession(existing.id,request,env,flowId):oauthError("inactive",flowId);
 const pendingToken=b64url(random(32)),pendingHash=await digest(pendingToken),created=Math.floor(Date.now()/1000);
 const phone=claims.phone_number_verified===true&&claims.phone_number?normalizePhone("+"+String(claims.phone_number).replace(/^\+/,"")):null;
 await env.DB.prepare("DELETE FROM account_oauth_pending WHERE expires_at<? OR consumed_at IS NOT NULL OR provider_subject=?").bind(created,claims.sub).run();
 try{await env.DB.prepare("INSERT INTO account_oauth_pending(token_hash,provider_subject,full_name,phone,phone_verified,created_at,expires_at) VALUES(?,?,?,?,?,?,?)").bind(pendingHash,claims.sub,String(claims.name||[claims.given_name,claims.family_name].filter(Boolean).join(" ")||"").trim().slice(0,100)||null,phone,phone?1:0,created,created+900).run();}
 catch(e){const raced=await env.DB.prepare("SELECT a.id,a.status FROM account_identities i JOIN accounts a ON a.id=i.account_id WHERE i.provider='telegram' AND i.provider_subject=?").bind(claims.sub).first();if(raced?.status==="active")return createProviderSession(raced.id,request,env,flowId);throw e;}
 return Response.redirect(APP_URL+"/?telegram_pending="+encodeURIComponent(pendingToken)+(flowId?"&oauth_flow="+encodeURIComponent(flowId):"")+"#/login",303);
}
async function telegramEmailRequest(data,request,env){
 const token=String(data.pendingToken||""),email=String(data.email||"").trim().toLowerCase();if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)||!validEmail(email))return fail("Enter a valid email address.");
 const hash=await digest(token),stamp=Math.floor(Date.now()/1000),ip=await requestIpHash(request);if(!(await attemptAllowed(env,hash,"telegram_email",ip)))return fail("Please wait before trying again.",429);
 const pending=await env.DB.prepare("SELECT token_hash FROM account_oauth_pending WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?").bind(hash,stamp).first();if(!pending)return fail("Telegram sign-in expired. Start again.",401);
 if(await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first())return json({ok:false,code:"EMAIL_EXISTS",message:"This email already belongs to an EventHub account. Sign in with email; accounts are not merged automatically."},409);
 const id=crypto.randomUUID(),created=now(),code=randomSixDigitCode(),codeHash=await digest(id+":"+code);
 await env.DB.prepare("UPDATE telegram_email_challenges SET consumed_at=? WHERE pending_hash=? AND consumed_at IS NULL").bind(created,hash).run();
 await env.DB.prepare("INSERT INTO telegram_email_challenges(id,pending_hash,email,code_hash,expires_at,created_at) VALUES(?,?,?,?,?,?)").bind(id,hash,email,codeHash,stamp+600,created).run();
 try{await sendMail(env,email,"Verify your EventHub email","Your verification code is "+code+". It expires in 10 minutes. If you did not request this, ignore this email.");}
 catch{await env.DB.prepare("UPDATE telegram_email_challenges SET consumed_at=? WHERE id=?").bind(now(),id).run();throw new Error("Email delivery is temporarily unavailable.");}
 await recordAttempt(env,hash,"telegram_email",1,ip);return json({ok:true,message:"Check your email for a verification code."});
}
async function telegramEmailVerify(data,request,env){
 const token=String(data.pendingToken||""),email=String(data.email||"").trim().toLowerCase(),code=String(data.code||"");if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)||!validEmail(email)||!/^\d{6}$/.test(code))return fail("Invalid or expired verification code.");
 const hash=await digest(token),stamp=Math.floor(Date.now()/1000),pending=await env.DB.prepare("SELECT * FROM account_oauth_pending WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?").bind(hash,stamp).first();if(!pending)return fail("Telegram sign-in expired. Start again.",401);
 const ch=await env.DB.prepare("SELECT * FROM telegram_email_challenges WHERE pending_hash=? AND email=? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1").bind(hash,email).first();if(!ch||ch.expires_at<stamp||ch.attempts>=5)return fail("Incorrect or expired verification code.",401);
 const bump=await env.DB.prepare("UPDATE telegram_email_challenges SET attempts=attempts+1 WHERE id=? AND consumed_at IS NULL AND expires_at>? AND attempts<5").bind(ch.id,stamp).run();if(!(bump.meta?.changes>0)||await digest(ch.id+":"+code)!==ch.code_hash)return fail("Incorrect or expired verification code.",401);
 if(await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first())return json({ok:false,code:"EMAIL_EXISTS",message:"This email already belongs to an EventHub account. Sign in with email; accounts are not merged automatically."},409);
 const consumed=await env.DB.prepare("UPDATE telegram_email_challenges SET consumed_at=? WHERE id=? AND consumed_at IS NULL").bind(now(),ch.id).run();if(!(consumed.meta?.changes>0))return fail("Verification code already used.",401);
 const id=crypto.randomUUID(),created=now();
 try{await env.DB.batch([
  env.DB.prepare("INSERT INTO accounts(id,email,password_hash,email_verified_at,status,preferred_language,created_at,updated_at,full_name,phone,phone_verified_at) VALUES(?,?,NULL,?,'active','ru',?,?,?,?,?)").bind(id,email,created,created,created,pending.full_name,pending.phone,pending.phone_verified?created:null),
  env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'telegram',?,?,?)").bind(crypto.randomUUID(),id,pending.provider_subject,email,created),
  env.DB.prepare("UPDATE account_oauth_pending SET consumed_at=? WHERE token_hash=? AND consumed_at IS NULL").bind(created,hash)
 ]);}catch(e){const raced=await env.DB.prepare("SELECT a.id,a.status FROM account_identities i JOIN accounts a ON a.id=i.account_id WHERE i.provider='telegram' AND i.provider_subject=?").bind(pending.provider_subject).first();if(raced?.status==="active")return createProviderSessionJson(raced.id,email,request,env);if(await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first())return json({ok:false,code:"EMAIL_EXISTS",message:"This email already belongs to an EventHub account. Sign in with email; accounts are not merged automatically."},409);throw e;}
 return createProviderSessionJson(id,email,request,env);
}


function vkConstantTimeEqual(a,b){
 const left=String(a||""),right=String(b||"");
 if(left.length!==right.length)return false;
 let diff=0;
 for(let i=0;i<left.length;i++)diff|=left.charCodeAt(i)^right.charCodeAt(i);
 return diff===0;
}
async function verifyVkLaunchParams(raw,env){
 const query=String(raw||"").replace(/^\?/,"");
 if(!query||query.length>8000||!env.VK_APP_ID||!env.VK_APP_SECRET)return null;
 const params=new URLSearchParams(query),all=[...params.entries()],signs=all.filter(([key])=>key==="sign");
 if(signs.length!==1||!signs[0][1]||!/^[A-Za-z0-9_-]{43}$/.test(signs[0][1]))return null;
 const vkEntries=all.filter(([key])=>key.startsWith("vk_"));
 if(!vkEntries.length)return null;
 const seen=new Set();
 for(const [key] of vkEntries){if(seen.has(key))return null;seen.add(key);}
 const get=name=>{const values=params.getAll(name);return values.length===1?values[0]:"";};
 const appId=get("vk_app_id"),subject=get("vk_user_id"),timestamp=get("vk_ts"),signature=signs[0][1];
 if(appId!==String(env.VK_APP_ID)||!/^\d{1,20}$/.test(subject)||!/[1-9]/.test(subject)||!/^\d{10}$/.test(timestamp))return null;
 const issued=Number(timestamp),current=Math.floor(Date.now()/1000);
 if(!Number.isSafeInteger(issued)||issued>current+60||current-issued>600)return null;
 const ordered=vkEntries.slice().sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
 const canonical=new URLSearchParams();
 for(const [key,value] of ordered)canonical.append(key,value);
 const key=await crypto.subtle.importKey("raw",encoder.encode(String(env.VK_APP_SECRET)),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const mac=await crypto.subtle.sign("HMAC",key,encoder.encode(canonical.toString()));
 const expected=b64url(mac);
 if(!vkConstantTimeEqual(expected,signature))return null;
 const firstName=get("vk_first_name").trim().slice(0,50),lastName=get("vk_last_name").trim().slice(0,50);
 const suggestedName=[firstName,lastName].filter(Boolean).join(" ").slice(0,100);
 return {subject,issued,signature,canonical:canonical.toString(),suggestedName};
}
async function vkRequireRecentOwnerMfa(account,env){
 if(!await isPrimaryOwnerAccount(account.id,env))return null;
 const session=await env.DB.prepare("SELECT mfa_step_up_at FROM account_sessions WHERE id=? AND account_id=? AND revoked_at IS NULL").bind(account.session_id,account.id).first();
 const current=Math.floor(Date.now()/1000);
 if(!session||!Number(session.mfa_step_up_at||0)||current-Number(session.mfa_step_up_at)>600){
  return json({ok:false,code:"MFA_STEP_UP_REQUIRED",message:"Confirm Owner MFA before linking a VK identity."},428);
 }
 return null;
}
async function vkLinkIdentity(account,subject,env){
 const existing=await env.DB.prepare("SELECT account_id FROM account_identities WHERE provider='vk' AND provider_subject=?").bind(subject).first();
 if(existing){
  if(existing.account_id===account.id)return {ok:true,linked:true,alreadyLinked:true,account:{email:account.email}};
  return fail("This VK identity is already linked to another EventHub account.",409);
 }
 const accountIdentity=await env.DB.prepare("SELECT provider_subject FROM account_identities WHERE account_id=? AND provider='vk'").bind(account.id).first();
 if(accountIdentity)return fail("This EventHub account already has a different VK identity linked.",409);
 try{
  await env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'vk',?,NULL,?)").bind(crypto.randomUUID(),account.id,subject,now()).run();
 }catch(error){
  const raced=await env.DB.prepare("SELECT account_id FROM account_identities WHERE provider='vk' AND provider_subject=?").bind(subject).first();
  if(raced?.account_id===account.id)return {ok:true,linked:true,alreadyLinked:true,account:{email:account.email}};
  return fail("This VK identity or EventHub account is already linked.",409);
 }
 return {ok:true,linked:true,alreadyLinked:false,account:{email:account.email}};
}
async function vkLaunch(data,request,env){
 const verified=await verifyVkLaunchParams(data.launchParams,env);
 if(!verified)return fail("VK launch signature is invalid or expired. Reopen EventHub from VK and try again.",401);
 const currentAccount=await accountFromSession(request,env);
 if(currentAccount){
  const stepUp=await vkRequireRecentOwnerMfa(currentAccount,env);if(stepUp)return stepUp;
 }
 const stamp=Math.floor(Date.now()/1000),launchHash=await digest("eventhub-vk-launch:"+verified.canonical+":"+verified.signature);
 await env.DB.prepare("DELETE FROM account_vk_registrations WHERE expires_at<?").bind(stamp).run();
 await env.DB.prepare("DELETE FROM account_vk_launch_replays WHERE expires_at<?").bind(stamp).run();
 const reserved=await env.DB.prepare("INSERT INTO account_vk_launch_replays(launch_hash,provider_subject,created_at,expires_at) VALUES(?,?,?,?) ON CONFLICT(launch_hash) DO NOTHING")
  .bind(launchHash,verified.subject,stamp,verified.issued+600).run();
 if(!(reserved.meta?.changes>0))return fail("These VK launch parameters have already been used. Reopen the Mini App in VK.",409);
 if(currentAccount){
  const linked=await vkLinkIdentity(currentAccount,verified.subject,env);
  if(linked instanceof Response)return linked;
  await env.DB.prepare("UPDATE account_vk_registrations SET consumed_at=?,suggested_name=NULL,email=NULL,full_name=NULL,phone=NULL,password_hash=NULL,code_hash=NULL,code_expires_at=NULL WHERE provider_subject=? AND consumed_at IS NULL").bind(now(),verified.subject).run();
  return json(linked);
 }
 const identity=await env.DB.prepare("SELECT a.id,a.email,a.status FROM account_identities i JOIN accounts a ON a.id=i.account_id WHERE i.provider='vk' AND i.provider_subject=?").bind(verified.subject).first();
 if(identity){
  if(identity.status!=="active")return fail("This EventHub account is not active. Contact the event team.",403);
  return await createProviderSessionJson(identity.id,identity.email,request,env);
 }
 const pendingToken=b64url(random(32)),tokenHash=await digest(pendingToken),created=Math.floor(Date.now()/1000);
 await env.DB.prepare("INSERT INTO account_vk_registrations(token_hash,provider_subject,suggested_name,created_at,expires_at) VALUES(?,?,?,?,?) ON CONFLICT(provider_subject) DO UPDATE SET token_hash=excluded.token_hash,suggested_name=excluded.suggested_name,email=NULL,full_name=NULL,phone=NULL,password_hash=NULL,code_hash=NULL,created_at=excluded.created_at,expires_at=excluded.expires_at,code_expires_at=NULL,attempts=0,consumed_at=NULL")
  .bind(tokenHash,verified.subject,verified.suggestedName||null,created,created+900).run();
 return json({ok:true,registrationRequired:true,pendingToken,expiresIn:900,suggestedName:verified.suggestedName||""});
}
async function vkRegistrationStart(data,request,env){
 const token=String(data.pendingToken||""),email=String(data.email||"").trim().toLowerCase();
 const fullName=String(data.fullName||"").trim().replace(/\s+/g," "),phone=normalizePhone(data.phone);
 const password=String(data.password||""),confirmPassword=String(data.confirmPassword||"");
 if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)||!validEmail(email))return fail("Enter a valid email address and restart VK registration if the link expired.");
 if(fullName.length<2||fullName.length>100)return fail("Enter your full name.");
 if(!phone)return fail("Enter a valid phone number with country code.");
 if(password.length<8||password.length>128||password!==confirmPassword)return fail("Enter a password of at least 8 characters and confirm it.");
 const tokenHash=await digest(token),stamp=Math.floor(Date.now()/1000);
 const pending=await env.DB.prepare("SELECT token_hash,provider_subject,suggested_name FROM account_vk_registrations WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?").bind(tokenHash,stamp).first();
 if(!pending)return fail("VK registration expired. Reopen the Mini App in VK and start again.",401);
 if(await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first()){
  return json({ok:false,code:"EMAIL_EXISTS",message:"This email already belongs to an EventHub account. Sign in with that account, then reopen EventHub from VK to link this identity. Accounts are never merged by email."},409);
 }
 const ipHash=await requestIpHash(request);
 if(!(await attemptAllowed(env,tokenHash,"vk_register",ipHash)))return fail("Please wait before requesting another verification code.",429);
 const code=randomSixDigitCode(),codeHash=await digest(tokenHash+":"+code),passwordDigest=await passwordHash(password),created=now();
 const updated=await env.DB.prepare("UPDATE account_vk_registrations SET email=?,full_name=?,phone=?,password_hash=?,code_hash=?,code_expires_at=?,attempts=0 WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?")
  .bind(email,fullName,phone,passwordDigest,codeHash,stamp+600,tokenHash,stamp).run();
 if(!(updated.meta?.changes>0))return fail("VK registration expired. Reopen the Mini App in VK and start again.",401);
 try{
  await sendMail(env,email,"Your EventHub verification code","Your EventHub verification code is "+code+". It expires in 10 minutes. If you did not request this, ignore this email.",verificationEmailHtml(code,"verify_email"));
 }catch(error){
  await env.DB.prepare("UPDATE account_vk_registrations SET code_hash=NULL,code_expires_at=NULL WHERE token_hash=? AND consumed_at IS NULL").bind(tokenHash).run();
  throw error;
 }
 await recordAttempt(env,tokenHash,"vk_register",1,ipHash);
 return json({ok:true,codeSent:true,message:"Check your email for a six-digit verification code."});
}
async function vkRegistrationVerify(data,request,env){
 const token=String(data.pendingToken||""),email=String(data.email||"").trim().toLowerCase(),code=String(data.code||"").trim();
 if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)||!validEmail(email)||!/^\d{6}$/.test(code))return fail("Invalid or expired VK registration challenge.",401);
 const tokenHash=await digest(token),stamp=Math.floor(Date.now()/1000);
 const pending=await env.DB.prepare("SELECT * FROM account_vk_registrations WHERE token_hash=? AND email=? AND consumed_at IS NULL AND expires_at>?")
  .bind(tokenHash,email,stamp).first();
 if(!pending||!pending.code_hash||!pending.code_expires_at||Number(pending.code_expires_at)<=stamp||Number(pending.attempts)>=5)return fail("VK registration or email verification code expired. Start again from VK.",401);
 const bumped=await env.DB.prepare("UPDATE account_vk_registrations SET attempts=attempts+1 WHERE token_hash=? AND consumed_at IS NULL AND expires_at>? AND code_expires_at>? AND attempts<5")
  .bind(tokenHash,stamp,stamp).run();
 if(!(bumped.meta?.changes>0))return fail("VK registration or email verification code expired. Start again from VK.",401);
 if(!vkConstantTimeEqual(await digest(tokenHash+":"+code),pending.code_hash))return fail("The email verification code is incorrect or expired.",401);
 const consumed=await env.DB.prepare("UPDATE account_vk_registrations SET consumed_at=? WHERE token_hash=? AND consumed_at IS NULL AND expires_at>? AND code_expires_at>? AND code_hash=?")
  .bind(now(),tokenHash,stamp,stamp,pending.code_hash).run();
 if(!(consumed.meta?.changes>0))return fail("This VK registration challenge was already used. Start again from VK.",401);
 const accountId=crypto.randomUUID(),created=now();
 await env.DB.batch([
  env.DB.prepare("INSERT INTO accounts(id,email,password_hash,email_verified_at,status,preferred_language,created_at,updated_at,full_name,phone) VALUES(?,?,?,?, 'active','ru',?,?,?,?)")
   .bind(accountId,email,pending.password_hash,created,created,created,pending.full_name,pending.phone),
  env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'email',?,?,?)")
   .bind(crypto.randomUUID(),accountId,email,email,created),
  env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'vk',?,NULL,?)")
   .bind(crypto.randomUUID(),accountId,pending.provider_subject,created),
  env.DB.prepare("UPDATE account_vk_registrations SET suggested_name=NULL,email=NULL,full_name=NULL,phone=NULL,password_hash=NULL,code_hash=NULL,code_expires_at=NULL WHERE token_hash=? AND consumed_at IS NOT NULL").bind(tokenHash)
 ]);
 return await createProviderSessionJson(accountId,email,request,env);
}
async function vkLinkPendingRegistration(data,request,env){
 const token=String(data.pendingToken||"");
 if(!/^[A-Za-z0-9_-]{40,60}$/.test(token))return fail("VK linking request expired. Reopen EventHub from VK.",401);
 const account=await accountFromSession(request,env);
 if(!account)return fail("Sign in to your existing EventHub account before linking VK.",401);
 const stepUp=await vkRequireRecentOwnerMfa(account,env);if(stepUp)return stepUp;
 const tokenHash=await digest(token),stamp=Math.floor(Date.now()/1000);
 const pending=await env.DB.prepare("SELECT provider_subject FROM account_vk_registrations WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?")
  .bind(tokenHash,stamp).first();
 if(!pending)return fail("VK linking request expired. Reopen EventHub from VK and try again.",401);
 const linked=await vkLinkIdentity(account,pending.provider_subject,env);
 if(linked instanceof Response)return linked;
 await env.DB.prepare("UPDATE account_vk_registrations SET consumed_at=?,suggested_name=NULL,email=NULL,full_name=NULL,phone=NULL,password_hash=NULL,code_hash=NULL,code_expires_at=NULL WHERE token_hash=? AND consumed_at IS NULL AND expires_at>?")
  .bind(now(),tokenHash,stamp).run();
 return json({...linked,linked:true});
}

export async function handleAccountAuth(request,env){
  const url=new URL(request.url), path=url.pathname;
  if(!path.startsWith("/auth/"))return null;
  if(path==="/auth/internal/notify"){if(request.method!=="POST")return fail("Method not allowed.",405);return handleInternalNotification(request,env);}
  const oauthMatch=path.match(/^\/auth\/oauth\/(google|telegram)\/(start|callback)$/);
  if(oauthMatch){if(request.method!=="GET")return fail("Method not allowed.",405);try{return oauthMatch[2]==="start"?await oauthStart(oauthMatch[1],env,url):await oauthCallback(oauthMatch[1],url,request,env);}catch(error){console.error("OAuth callback failed:",error?.message||"unknown");const flowId=oauthMatch[2]==="start"?String(url.searchParams.get("flow_id")||""):oauthFlowId(url.searchParams.get("state")||"");return oauthError("temporary",flowId);}}
  if(!originAllowed(request,env))return fail("Request origin not allowed.",403);
  if(path==="/auth/vk/launch"||path==="/auth/vk/register"||path==="/auth/vk/verify"||path==="/auth/vk/link"){
    if(request.method!=="POST")return fail("Method not allowed.",405);
    const vkData=await readBody(request);if(!vkData)return fail("Invalid request.");
    try{
      if(path==="/auth/vk/launch")return await vkLaunch(vkData,request,env);
      if(path==="/auth/vk/register")return await vkRegistrationStart(vkData,request,env);
      if(path==="/auth/vk/verify")return await vkRegistrationVerify(vkData,request,env);
      return await vkLinkPendingRegistration(vkData,request,env);
    }catch(error){
      console.error("EventHub VK auth failure:",error?.message||"unknown error");
      return fail(error?.message==="Email delivery is not configured."?"Email services are not configured yet.":"VK authentication is temporarily unavailable.",503);
    }
  }
  if(request.method!=="POST")return fail("Method not allowed.",405);
  const data=await readBody(request);if(!data)return fail("Invalid request.");
  try{
    if(path==="/auth/mfa/enroll/start")return await mfaSetupStart(data,env);
    if(path==="/auth/mfa/enroll/confirm")return await mfaSetupConfirm(data,env);
    if(path==="/auth/mfa/verify")return await mfaLoginVerify(data,request,env);
    if(path==="/auth/mfa/step-up/start")return await mfaStepUpStart(request,env);
    if(path==="/auth/mfa/step-up/verify")return await mfaStepUpVerify(data,request,env);
    if(path==="/auth/oauth/exchange"){
      const code=String(data.code||"");if(!/^[A-Za-z0-9_-]{40,64}$/.test(code))return fail("Invalid or expired sign-in handoff.",401);
      const stamp=Math.floor(Date.now()/1000);
      const handoff=await env.DB.prepare("UPDATE account_oauth_handoffs SET consumed_at=? WHERE token_hash=? AND consumed_at IS NULL AND expires_at>? RETURNING account_id").bind(stamp,await digest(code),stamp).first();
      if(!handoff)return fail("This sign-in link has expired or was already used. Please try again.",401);
      const account=await env.DB.prepare("SELECT id,email,status FROM accounts WHERE id=?").bind(handoff.account_id).first();
      if(!account||account.status!=="active")return fail("This account is not active.",403);
      const mfa=await ownerMfaGate(account.id,account.email,env);if(mfa)return mfa;
      const session=await createSession(env,account.id,request,true);
      await env.DB.prepare("UPDATE accounts SET last_login_at=?,updated_at=? WHERE id=?").bind(now(),now(),account.id).run();
      return json({ok:true,account:{email:account.email}},200,{"set-cookie":cookie(session.token,session.ttl)});
    }
    if(path==="/auth/oauth/telegram/email")return await telegramEmailRequest(data,request,env);
    if(path==="/auth/oauth/telegram/verify")return await telegramEmailVerify(data,request,env);
    if(path==="/auth/register"){
      const email=String(data.email||"").trim().toLowerCase(),password=String(data.password||""),confirmPassword=String(data.confirmPassword||"");
      const fullName=String(data.fullName||"").trim().replace(/\s+/g," "),phone=normalizePhone(data.phone);
      if(!validEmail(email)||password.length<8||password.length>128)return fail("Enter a valid email and a password of at least 8 characters.");
      if(fullName.length<2||fullName.length>100)return fail("Enter your full name.");
      if(!phone)return fail("Enter a valid phone number with country code.");
      if(password!==confirmPassword)return fail("Passwords do not match.");
      const subject=await digest(email),ipHash=await requestIpHash(request);if(!(await attemptAllowed(env,subject,"register",ipHash)))return fail("Please wait before trying again.",429);
      const exists=await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first();
      if(exists){await recordAttempt(env,subject,"register",0,ipHash);return json({ok:false,code:"ACCOUNT_EXISTS",message:"An account with this email already exists. Please sign in or reset your password."},409);}
      const id=crypto.randomUUID(),stamp=now(),hash=await passwordHash(password);
      await env.DB.prepare("INSERT INTO accounts(id,email,password_hash,full_name,phone,status,created_at,updated_at) VALUES(?,?,?,?,?, 'pending',?,?)").bind(id,email,hash,fullName,phone,stamp,stamp).run();
      await env.DB.prepare("INSERT INTO account_identities(id,account_id,provider,provider_subject,provider_email,created_at) VALUES(?,?,'email',?,?,?)").bind(crypto.randomUUID(),id,email,email,stamp).run();
      try{await issueChallenge(env,email,"verify_email",id);}catch{await env.DB.prepare("DELETE FROM accounts WHERE id=?").bind(id).run();throw new Error("Email verification is temporarily unavailable.");}
      await recordAttempt(env,subject,"register",1,ipHash);return json({ok:true,message:"Check your email for a verification code."});
    }
    if(path==="/auth/verify-email"){
      const email=String(data.email||"").trim().toLowerCase(),code=String(data.code||"");
      if(!validEmail(email)||!/^\d{6}$/.test(code))return fail("Invalid or expired code.");
      const ch=await verifyChallenge(env,email,"verify_email",code);if(!ch)return fail("This email verification code is incorrect, expired, or already used. Request a new verification email.",401);
      await env.DB.prepare("UPDATE accounts SET status='active',email_verified_at=?,updated_at=? WHERE id=? AND status='pending'").bind(now(),now(),ch.account_id).run();
      return json({ok:true,message:"Email verified. You can now sign in."});
    }
    if(path==="/auth/login"){
      const email=String(data.email||"").trim().toLowerCase(),password=String(data.password||"");
      if(!validEmail(email)||!password)return fail("Invalid email or password.",401);
      const subject=await digest(email),ipHash=await requestIpHash(request);if(!(await attemptAllowed(env,subject,"login",ipHash)))return fail("Too many attempts. Try again later.",429);
      const account=await env.DB.prepare("SELECT id,email,password_hash,status FROM accounts WHERE email=?").bind(email).first();
      const ok=!!account&&account.status==="active"&&await passwordVerify(password,account.password_hash);
      await recordAttempt(env,subject,"login",ok?1:0,ipHash);if(!ok)return fail("Invalid email or password.",401);
      const mfa=await ownerMfaGate(account.id,account.email,env);if(mfa)return mfa;
      const s=await createSession(env,account.id,request,!!data.remember);
      await env.DB.prepare("UPDATE accounts SET last_login_at=?,updated_at=? WHERE id=?").bind(now(),now(),account.id).run();
      return json({ok:true,account:{email:account.email}},200,{"set-cookie":cookie(s.token,s.ttl)});
    }
    if(path==="/auth/logout"){
      const session=await accountFromSession(request,env);
      if(session)await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE id=?").bind(now(),session.session_id).run();
      return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":clearCookie()}});
    }
    if(path==="/auth/me"){
      const account=await accountFromSession(request,env);return account?json({ok:true,account:{email:account.email,language:account.preferred_language}}):fail("Not signed in.",401);
    }
    if(path==="/auth/recovery/request"){
      const email=String(data.email||"").trim().toLowerCase();if(!validEmail(email))return fail("Enter a valid email.");
      const subject=await digest(email),ipHash=await requestIpHash(request);if(!(await attemptAllowed(env,subject,"recovery",ipHash)))return fail("Please wait before trying again.",429);
      const account=await env.DB.prepare("SELECT id FROM accounts WHERE email=? AND status='active'").bind(email).first();
      if(account)await issueChallenge(env,email,"password_reset",account.id);
      await recordAttempt(env,subject,"recovery",0,ipHash);return json({ok:true,message:"If the address belongs to an account, recovery instructions will be sent."});
    }
    if(path==="/auth/recovery/complete"){
      const email=String(data.email||"").trim().toLowerCase(),code=String(data.code||""),password=String(data.password||"");
      if(!validEmail(email)||!/^\d{6}$/.test(code)||password.length<8||password.length>128)return fail("Invalid or expired recovery request.");
      const ch=await verifyChallenge(env,email,"password_reset",code);if(!ch)return fail("Invalid or expired recovery request.",401);
      const hash=await passwordHash(password);
      await env.DB.prepare("UPDATE accounts SET password_hash=?,updated_at=? WHERE id=?").bind(hash,now(),ch.account_id).run();
      await env.DB.prepare("UPDATE account_sessions SET revoked_at=? WHERE account_id=? AND revoked_at IS NULL").bind(now(),ch.account_id).run();
      return json({ok:true,message:"Password updated. Please sign in again."});
    }
    return fail("Unknown authentication endpoint.",404);
  }catch(error){
    if(isD1QuotaExceeded(error)){
      console.error("EventHub auth temporarily unavailable: D1 daily row-read quota exceeded.");
      return d1QuotaUnavailable();
    }
    console.error("EventHub auth failure:", error?.message || "unknown error");
    return fail(error?.message==="Email delivery is not configured."?"Email services are not configured yet.":"Authentication service temporarily unavailable.",503);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === "http:") {
      const secureUrl = new URL(request.url);
      secureUrl.protocol = "https:";
      return new Response(null, { status: 308, headers: { "location": secureUrl.toString(), "strict-transport-security": HSTS, "cache-control": "no-store" } });
    }
    const response = await handleAccountAuth(request, env);
    const base = response || new Response("Not found.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
    });
    const headers = new Headers(base.headers);
    headers.set("strict-transport-security", HSTS);
    return new Response(base.body, { status: base.status, statusText: base.statusText, headers });
  }
};
