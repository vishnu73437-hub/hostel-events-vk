/* EventHub workspace module. Loaded on demand by hostel5.js for signed-in workspace routes.
   It receives shared core helpers from window.EventHubCore and registers its functions in core.lazy. */
(function(core){
"use strict";
const {
 state, t, safeText, apiRequest, currentRoute, hasWebRole, render, roleTitle, pageHead, statCard, table, footer,
 loadingPanel, emptyPanel, workspaceErrorPanel, liveStatus, statusLabel, displayDate, displayDateTime, formatNumber,
 registrationEventName, registrationName, eventFeedbackForm, absoluteEventMediaUrl, turnstileWidget, authGate, noPermission,
 workspaceRequest, saveScanEventsCache, loadScanEventsCache, refreshRejectedScans, flushOfflineScans,
 recentScansHtml, rejectedScansHtml, sessionToken, EVENTHUB_WEB_API, accountRoleIdentity, $
} = core;
function workspaceNavCompactLabel(key){
 const labels={
  dashboard:["Home","Главная"],registrations:["My regs","Заявки"],myPass:["Passes","Пропуска"],
  support:["Help","Поддержка"],feedback:["Reviews","Отзывы"],notifications:["Inbox","Уведомления"],profile:["Profile","Профиль"],
  volunteerHome:["Overview","Обзор"],scanner:["Scan QR","Сканер QR"],attendance:["Attendance","Посещения"],
  adminHome:["Overview","Обзор"],manageEvents:["Events","События"],adminRegistrations:["Entries","Заявки"],
  tickets:["Tickets","Билеты"],team:["Team","Команда"],media:["Media","Медиа"],analytics:["Reports","Отчёты"],
  auditLog:["Audit","Аудит"],communications:["Updates","Новости"],
  "Pass templates":["Passes","Шаблоны"],"Email templates":["Email","Письма"],
  "Super Admin Control Centre":["Owner","Владелец"],"Storage & backups":["Storage","Хранилище"]
 };
 const pair=labels[key];return pair?pair[state.lang==="ru"?1:0]:t(key);
}

function roleSidebar(role,path){
 const personal=[
  ["/me","⌂","dashboard"],["/me/registrations","▤","registrations"],["/me/pass","▦","myPass"],
  ["/me/support","✉","support"],["/me/feedback","✧","feedback"],["/me/notifications","♧","notifications"],["/me/profile","◎","profile"]
 ];
 const volunteer=[
  ["/volunteer","⌂","volunteerHome"],["/volunteer/scan","▣","scanner"],["/volunteer/attendance","▤","attendance"]
 ];
 const admin=[
  ["/admin","⌂","adminHome"],["/admin/support","✉","support"],["/admin/feedback","✧","feedback"],
  ["/admin/events","◫","manageEvents"],["/admin/registrations","▤","adminRegistrations"],["/admin/tickets","▣","tickets"],
  ["/admin/team","♙","team"],["/admin/media","▧","media"],["/admin/pass-templates","▦","Pass templates"],
  ["/admin/email-templates","✉","Email templates"],["/admin/analytics","▥","analytics"],["/admin/scan","▣","scanner"],
  ["/admin/attendance","✓","attendance"],["/admin/audit","◷","auditLog"],["/admin/communications","✉","communications"]
 ];
 if(hasWebRole("super_admin"))admin.unshift(["/admin/control-centre","⚙","Super Admin Control Centre"]);
 if(hasWebRole("super_admin"))admin.push(["/admin/storage","▣","Storage & backups"]);
 const active=item=>path===item[0]||(item[0]==="/me/pass"&&path.startsWith("/me/pass/"));
 const link=item=>{const full=t(item[2]),compact=workspaceNavCompactLabel(item[2]);return '<a class="side-link '+(active(item)?"active":"")+'" href="'+(window.eventHubLocalizedPath?window.eventHubLocalizedPath(item[0]):item[0])+'" data-route="'+item[0]+'" aria-label="'+safeText(compact+" — "+full)+'" title="'+safeText(full)+'"'+(active(item)?' aria-current="page"':'')+'><span class="side-ico" aria-hidden="true">'+item[1]+'</span><span class="workspace-nav-label-full">'+safeText(full)+'</span><span class="workspace-nav-label-compact" aria-hidden="true">'+safeText(compact)+'</span></a>';};
 const group=(name,label,items)=>{
  if(!items.length)return "";
  const current=items.some(active);
  let saved=false;try{saved=localStorage.getItem("eventhub.workspace."+name)==="1";}catch{}
  const wide=!!(window.matchMedia&&window.matchMedia("(min-width: 1051px)").matches);
  return '<details class="workspace-nav-group" data-workspace-group="'+name+'" '+(current||saved||wide?"open":"")+'><summary class="workspace-nav-heading"><span>'+label+'</span><span class="workspace-nav-chevron" aria-hidden="true">⌄</span></summary><nav class="workspace-nav-links" aria-label="'+label+'">'+items.map(link).join("")+'</nav></details>';
 };
 const hasVolunteerScanner=(state.volunteerEvents||[]).some(e=>Number(e.scanner_enabled)===1&&e.status==="active"&&e.active!==0&&!e.archived_at);
 const volunteerItems=hasWebRole("volunteer")||hasWebRole("admin")?volunteer.filter(item=>item[0]!=="/volunteer/scan"||hasWebRole("admin")||hasVolunteerScanner):[];
 const adminItems=hasWebRole("admin")?admin:[];
 const en=state.lang!=="ru";
 return '<aside class="sidebar glass workspace-nav" aria-label="'+(en?"Workspace navigation":"Навигация по разделам")+'"><div class="side-label">'+(en?"Workspaces":"Разделы")+'</div>'+
  '<section class="workspace-nav-group workspace-nav-personal"><div class="workspace-nav-heading">'+(en?"Personal":"Личное")+'</div><nav class="workspace-nav-links" aria-label="'+(en?"Personal":"Личное")+'">'+personal.map(link).join("")+'</nav></section>'+
  group("volunteer",en?"Volunteer":"Волонтёр",volunteerItems)+
  group("admin",en?"Administrator":"Администратор",adminItems)+
 '</aside>';
}

function workspaceScannerShortcut(role,path){
 let target="";
 if(role==="admin"&&path==="/admin"&&hasWebRole("admin"))target="/admin/scan";
 if(role==="volunteer"&&path==="/volunteer"&&(state.volunteerEvents||[]).some(e=>Number(e.scanner_enabled)===1&&e.status==="active"&&e.active!==0&&!e.archived_at))target="/volunteer/scan";
 if(!target||document.querySelector("#modal-root .modal"))return "";
 const en=state.lang!=="ru";
 return '<a class="scanner-fab" href="'+(window.eventHubLocalizedPath?window.eventHubLocalizedPath(target):target)+'" data-route="'+target+'" aria-label="'+(en?"Open QR scanner":"Открыть QR-сканер")+'"><span aria-hidden="true">▣</span><span>'+(en?"Scan QR":"Сканировать QR")+'</span></a>';
}

function workspaceLayout(role,path,content){
 const accountEmail=state.account?.email||"";
 const desc=state.lang==="ru"?(role==="guest"?"Ваши регистрации, пропуска и данные аккаунта.":role==="volunteer"?"Назначенные задачи, QR-отметка и посещение.":"Управление мероприятиями, регистрациями, билетами, волонтёрами и операциями платформы."):(role==="guest"?"Your registrations, passes and account details.":role==="volunteer"?"Assigned duties, QR check-in and attendance.":"Manage events, registrations, tickets, volunteers and platform operations.");
 const isOwnerControlCentre=role==="admin"&&path==="/admin/control-centre";
 const workspaceLabel=role==="guest"?(state.lang==="ru"?"Личное":"Personal"):t(role);
 const workspaceHead=isOwnerControlCentre?"":'<div class="workspace-head"><div><div class="eyebrow">'+safeText(workspaceLabel)+'</div><h2>'+safeText(roleTitle(role,path))+'</h2><p>'+desc+'</p></div><div class="toolbar">'+accountRoleIdentity(accountEmail)+'</div></div>';
 return '<div class="container page"><div class="workspace">'+roleSidebar(role,path)+'<div class="workspace-main">'+workspaceHead+content+'</div></div></div>'+workspaceScannerShortcut(role,path)+footer();
}

function loadWorkspaceData(path){
 let key="",job=null;
 if(path.startsWith("/me")){
  key=(path.startsWith("/me/support")?"guestSupport:":"guest:")+path;
  job=async()=>{
   const passPath=path==="/me/pass"||path.startsWith("/me/pass/");
   if(passPath)state.passesError="";
   const needsRegistrations=path==="/me"||path==="/me/registrations"||path==="/me/pass"||path.startsWith("/me/pass/");
   if(needsRegistrations){const p=await workspaceRequest("/api/me/registrations");state.registrations=p.registrations||[];}
   if(path==="/me/certificates"){const c=await workspaceRequest("/api/me/certificates");state.certificates=c.certificates||[];}
   if(path==="/me/notifications"){
    const [inbox,prefs]=await Promise.all([workspaceRequest("/api/me/inbox"),workspaceRequest("/api/me/notification-preferences")]);
    state.inbox=inbox.notifications||[];state.notificationPreferences=prefs.preferences||{email_enabled:1,inbox_enabled:1,reminders_enabled:1};
   }
   if(path==="/me/sessions"){
    const sess=await workspaceRequest("/api/me/sessions");state.sessions=sess.sessions||[];
   }
   if(path==="/me/feedback"){
    const feedback=await workspaceRequest("/api/me/feedback");state.feedbackEvents=feedback.events||[];
   }
   if(path.startsWith("/me/support")){
    const p=await workspaceRequest("/api/me/support");state.supportThreads=p.threads||[];
    const parts=path.split("/").filter(Boolean);state.supportThread=null;state.supportMessages=[];state.supportAttachments=[];
    if(parts.length===3&&/^[0-9a-f-]{36}$/i.test(parts[2])){const d=await workspaceRequest("/api/me/support/"+encodeURIComponent(parts[2]));state.supportThread=d.thread;state.supportMessages=d.messages||[];state.supportAttachments=d.attachments||[];}
   }
   if(passPath){
    try{const passes=await workspaceRequest("/api/me/passes");state.passes=passes.passes||[];state.passesError="";}
    catch(error){state.passes=state.passes||[];state.passesError=error.message||"The pass request failed.";}
   }
  };
 }else if(path.startsWith("/volunteer")){
  key="volunteer";
  job=async()=>{
   try{const p=await workspaceRequest("/api/volunteer/events");state.volunteerEvents=p.events||[];saveScanEventsCache("volunteer",state.volunteerEvents);}catch(error){if(navigator.onLine)throw error;state.volunteerEvents=loadScanEventsCache("volunteer");}
   await refreshRejectedScans();
   if(navigator.onLine)await flushOfflineScans();
   if(path==="/volunteer/attendance"&&state.volunteerEvents.length){
    const params=new URLSearchParams(window.eventHubRouteSearch?window.eventHubRouteSearch():(location.hash.split("?")[1]||location.search.slice(1)));
    const eventId=params.get("eventId")||state.volunteerEvents[0].id;
    const a=await workspaceRequest("/api/volunteer/attendance?eventId="+encodeURIComponent(eventId));
    state.volunteerAttendance=a.attendance||[];state.volunteerAttendanceEventId=String(eventId);
   }
  };
 }else if(path.startsWith("/admin")){
  key=path==="/admin/scan"?"adminScan":path==="/admin/control-centre"?"superAdmin":path.startsWith("/admin/support")?"adminSupport":path==="/admin/feedback"?"adminFeedback":path==="/admin"?"adminSummary":path.startsWith("/admin/events")?"adminEvents":path==="/admin/registrations"?"adminRegistrations":path==="/admin/tickets"?"adminTickets":path==="/admin/team"?"adminRoles":path==="/admin/shifts"?"adminShifts":path==="/admin/analytics"?"adminAnalytics":path==="/admin/communications"?"announcements":path==="/admin/media"?"adminMedia":path==="/admin/pass-templates"?"adminPassTemplates":path==="/admin/email-templates"?"emailTemplates":path==="/admin/attendance"?"adminAttendance":path==="/admin/audit"?"adminAudit":"";
  const jobs={
   superAdmin:async()=>{
    const specs=[
     ["overview","/api/super-admin/overview"],["users","/api/super-admin/users?limit=100"],
     ["invitations","/api/super-admin/invitations"],["securityEvents","/api/super-admin/security/events"],
     ["incidents","/api/super-admin/security/incidents"],["operations","/api/super-admin/operations"],
     ["settings","/api/super-admin/settings"],["reviews","/api/super-admin/access-reviews"]
    ];
    const requestWithTimeout=(endpoint,milliseconds)=>new Promise((resolve,reject)=>{
     const timer=window.setTimeout(()=>reject(new Error("Request timed out after "+Math.round(milliseconds/1000)+" seconds.")),milliseconds);
     apiRequest(endpoint).then(value=>{window.clearTimeout(timer);resolve(value);},error=>{window.clearTimeout(timer);reject(error);});
    });
    state.superAdminLoadErrors=[];
    state.superAdminProviders=[];
    state.superAdminProvidersLoading=true;
    state.superAdminProvidersError="";
    // Provider readiness performs external B2 and GitHub probes.
    // Keep it off the critical path so the Owner control centre opens promptly.
    void requestWithTimeout("/api/super-admin/providers",20000)
     .then(result=>{state.superAdminProviders=result.providers||[];})
     .catch(error=>{state.superAdminProvidersError=error.message||"Provider inventory could not be loaded.";})
     .finally(()=>{state.superAdminProvidersLoading=false;if(currentRoute()===path)render();});
    const results=await Promise.allSettled(specs.map(([,endpoint])=>requestWithTimeout(endpoint,8000)));
    const values={},errors=[];
    results.forEach((result,index)=>{
     const [key,endpoint]=specs[index];
     if(result.status==="fulfilled")values[key]=result.value;
     else{values[key]={};errors.push({section:key,path:endpoint,message:result.reason?.message||"Request failed"});}
    });
    state.superAdminLoadErrors=errors;
    const overview=values.overview||{},users=values.users||{},invitations=values.invitations||{},
     securityEvents=values.securityEvents||{},incidents=values.incidents||{},operations=values.operations||{},
     settings=values.settings||{},reviews=values.reviews||{};
    state.superAdminOverview=overview.overview||{};
    state.superAdminUsers=users.users||[];
    state.superAdminInvitations=invitations.invitations||[];
    state.superAdminInvitationEvents=invitations.events||[];
    state.superAdminSecurityEvents=securityEvents.events||[];
    state.superAdminIncidents=incidents.incidents||[];
    state.superAdminOperations={alerts:operations.alerts||[],runs:operations.runs||[],backups:operations.backups||[]};
    state.superAdminSettings=settings.settings||[];
    state.superAdminReviews=reviews.reviews||[];
   },   adminSummary:async()=>{
    const [a,e,r]=await Promise.all([workspaceRequest("/api/admin/summary"),workspaceRequest("/api/admin/events"),workspaceRequest("/api/admin/registrations")]);
    state.adminSummary=a.summary;state.adminEvents=e.events||[];state.adminRegistrations=r.registrations||[];
   },
   adminFeedback:async()=>{
    const [f,e]=await Promise.all([workspaceRequest("/api/admin/feedback"),workspaceRequest("/api/admin/events")]);
    state.adminFeedback=f.feedback||[];state.adminFeedbackSummaries=f.summaries||[];state.adminEvents=e.events||[];
   },
   adminEvents:async()=>{const p=await workspaceRequest("/api/admin/events");state.adminEvents=p.events||[];},
   adminRegistrations:async()=>{const p=await workspaceRequest("/api/admin/registrations");state.adminRegistrations=p.registrations||[];},
   adminTickets:async()=>{const [e]=await Promise.all([workspaceRequest("/api/admin/events")]);state.adminEvents=e.events||[];const eventId=state.ticketEventId||String(state.adminEvents[0]?.id||"");state.ticketEventId=eventId;state.adminTicketTypes=eventId?(await workspaceRequest("/api/admin/ticket-types?eventId="+encodeURIComponent(eventId))).ticketTypes||[]:[];},
   adminRoles:async()=>{const [r,e]=await Promise.all([workspaceRequest("/api/admin/roles"),workspaceRequest("/api/admin/events")]);state.adminRoles=r.roles||[];state.adminEvents=e.events||[];},
   adminScan:async()=>{try{const p=await workspaceRequest("/api/admin/events");state.adminScanEvents=p.events||[];saveScanEventsCache("admin",state.adminScanEvents);}catch(error){if(navigator.onLine)throw error;state.adminScanEvents=loadScanEventsCache("admin");}await refreshRejectedScans();if(navigator.onLine)await flushOfflineScans();},
   adminAnalytics:async()=>{const p=await workspaceRequest("/api/admin/analytics");state.adminAnalytics=p.analytics||{};},
   announcements:async()=>{const [p,t]=await Promise.all([workspaceRequest("/api/admin/announcements"),workspaceRequest("/api/admin/announcements/targeted")]);state.adminAnnouncements=p.announcements||[];state.targetedAnnouncements=t.announcements||[];},
   adminAttendance:async()=>{
    const q=new URLSearchParams(window.eventHubRouteSearch?window.eventHubRouteSearch():(location.hash.split("?")[1]||location.search.slice(1)));
    if(q.get("eventId")&&!state.adminAttendanceEventId)state.adminAttendanceEventId=q.get("eventId");
    const params=new URLSearchParams();
    if(state.adminAttendanceEventId)params.set("eventId",state.adminAttendanceEventId);
    if(state.adminAttendanceCheckpoint)params.set("checkpoint",state.adminAttendanceCheckpoint);
    if(state.adminAttendanceQuery)params.set("q",state.adminAttendanceQuery);
    const [p,e]=await Promise.all([workspaceRequest("/api/admin/attendance"+(params.toString()?"?"+params.toString():"")),workspaceRequest("/api/admin/events")]);
    state.adminAttendance=p.attendance||[];state.adminAttendanceSummary=p.summary||null;state.adminEvents=e.events||[];
   },
   adminAudit:async()=>{const params=new URLSearchParams();if(state.adminAuditQuery)params.set("q",state.adminAuditQuery);if(state.adminAuditAction)params.set("action",state.adminAuditAction);const p=await workspaceRequest("/api/admin/audit"+(params.toString()?"?"+params.toString():""));state.adminAudit=p.audit||[];},
   emailTemplates:async()=>{const p=await workspaceRequest("/api/admin/email-templates");state.emailTemplates=p.templates||[];},
   adminPassTemplates:async()=>{
    const p=await workspaceRequest("/api/admin/events");state.adminEvents=p.events||[];
    const isSuper=hasWebRole("super_admin"),available=state.adminEvents.filter(e=>e.status!=="archived");
    let scope=state.passTemplateScope||"";
    if(!scope){const first=available[0]||state.adminEvents[0];scope=isSuper&&!first?"global":(first?String(first.id):"");}
    state.passTemplateScope=scope;
    state.passTemplatePreviewBg="";state.passTemplatePreviewLogo="";state.passTemplatePreviewBgFile=null;state.passTemplatePreviewLogoFile=null;
    if(!scope){state.passTemplateData=null;return;}
    const data=await workspaceRequest("/api/admin/pass-templates"+(scope==="global"?"":"?eventId="+encodeURIComponent(scope)));
    state.passTemplateData=data;
   },
   adminMedia:async()=>{
    const p=await workspaceRequest("/api/admin/events");state.adminEvents=p.events||[];
    const eventId=state.eventMediaEventId||String(state.adminEvents.find(e=>e.status!=="archived")?.id||"");state.eventMediaEventId=eventId;
    state.adminEventMedia=[];
    if(eventId){const media=await workspaceRequest("/api/admin/events/"+encodeURIComponent(eventId)+"/media");state.adminEventMedia=media.media||[];
     await Promise.all(state.adminEventMedia.map(async item=>{try{const response=await fetch(EVENTHUB_WEB_API+"/api/admin/event-media/"+encodeURIComponent(item.id)+"/file",{headers:{"Authorization":"Bearer "+sessionToken()}});if(response.ok)item.previewUrl=URL.createObjectURL(await response.blob());}catch{}}));
    }
   },
   adminSupport:async()=>{
    const [queue,roles,settings,guestRequests]=await Promise.all([workspaceRequest("/api/admin/support"),workspaceRequest("/api/admin/roles"),hasWebRole("super_admin")?workspaceRequest("/api/admin/support/settings"):Promise.resolve({settings:null}),workspaceRequest("/api/admin/support/guest-requests")]);
    state.adminSupportThreads=queue.threads||[];state.adminRoles=roles.roles||[];state.adminSupportSettings=settings.settings||null;state.adminGuestSupportRequests=guestRequests.requests||[];
    const parts=path.split("/").filter(Boolean);state.adminSupportThread=null;state.adminSupportMessages=[];state.adminSupportAssignmentHistory=[];state.adminSupportAttachments=[];
    if(parts.length===3&&/^[0-9a-f-]{36}$/i.test(parts[2])){const d=await workspaceRequest("/api/admin/support/"+encodeURIComponent(parts[2]));state.adminSupportThread=d.thread;state.adminSupportMessages=d.messages||[];state.adminSupportAssignmentHistory=d.assignmentHistory||[];state.adminSupportAttachments=d.attachments||[];}
   }
  };
  job=jobs[key];
 }
 if(!key||!job||state.workspaceLoaded[key]||state.workspaceLoading[key]||state.workspaceErrors[key])return;
 state.workspaceLoading[key]=true;
 job().then(()=>{state.workspaceLoaded[key]=true;delete state.workspaceErrors[key];})
 .catch(error=>{state.workspaceErrors[key]=error.message||"Unable to load live workspace data.";})
 .finally(()=>{state.workspaceLoading[key]=false;if(currentRoute()===path)render();});
}

function renderSuperAdminControlCentre(){
 const en=state.lang!=="ru",o=state.superAdminOverview||{},users=state.superAdminUsers||[],events=state.superAdminSecurityEvents||[],incidents=state.superAdminIncidents||[],providers=state.superAdminProviders||[],invitations=state.superAdminInvitations||[],invitationEvents=state.superAdminInvitationEvents||[],searchResults=state.superAdminSearchResults,ops=state.superAdminOperations||{alerts:[],runs:[],backups:[]};
 const userRows=users.map(user=>[safeText(user.full_name||"—"),safeText(user.email),safeText(user.status),safeText((user.roles||[]).filter(r=>r.active).map(r=>r.role+(r.event_id?" · event "+r.event_id:"")).join(", ")||"Participant"),'<form data-form="super-admin-user-status" class="toolbar"><input type="hidden" name="accountId" value="'+safeText(user.id)+'"><select class="select" name="status"><option value="active" '+(user.status==="active"?"selected":"")+'>Active</option><option value="locked" '+(user.status==="locked"?"selected":"")+'>Locked</option><option value="disabled" '+(user.status==="disabled"?"selected":"")+'>Disabled</option></select><button class="btn btn-ghost btn-small" type="submit">Save</button></form>']);
 const eventRows=events.slice(0,12).map(e=>[safeText(e.category),safeText(e.severity),safeText(e.actor_email||"System"),safeText(e.subject_email||"—"),displayDateTime(e.created_at)]);
 const incidentRows=incidents.map(x=>[safeText(x.title),safeText(x.severity),safeText(x.status),displayDateTime(x.updated_at)]);
 const alertRows=(ops.alerts||[]).map(x=>[safeText(x.title),safeText(x.severity),safeText(x.status),displayDateTime(x.created_at)]);
 const backup=ops.backups?.[0]||o.latestBackup||null;
 const invitationDefaultExpiry=new Date(Date.now()+30*86400000),invitationDefaultExpiryLocal=new Date(invitationDefaultExpiry.getTime()-invitationDefaultExpiry.getTimezoneOffset()*60000).toISOString().slice(0,16);
 const ownerVolunteerPermissions=["attendance.view","qr.entry","qr.proof","qr.exit"];

 const searchGroups=searchResults?([
  (searchResults.accounts||[]).length?'<h4>Accounts</h4>'+table(["Name","Email","Status"],searchResults.accounts.map(x=>[safeText(x.full_name||"—"),safeText(x.email),safeText(x.status)])):"",
  (searchResults.events||[]).length?'<h4>Events</h4>'+table(["Event","Date","Status"],searchResults.events.map(x=>[safeText(x.name),safeText(x.event_date||"—"),safeText(x.status)])):"",
  (searchResults.registrations||[]).length?'<h4>Registrations</h4>'+table(["Participant","Email","Event","Status","Created"],searchResults.registrations.map(x=>[safeText(x.full_name||"—"),safeText(x.email),safeText(x.event_name),safeText(x.status),displayDateTime(x.created_at)])):"",
  (searchResults.incidents||[]).length?'<h4>Security incidents</h4>'+table(["Incident","Severity","Status","Updated"],searchResults.incidents.map(x=>[safeText(x.title),safeText(x.severity),safeText(x.status),displayDateTime(x.updated_at)])):""
 ].filter(Boolean).join("")||'<p class="muted">No matching records found.</p>'):'<p class="muted">Search across accounts, events, registrations and security incidents. Enter at least two characters.</p>';


 const invitationRows=invitations.map(inv=>{
  const status=inv.accepted_at?"Accepted":inv.revoked_at?"Revoked":Date.parse(inv.expires_at)<=Date.now()?"Expired":"Pending";
  const action=status==="Pending"?'<form data-form="super-admin-invitation-revoke" class="toolbar"><input type="hidden" name="invitationId" value="'+safeText(inv.id)+'"><button class="btn btn-ghost btn-small" type="submit">Revoke</button></form>':"—";
  return [safeText(inv.email),safeText(inv.role),safeText(inv.event_name||"All events"),safeText(status),displayDateTime(inv.created_at),displayDateTime(inv.expires_at),action];
 });
 return pageHead("PRIMARY OWNER","Super Admin Control Centre","One secure workspace for identity, access reviews, security incidents, platform operations and global settings.",accountRoleIdentity(state.account?.email||""))+(state.superAdminLoadErrors?.length?'<div class="notice error"><b>Some sections could not load.</b><ul>'+state.superAdminLoadErrors.map(x=>'<li>'+safeText(x.section)+': '+safeText(x.message)+'</li>').join('')+'</ul></div>':'')+
 '<div class="stats">'+statCard("Accounts",formatNumber(o.accounts||0),"Registered identities","♙")+statCard("Assigned users",formatNumber(o.assignedUsers||0),"Users with roles","◎")+statCard("Open incidents",formatNumber(o.openIncidents||0),"Security cases","⚑")+statCard("Open alerts",formatNumber(o.openAlerts||0),"Operations alerts","◷")+'</div>'+

 '<section class="glass panel"><div class="panel-head"><h3>Global search</h3><span class="badge">Primary Owner only</span></div>'+
 '<form data-form="super-admin-global-search" class="field-row"><div class="field"><label>Search the platform</label><input class="input" type="search" name="q" minlength="2" maxlength="100" value="'+safeText(state.superAdminSearchQuery||"")+'" placeholder="Email, name, event, registration or incident" required></div><button class="btn btn-primary" type="submit">Search</button></form>'+
 '<div class="stack">'+searchGroups+'</div><p class="tiny">Results are limited per category. Search activity is audited without storing the search text.</p></section>'+


 '<section class="glass panel"><div class="panel-head"><h3>Admin invitations</h3><span class="badge">Primary Owner only</span></div>'+
 '<p class="tiny">Invite an Admin for global event management or a Volunteer for one selected event. The recipient must sign in with the invited, verified email address. Invitation links are single-use and expire after 7 days.</p>'+
 '<form data-form="super-admin-invitation" class="field-row">'+
 '<div class="field"><label>Invitee email</label><input class="input" type="email" name="email" maxlength="254" required autocomplete="email"></div>'+
 '<div class="field"><label>Role</label><select class="select" name="role"><option value="admin">Admin · all events</option><option value="volunteer">Volunteer · selected event</option></select></div>'+
 '<div class="field"><label>Event scope (Volunteer only)</label><select class="select" name="eventId"><option value="">Choose an event</option>'+invitationEvents.map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.name)+' · '+safeText(e.status)+'</option>').join("")+'</select></div>'+
 '<fieldset class="field"><legend>Volunteer permissions</legend><div class="stack">'+ownerVolunteerPermissions.map(key=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" checked><span><b>'+key+'</b></span></label>').join("")+'</div></fieldset>'+
 '<div class="field"><label>Volunteer assignment starts (optional)</label><input class="input" type="datetime-local" name="startsAt"></div>'+
 '<div class="field"><label>Volunteer assignment expires</label><input class="input" type="datetime-local" name="expiresAt" value="'+invitationDefaultExpiryLocal+'" required><p class="tiny">Default is 30 days. Invitation links still expire after 7 days.</p></div>'+
 '<button class="btn btn-primary" type="submit">Send invitation</button></form>'+
 (invitationRows.length?table(["Email","Role","Scope","Status","Created","Expires","Action"],invitationRows):'<p class="muted">No Admin or Volunteer invitations have been created.</p>')+
 '<p class="tiny">Organizer invitations are not enabled in the current production role schema; this form only grants the verified Admin and event-scoped Volunteer roles.</p></section>'+

 '<section class="glass panel"><div class="panel-head"><h3>Provider readiness</h3><span class="badge">Live · read-only</span></div>'+(state.superAdminProvidersLoading?'<p class="muted">Checking provider health in the background. Core controls remain available.</p>':state.superAdminProvidersError?'<div class="notice error">'+safeText(state.superAdminProvidersError)+'</div>':providers.length?table(["Provider","Status","Details"],providers.map(p=>[safeText(p.label),safeText(p.status),safeText(p.detail)+(p.latencyMs==null?"":" · "+formatNumber(p.latencyMs,1)+" ms")])):'<p class="muted">Provider inventory is not available.</p>')+'<p class="tiny">This view reports configured bindings and safe connectivity checks only. It never displays credentials or changes provider settings.</p></section>'+
 '<div class="split"><section class="glass panel"><div class="panel-head"><h3>Identity & access</h3><span class="badge">Owner only</span></div>'+ (users.length?table(["Name","Email","Status","Roles","Account action"],userRows):'<p class="muted">No accounts found.</p>')+'</section><aside class="stack"><article class="glass panel"><h3>Latest backup</h3>'+(backup?'<p><b>'+safeText(backup.status)+'</b></p><p class="muted">'+safeText(backup.id||"")+' · '+safeText(backup.size_bytes||"")+' bytes</p><p class="muted">'+displayDateTime(backup.completed_at||backup.created_at)+'</p>':'<p class="muted">No backup record is available.</p>')+'</article><article class="glass panel"><h3>Global settings</h3>'+['registration_paused','emergency_lockdown'].map(key=>{const item=(state.superAdminSettings||[]).find(x=>x.setting_key===key),value=item?.value;return '<form data-form="super-admin-setting" class="field"><input type="hidden" name="key" value="'+key+'"><label>'+(key==="emergency_lockdown"?"Emergency write lockdown":"Pause new registrations")+'</label>'+(key==="public_banner"?'<input class="input" name="value" maxlength="240" value="'+safeText(typeof value==="string"?value:"")+'">':'<select class="select" name="value"><option value="false" '+(value===true?"":"selected")+'>Off</option><option value="true" '+(value===true?"selected":"")+'>On</option></select>')+'<p class="tiny">'+(key==="emergency_lockdown"?"Blocks non-owner write operations during an incident while preserving sign-in, Owner recovery controls and isolated restore tests.":"Temporarily prevents new event registrations.")+'</p><button class="btn btn-ghost btn-small" type="submit">Save</button></form>';}).join("")+'</article></aside></div>'+
 '<div class="split"><section class="glass panel"><h3>Security incidents</h3><form data-form="super-admin-incident" class="stack"><div class="field"><label>Incident title</label><input class="input" name="title" minlength="4" maxlength="160" required></div><div class="field"><label>Severity</label><select class="select" name="severity"><option>low</option><option selected>medium</option><option>high</option><option>critical</option></select></div><div class="field"><label>Summary</label><textarea class="textarea" name="summary" maxlength="4000"></textarea></div><button class="btn btn-primary" type="submit">Open incident</button></form>'+(incidentRows.length?table(["Incident","Severity","Status","Updated"],incidentRows):'<p class="muted">No incidents recorded.</p>')+'</section><section class="glass panel"><h3>Operations alerts</h3>'+(alertRows.length?table(["Alert","Severity","Status","Created"],alertRows):'<p class="muted">No operations alerts recorded.</p>')+'<h3 style="margin-top:22px">Recent automation runs</h3>'+((ops.runs||[]).length?table(["Automation","Status","Started"],ops.runs.slice(0,8).map(x=>[safeText(x.automation_key),safeText(x.status),displayDateTime(x.started_at)])):'<p class="muted">No automation runs recorded.</p>')+'</section></div>'+
 '<section class="glass panel"><h3>Security event timeline</h3>'+(eventRows.length?table(["Event","Severity","Actor","Subject","Date"],eventRows):'<p class="muted">No security events recorded.</p>')+'</section>'+
 '<section class="glass panel"><h3>Access review</h3><form data-form="super-admin-access-review" class="field-row"><div class="field"><label>Account</label><select class="select" name="subjectAccountId" required><option value="">Select account</option>'+users.map(x=>'<option value="'+safeText(x.id)+'">'+safeText(x.email)+'</option>').join("")+'</select></div><div class="field"><label>Review period</label><input class="input" name="period" type="month" required></div><div class="field"><label>Decision</label><select class="select" name="decision"><option value="retain">Retain</option><option value="modify">Modify</option><option value="revoke">Revoke access</option><option value="pending">Pending</option></select></div><div class="field"><label>Notes</label><input class="input" name="notes" maxlength="2000"></div><button class="btn btn-primary" type="submit">Save review</button></form>'+(state.superAdminReviews?.length?table(["Period","Account","Decision","Reviewer","Reviewed"],state.superAdminReviews.slice(0,10).map(x=>[safeText(x.review_period),safeText(x.subject_email),safeText(x.decision),safeText(x.reviewer_email),displayDateTime(x.reviewed_at)])):'<p class="muted">No access reviews recorded.</p>')+'</section>';
}

function renderWorkspace(path,role){
 if(!state.account)return authGate();
 if(role==="guest"&&!state.account)return authGate();
 if(role==="volunteer"&&!hasWebRole("volunteer")&&!hasWebRole("admin"))return noPermission();
  if(role==="admin"&&!hasWebRole("admin"))return noPermission();
  if(path==="/admin/control-centre"&&!hasWebRole("super_admin"))return noPermission();
 loadWorkspaceData(path);
 const key=role==="guest"?(path.startsWith("/me/support")?"guestSupport:":"guest:")+path:role==="volunteer"?"volunteer":path==="/admin/scan"?"adminScan":path==="/admin/control-centre"?"superAdmin":path.startsWith("/admin/support")?"adminSupport":path==="/admin/feedback"?"adminFeedback":path==="/admin"?"adminSummary":path.startsWith("/admin/events")?"adminEvents":path==="/admin/registrations"?"adminRegistrations":path==="/admin/tickets"?"adminTickets":path==="/admin/team"?"adminRoles":path==="/admin/shifts"?"adminShifts":path==="/admin/analytics"?"adminAnalytics":path==="/admin/communications"?"announcements":path==="/admin/media"?"adminMedia":path==="/admin/pass-templates"?"adminPassTemplates":path==="/admin/email-templates"?"emailTemplates":path==="/admin/attendance"?"adminAttendance":path==="/admin/audit"?"adminAudit":"";
 const loading=key&&!state.workspaceLoaded[key]&&!state.workspaceErrors[key];
 const failed=!!(key&&state.workspaceErrors[key]);
 const content=loading?loadingPanel():failed&&!path.startsWith("/me/support")?workspaceErrorPanel(key):(path==="/admin/control-centre"?renderSuperAdminControlCentre():role==="guest"?workspaceParticipant(path):role==="volunteer"?workspaceVolunteer(path):workspaceAdmin(path));
 return workspaceLayout(role,path,content);
}

function renderGuestSupport(path){
 const en=state.lang!=="ru";
 if(path==="/me/support"){
  const supportKey="guestSupport:/me/support";
  const supportLoading=!!state.workspaceLoading?.[supportKey];
  const supportError=state.workspaceErrors?.[supportKey];
  const threads=state.supportThreads||[];
  const rows=threads.map(x=>[safeText(x.reference_code),safeText(x.subject),safeText(x.priority),liveStatus(x.status),displayDateTime(x.updated_at),'<a class="text-link" href="/me/support/'+safeText(x.id)+'" data-route="/me/support/'+safeText(x.id)+'">'+(en?"Open":"Открыть")+' →</a>']);
  const form='<form class="glass panel" data-form="support-create"><h3>'+(en?"Create a support request":"Создать обращение")+'</h3><div class="field"><label>'+(en?"Subject":"Тема")+'</label><input class="input" name="subject" required minlength="5" maxlength="160"></div><div class="field-row"><div class="field"><label>'+(en?"Category":"Категория")+'</label><select class="select" name="category">'+
   (en?'<option value="other">General</option><option value="account">Account</option><option value="registration">Registration</option><option value="ticket">Tickets</option><option value="attendance">Attendance</option><option value="event">Event</option><option value="privacy">Privacy</option><option value="technical">Technical issue</option>':'<option value="other">Общий вопрос</option><option value="account">Аккаунт</option><option value="registration">Регистрация</option><option value="ticket">Билеты</option><option value="attendance">Посещение</option><option value="event">Событие</option><option value="privacy">Конфиденциальность</option><option value="technical">Техническая проблема</option>')+'</select></div><div class="field"><label>'+(en?"Priority":"Приоритет")+'</label><select class="select" name="priority"><option value="normal">'+(en?"Normal":"Обычный")+'</option><option value="important">'+(en?"Important":"Важный")+'</option><option value="urgent">'+(en?"Urgent":"Срочный")+'</option></select></div></div><div class="field"><label>'+(en?"Message":"Сообщение")+'</label><textarea class="textarea" name="message" minlength="10" maxlength="5000" rows="5" required></textarea></div><p class="tiny">'+(en?"Response targets: Normal 24h · Important 8h · Urgent 1h.":"Целевые сроки ответа: обычный — 24 ч · важный — 8 ч · срочный — 1 ч.")+turnstileWidget()+'<p class="tiny">'+(en?"PDF, JPEG, PNG, WebP or UTF-8 text up to 10 MB. Attachments are private but are not virus-scanned.":"PDF, JPEG, PNG, WebP или текст UTF-8 до 10 МБ. Вложения приватные, но не проверяются антивирусом.")+'</p><button class="btn btn-primary" type="submit">'+(en?"Submit request":"Отправить")+'</button></form>';
  return pageHead(en?"SUPPORT":"ПОДДЕРЖКА",en?"My support requests":"Мои обращения",en?"Track requests and continue a private conversation with support.":"Отслеживайте обращения и продолжайте личный диалог со службой поддержки.")+'<div class="split"><section class="glass panel"><h3>'+(en?"Request history":"История обращений")+'</h3>'+(supportLoading?'<div class="empty glass panel"><div class="empty-icon">◷</div><b>'+(en?"Loading support requests…":"Загрузка обращений…")+'</b></div>':supportError?'<div class="notice error"><b>'+(en?"Support requests could not be loaded.":"Не удалось загрузить обращения.")+'</b><p class="tiny">'+safeText(supportError)+'</p><button class="btn btn-ghost btn-small" type="button" data-action="retry-support">'+(en?"Retry":"Повторить")+'</button></div>':(rows.length?table([en?"Reference":"Номер",en?"Subject":"Тема",en?"Priority":"Приоритет",en?"Status":"Статус",en?"Updated":"Обновлено",""],rows):emptyPanel(en?"No support requests yet.":"Обращений пока нет.")))+'<p class="tiny">'+(en?"Only you and authorized administrators can see these conversations.":"Переписку видите только вы и уполномоченные администраторы.")+'</p></section><div>'+form+'</div></div>';
 }
 const supportDetailKey="guestSupport:"+path,supportDetailError=state.workspaceErrors?.[supportDetailKey];
 const parts=path.split("/").filter(Boolean),thread=state.supportThread;
 if(supportDetailError)return pageHead(en?"SUPPORT":"ПОДДЕРЖКА",en?"Support request":"Обращение",en?"The conversation could not be loaded.":"Не удалось загрузить переписку.")+workspaceErrorPanel(supportDetailKey);
 if(state.workspaceLoading?.[supportDetailKey])return pageHead(en?"SUPPORT":"ПОДДЕРЖКА",en?"Support request":"Обращение",en?"Loading your private conversation…":"Загрузка переписки…")+loadingPanel();
 if(parts.length!==3||!thread)return emptyPanel(en?"Support request not found. Return to My Support and refresh.":"Обращение не найдено. Вернитесь в поддержку.");
 const messages=(state.supportMessages||[]).map(m=>'<article class="glass panel"><div class="panel-head"><b>'+safeText(m.sender_name||(m.sender_kind==="admin"?(en?"KSMU Hostel 5 Support":"Поддержка КГМУ"):(en?"You":"Вы")))+'</b><span class="tiny">'+displayDateTime(m.created_at)+'</span></div><p style="white-space:pre-wrap">'+safeText(m.body)+'</p></article>').join("");
 const attachments=(state.supportAttachments||[]).map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(x.file_name)+'</b><span class="tiny">'+Math.max(1,Math.ceil(Number(x.size_bytes||0)/1024))+' KB · '+safeText(x.mime_type)+'</span><span class="badge warning">NOT VIRUS-SCANNED</span><span class="tiny">'+(en?"Open only if you trust the sender.":"Открывайте, только если доверяете отправителю.")+'</span></div><button class="btn btn-ghost btn-small" type="button" data-action="support-attachment-download" data-audience="guest" data-thread-id="'+safeText(thread.id)+'" data-attachment-id="'+safeText(x.id)+'" data-file-name="'+safeText(x.file_name)+'">'+(en?"Download":"Скачать")+'</button></div>').join("");
 const attachmentPanel='<section class="glass panel"><h3>'+(en?"Attachments":"Вложения")+'</h3>'+(attachments||'<p class="muted">'+(en?"No attachments yet.":"Вложений пока нет.")+'</p>')+(thread.status==="closed"?"":'<form class="stack" style="margin-top:14px" data-form="support-attachment" data-thread-id="'+safeText(thread.id)+'"><div class="field"><label>'+(en?"Add a file":"Добавить файл")+'</label><input class="input" type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain" required></div><p class="tiny">'+(en?"PDF, JPEG, PNG, WebP or UTF-8 text · up to 10 MB. Files are private, but are not antivirus-scanned. Do not upload passwords or payment-card data.":"PDF, JPEG, PNG, WebP или текст UTF-8 · до 10 МБ. Файлы приватные, но не проверяются антивирусом. Не загружайте пароли или данные банковских карт.")+'</p><button class="btn btn-secondary" type="submit">'+(en?"Upload attachment":"Загрузить файл")+'</button></form>')+'</section>';
 const reply=thread.status==="closed"?"":'<form class="glass panel" data-form="support-reply" data-thread-id="'+safeText(thread.id)+'"><div class="field"><label>'+(en?"Your reply":"Ваш ответ")+'</label><textarea class="textarea" name="message" rows="4" maxlength="5000" required></textarea></div><button class="btn btn-primary" type="submit">'+(en?"Send reply":"Отправить ответ")+'</button></form>';
 const rating=["resolved","closed"].includes(thread.status)&&thread.guest_rating==null?'<form class="glass panel" data-form="support-rating" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Rate this support request":"Оцените поддержку")+'</h3><div class="field"><label>'+(en?"Rating (1–5)":"Оценка (1–5)")+'</label><select class="select" name="rating" required><option value="">—</option><option value="5">5 — '+(en?"Excellent":"Отлично")+'</option><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1 — '+(en?"Poor":"Плохо")+'</option></select></div><div class="field"><label>'+(en?"Optional comment":"Комментарий (необязательно)")+'</label><textarea class="textarea" name="feedback" maxlength="1000"></textarea></div><button class="btn btn-primary" type="submit">'+(en?"Submit rating":"Отправить оценку")+'</button></form>':"";
 return pageHead(safeText(thread.reference_code),safeText(thread.subject),en?"Your private support conversation.":"Ваша личная переписка со службой поддержки.",'<a class="btn btn-ghost btn-small" href="/me/support" data-route="/me/support">← '+(en?"All requests":"Все обращения")+'</a>')+'<div class="split"><section class="stack"><div class="glass panel"><div class="toolbar">'+liveStatus(thread.status)+' <span class="badge">'+safeText(thread.priority)+'</span></div><p class="muted">'+(en?"Category":"Категория")+': '+safeText(thread.category)+'</p><p class="tiny">'+(en?"Response target":"Срок ответа")+': '+displayDateTime(thread.sla_due_at)+'</p></div>'+(messages||emptyPanel(en?"No replies yet.":"Ответов пока нет."))+attachmentPanel+reply+rating+'</section><aside class="glass panel"><h3>'+(en?"Request details":"Данные обращения")+'</h3><p><b>'+safeText(thread.reference_code)+'</b></p><p class="tiny">'+(en?"Only you and authorized administrators can access this conversation.":"Доступ к переписке есть только у вас и уполномоченных администраторов.")+'</p></aside></div>';
}

function passCategoryClass(category){const allowed=["social","sports","cultural","workshops","academic","other"],key=String(category||"").toLowerCase();return "pass-cat-"+(allowed.includes(key)?key:"other");}

function passLocalDateKey(date){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");}

function passEventTimestamp(pass,defaultTime){
 const date=String(pass?.event_date||"").slice(0,10),time=String(pass?.event_time||defaultTime).slice(0,5),zone=String(pass?.timezone||"Europe/Moscow");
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

function passStoredTimestamp(value,timezone){
 const raw=String(value||"").trim();
 if(!raw)return NaN;
 if(/[zZ]$|[+-]\d{2}:?\d{2}$/.test(raw))return Date.parse(raw);
 const local=raw.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/);
 if(local)return passEventTimestamp({event_date:local[1],event_time:local[2],timezone:timezone||"Europe/Moscow"},local[2]);
 return Date.parse(raw);
}

function passEventStartTimestamp(pass){
 const session=passStoredTimestamp(pass?.sessionStartAt,pass?.timezone);
 return Number.isFinite(session)?session:passEventTimestamp(pass,String(pass?.event_time||"00:00"));
}

function passEventEndTimestamp(pass){
 const session=passStoredTimestamp(pass?.sessionEndAt,pass?.timezone);
 return Number.isFinite(session)?session:passEventTimestamp({...pass,event_time:"23:59"},"23:59");
}

function passTemplateData(pass){
 const t=pass.template||{},en=state.lang!=="ru";
 return {
  layout:["cover","classic","minimal"].includes(t.layout)?t.layout:"cover",
  accentColor:/^#[0-9a-f]{6}$/i.test(t.accentColor||"")?t.accentColor:"#6de3ec",
  backgroundUrl:absoluteEventMediaUrl(t.backgroundUrl||""),
  logoUrl:absoluteEventMediaUrl(t.logoUrl||""),
  showName:t.showName!==false,showPassCode:t.showPassCode!==false,showVenue:t.showVenue!==false,
  showInstructions:t.showInstructions!==false,showFooter:t.showFooter!==false,
  instructions_en:t.instructions_en||"Present this QR pass to the event check-in team.",
  instructions_ru:t.instructions_ru||"Покажите этот QR-пропуск организаторам на входе.",
  footer_en:t.footer_en||"This pass is personal. Do not share it.",
  footer_ru:t.footer_ru||"Пропуск личный. Не передавайте его другим."
 };
}

function passEventTitle(pass){return state.lang==="ru"?(pass.title_ru||pass.title_en||"Пропуск"):(pass.title_en||pass.title_ru||"Event pass");}

function passCountLabel(n,en){
 if(en)return n+" "+(n===1?"pass":"passes");
 const mod10=n%10,mod100=n%100,word=mod10===1&&mod100!==11?"пропуск":mod10>=2&&mod10<=4&&(mod100<12||mod100>14)?"пропуска":"пропусков";
 return n+" "+word;
}

function passValidity(pass){
 const en=state.lang!=="ru",date=String(pass?.event_date||"");
 const archived=pass.eventState==="archived"||pass.eventArchived;
 const cancelled=pass.eventState==="cancelled";
 const eventStartAt=passEventStartTimestamp(pass),eventEndAt=passEventEndTimestamp(pass),now=Date.now();
 const hasStart=Number.isFinite(eventStartAt),hasEnd=Number.isFinite(eventEndAt);
 const ended=hasEnd?eventEndAt<=now:(!!date&&date<passLocalDateKey(new Date()));
 const started=hasStart?eventStartAt<=now:!!date&&date<=passLocalDateKey(new Date());
 const unavailable=pass.sessionUnavailable===true||(pass.validForEntry===false&&!archived&&!cancelled);
 const activeNow=started&&!ended&&!archived&&!cancelled&&!unavailable;
 const upcoming=!started&&!ended&&!archived&&!cancelled&&!unavailable;
 let key="valid",label=en?"Valid for entry":"Действителен для входа",note="";
 if(archived){key="archived";label=en?"Event archived":"Событие в архиве";note=en?"This event is archived. Entry is closed.":"Событие в архиве. Вход закрыт.";}
 else if(cancelled){key="cancelled";label=en?"Event cancelled":"Событие отменено";note=en?"This event was cancelled. Entry is closed.":"Событие отменено. Вход закрыт.";}
 else if(unavailable){key="unavailable";label=en?"Pass unavailable":"Пропуск недоступен";note=en?"This pass is not currently enabled for entry.":"Этот пропуск сейчас не разрешён для входа.";}
 else if(ended){key="ended";label=en?"Expired":"Срок действия истёк";note=en?"The event end time has passed. Entry is closed.":"Время мероприятия завершилось. Вход закрыт.";}
 else if(upcoming){label=en?"Upcoming":"Предстоящий";note=en?"Valid for the scheduled event.":"Действителен на запланированное мероприятие.";}
 return {key,label,note,valid:key==="valid"||key==="upcoming",ended,archived,cancelled,unavailable,activeNow,upcoming,eventStartAt,eventEndAt};
}

function passQrSource(pass){if(!String(pass.qrToken||"").trim()||!window.createHostel5QR)return "";try{return window.createHostel5QR(pass.qrToken);}catch{return "";}}

function passBackgroundStyle(pass,template){
 const cover=absoluteEventMediaUrl(pass.coverUrl||""),bg=template.backgroundUrl||cover,accent=template.accentColor||"#6de3ec";
 if(bg)return "--pass-accent:"+accent+";background-image:linear-gradient(180deg,rgba(5,12,24,.62),rgba(5,12,24,.88)),url("+String(bg).replace(/[)\s"']/g,"")+");background-size:cover;background-position:center";
 return "--pass-accent:"+accent;
}

function renderPassQrOverlay(pass,validity,en){
 const qr=passQrSource(pass),title=passEventTitle(pass);
 return '<div class="pass-qr-overlay" role="dialog" aria-modal="true" aria-label="'+safeText(en?"Entry QR pass":"QR-пропуск для входа")+'"><div class="pass-qr-sheet"><div class="pass-qr-sheet-head"><div><span class="badge success">'+safeText(validity.label)+'</span><h2>'+safeText(title)+'</h2></div><button class="btn btn-ghost pass-qr-close" type="button" data-action="close-qr" autofocus aria-label="'+safeText(en?"Close QR view":"Закрыть QR-код")+'">✕ '+safeText(en?"Close":"Закрыть")+'</button></div>'+(qr?'<div class="qr-placeholder pass-qr-big"><img alt="'+safeText(en?"Secure event entry QR code":"Защищённый QR-код для входа на мероприятие")+'" src="'+qr+'"></div>':'<div class="notice warning">'+safeText(en?"QR rendering is unavailable in this browser session.":"QR-код недоступен в этой сессии браузера.")+'</div>')+'<p class="pass-qr-hint">'+safeText(en?"Show this code at the entrance.":"Покажите этот код на входе.")+'</p><div class="pass-code-big">'+safeText(pass.passCode||"")+'</div><p class="tiny pass-qr-meta">'+safeText(title)+' · '+displayDate(pass.event_date)+' '+safeText(pass.event_time||"")+(pass.venue?' · '+safeText(pass.venue):"")+'</p><button class="btn btn-primary pass-qr-done" type="button" data-action="close-qr">'+safeText(en?"Done":"Готово")+'</button></div></div>';
}

function passCardHtml(pass){
 const en=state.lang!=="ru",template=passTemplateData(pass),validity=passValidity(pass),title=passEventTitle(pass);
 const hasToken=!!String(pass.qrToken||"").trim(),qr=passQrSource(pass);
 const logo=template.logoUrl?'<img class="pass-logo" src="'+safeText(template.logoUrl)+'" alt="" loading="lazy">':"";
 let qrBlock="";
 if(validity.valid&&hasToken&&qr){
  qrBlock='<button type="button" class="pass-qr-button" data-action="show-qr" data-id="'+safeText(pass.id)+'" aria-label="'+safeText(en?"Show full-screen QR code":"Открыть QR-код на весь экран")+'"><span class="qr-placeholder pass-qr-box"><img alt="'+safeText(en?"Secure event entry QR code":"Защищённый QR-код для входа на мероприятие")+'" src="'+qr+'"></span><span class="pass-qr-caption">'+safeText(en?"Tap to enlarge":"Нажмите, чтобы увеличить")+'</span></button>';
 }else if(validity.valid){
  qrBlock='<div class="notice warning pass-qr-warning">'+safeText(!hasToken?(en?"This pass has no QR token. Refresh the page or contact the event team.":"У этого пропуска нет QR-токена. Обновите страницу или обратитесь к организаторам."):(en?"QR rendering is unavailable in this browser session. Refresh the page to retry.":"QR-код недоступен в этой сессии браузера. Обновите страницу и повторите попытку."))+'</div>';
 }else{
  qrBlock='<div class="pass-state-box" role="status"><span class="badge warning">'+safeText(validity.label)+'</span><p class="tiny">'+safeText(validity.note)+'</p></div>';
 }
 const checked=pass.checkedInAt?'<p class="pass-checkin"><span class="badge success">'+safeText(en?"Checked in at entry":"Вход подтверждён")+'</span> <span>'+safeText(displayDateTime(pass.checkedInAt))+'</span></p>':"";
 const instructions=state.lang==="ru"?template.instructions_ru:template.instructions_en,footer=state.lang==="ru"?template.footer_ru:template.footer_en;
 const actions=[];
 if(validity.valid&&hasToken)actions.push('<button class="btn btn-primary" type="button" data-action="show-qr" data-id="'+safeText(pass.id)+'">'+safeText(en?"Show QR":"Показать QR")+'</button>');
 if(pass.passCode)actions.push('<button class="btn btn-ghost" type="button" data-action="copy-pass-code" data-id="'+safeText(pass.id)+'">'+safeText(en?"Copy code":"Копировать код")+'</button>');
 if(validity.valid)actions.push('<button class="btn btn-ghost" type="button" data-action="add-pass-calendar" data-id="'+safeText(pass.id)+'">'+safeText(en?"Add to calendar":"В календарь")+'</button>');
 if(validity.valid)actions.push('<button class="btn btn-ghost" type="button" data-action="share-pass" data-id="'+safeText(pass.id)+'">'+safeText(en?"Share":"Поделиться")+'</button>');
 if(validity.valid)actions.push('<button class="btn btn-ghost" type="button" data-action="download-pass" data-id="'+safeText(pass.id)+'">'+safeText(en?"Download":"Скачать")+'</button>');
 const info='<div class="pass-info">'+logo+'<div class="pass-badges"><span class="badge '+(validity.valid?"success":"warning")+'">'+safeText(validity.label)+'</span><span class="badge">'+safeText(en?"Approved":"Подтверждено")+'</span></div>'+(template.showName?'<h2>'+safeText(title)+'</h2>':"")+'<p class="pass-date">'+displayDate(pass.event_date)+' · '+safeText(pass.event_time||"")+(template.showVenue&&pass.venue?' · '+safeText(pass.venue):"")+'</p>'+(template.showPassCode&&pass.passCode?'<div class="pass-code-row"><span>'+safeText(en?"H5 pass code":"Код пропуска H5")+'</span><strong class="pass-code">'+safeText(pass.passCode)+'</strong></div>':"")+checked+'</div>';
 const note=(template.showInstructions&&instructions?'<p class="pass-instructions tiny">'+safeText(instructions)+'</p>':"")+(template.showFooter&&footer?'<p class="pass-footer tiny">'+safeText(footer)+'</p>':"");
 const cls="pass-preview pass-layout-"+template.layout+" "+passCategoryClass(pass.category)+(validity.valid?"":" pass-inactive");
 return '<article class="glass panel '+cls+'" style="'+passBackgroundStyle(pass,template)+'">'+info+'<div class="pass-qr">'+qrBlock+'</div>'+(actions.length?'<div class="pass-actions">'+actions.join("")+'</div>':"")+'<div class="pass-notes">'+note+'</div></article>';
}

function workspaceParticipant(path){
 if(path.startsWith("/me/support"))return renderGuestSupport(path);
 const regs=state.registrations||[];
 const countStatus=s=>regs.filter(r=>r.status===s).length;
 if(path==="/me"){
  const recent=regs.slice(0,5);
  const today=new Date().toISOString().slice(0,10);
  const next=regs.filter(r=>r.status==="approved"&&r.event_date&&r.event_date>=today).sort((a,b)=>String(a.event_date+(a.event_time||"")).localeCompare(String(b.event_date+(b.event_time||""))))[0];
  const reminder=next?'<div class="notice success" role="status"><b>Upcoming event reminder</b><br>'+safeText(registrationEventName(next))+' · '+displayDate(next.event_date)+' '+safeText(next.event_time||"")+' · '+safeText(next.venue||"")+' <a class="text-link" href="/me/pass/'+safeText(next.id)+'" data-route="/me/pass/'+safeText(next.id)+'">Open my pass →</a></div>':"";
  const rows=recent.map(r=>[safeText(registrationEventName(r)),displayDate(r.event_date),liveStatus(r.status),r.status==="approved"?'<a class="text-link" href="/me/pass/'+safeText(r.id)+'" data-route="/me/pass/'+safeText(r.id)+'">View pass</a>':"—"]);
  return reminder+'<div class="stats">'+statCard(t("registrations"),String(regs.length),"Saved to your account","▤")+statCard(t("pending"),String(countStatus("pending")),"Awaiting event team review","◷")+statCard(t("approved"),String(countStatus("approved")),"Passes available after approval","▦")+statCard(t("waitlisted"),String(countStatus("waitlisted")),"When event capacity is reached","⌁")+'</div><div class="glass panel"><div class="panel-head"><h3>'+t("upcomingRegistrations")+'</h3><a class="text-link" href="/me/registrations" data-route="/me/registrations">View all →</a></div>'+(rows.length?table([t("event"),t("tableDate"),t("status"),t("action")],rows):emptyPanel("You have no event registrations yet."))+'</div><div class="glass panel"><div class="panel-head"><h3>Account security</h3><a class="text-link" href="/me/sessions" data-route="/me/sessions">Active sessions →</a></div><p class="tiny">Review devices signed in to your account and sign out other devices.</p></div>';
 }
 if(path==="/me/registrations"){
  const rows=regs.map(r=>[safeText(registrationEventName(r)),displayDate(r.event_date),safeText(registrationName(r)),liveStatus(r.status),(["pending","waitlisted","approved"].includes(r.status)?'<button class="action-link" data-action="cancel-registration" data-id="'+safeText(r.id)+'">Cancel</button>':"—")+(r.status==="approved"?' <a class="text-link" href="/me/pass/'+safeText(r.id)+'" data-route="/me/pass/'+safeText(r.id)+'">Pass</a>':"")]);
  const mobileCards=regs.map(r=>'<article class="registration-card glass"><div class="registration-card-head"><b>'+safeText(registrationEventName(r))+'</b>'+liveStatus(r.status)+'</div><dl><div><dt>'+t("tableDate")+'</dt><dd>'+safeText(displayDate(r.event_date))+'</dd></div><div><dt>'+t("tableName")+'</dt><dd>'+safeText(registrationName(r))+'</dd></div></dl><details class="registration-card-details"><summary>'+(state.lang==="ru"?"Подробности регистрации":"Registration details")+'</summary><dl><div><dt>'+(state.lang==="ru"?"Номер":"Reference")+'</dt><dd>'+safeText(String(r.id||"").slice(0,12))+'</dd></div><div><dt>'+(state.lang==="ru"?"Отправлено":"Submitted")+'</dt><dd>'+safeText(r.created_at?displayDateTime(r.created_at):"—")+'</dd></div><div><dt>'+(state.lang==="ru"?"Статус":"Status")+'</dt><dd>'+safeText(statusLabel(r.status))+'</dd></div></dl></details><div class="toolbar">'+(["pending","waitlisted","approved"].includes(r.status)?'<button class="btn btn-ghost btn-small" data-action="cancel-registration" data-id="'+safeText(r.id)+'">'+(state.lang==="ru"?"Отменить":"Cancel")+'</button>':"")+(r.status==="approved"?'<a class="btn btn-primary btn-small" href="/me/pass/'+safeText(r.id)+'" data-route="/me/pass/'+safeText(r.id)+'">'+(state.lang==="ru"?"Пропуск":"View pass")+'</a>':"")+'</div></article>').join("");
  return pageHead(t("registrations").toUpperCase(),t("registrations"),"Real registration records associated with your account.")+'<div class="glass panel registrations-desktop">'+(rows.length?table([t("event"),t("tableDate"),t("tableName"),t("status"),t("action")],rows):emptyPanel("No registrations yet. Discover an event to get started."))+'</div><div class="registrations-mobile">'+(mobileCards||emptyPanel(state.lang==="ru"?"Регистраций пока нет. Выберите мероприятие, чтобы начать.":"No registrations yet. Discover an event to get started."))+'</div>';
 }
 if(path==="/me/pass"||path.startsWith("/me/pass/")){
  const en=state.lang!=="ru",passes=state.passes||[],regs=state.registrations||[];
  const directId=path.startsWith("/me/pass/")?decodeURIComponent(path.split("/")[3]||""):"";
  const today=passLocalDateKey(new Date());
  const passError=state.passesError?'<div class="notice error" role="alert"><b>'+safeText(en?"Passes could not be loaded.":"Не удалось загрузить пропуска.")+'</b> '+safeText(state.passesError)+' <button class="btn btn-ghost btn-small" type="button" data-action="retry-passes">'+safeText(en?"Try again":"Повторить")+'</button></div>':"";
  const refreshBtn='<button class="btn btn-ghost btn-small" type="button" data-action="refresh-passes">↻ '+safeText(en?"Refresh":"Обновить")+'</button>';
  const regLink='<a class="text-link" href="/me/registrations" data-route="/me/registrations">'+safeText(en?"My registrations":"Мои регистрации")+' →</a>';
  const desc=state.lang==="ru"?"Только подтверждённые регистрации дают действующий QR-пропуск с серверной проверкой.":"Only approved registrations have a valid, server-verified QR pass.";
  if(directId){
   const pass=passes.find(item=>String(item.id)===String(directId));
   const back='<div class="toolbar pass-toolbar"><a class="text-link" href="/me/pass" data-route="/me/pass">← '+safeText(en?"All passes":"Все пропуска")+'</a>'+refreshBtn+'</div>';
   if(!pass)return pageHead(t("myPass").toUpperCase(),t("myPass"),desc,refreshBtn)+back+(passError||('<div class="empty glass panel"><div class="empty-icon">▦</div><b>'+safeText(en?"Pass not found.":"Пропуск не найден.")+'</b><p class="tiny">'+safeText(en?"It may belong to another account or no longer be available.":"Возможно, он относится к другому аккаунту или больше недоступен.")+'</p>'+regLink+'</div>'));
   const validity=passValidity(pass),overlay=state.passQrId===pass.id?renderPassQrOverlay(pass,validity,en):"";
   return pageHead(t("myPass").toUpperCase(),t("myPass"),desc,refreshBtn)+back+passCardHtml(pass)+overlay;
  }
  const active=passes.filter(pass=>passValidity(pass).activeNow).sort((a,b)=>String(a.event_date+(a.event_time||"")).localeCompare(String(b.event_date+(b.event_time||""))));
  const upcoming=passes.filter(pass=>passValidity(pass).upcoming).sort((a,b)=>String(a.event_date+(a.event_time||"")).localeCompare(String(b.event_date+(b.event_time||""))));
  const past=passes.filter(pass=>{const v=passValidity(pass);return (v.ended||v.archived)&&!v.cancelled;}).sort((a,b)=>String(b.event_date+(b.event_time||"")).localeCompare(String(a.event_date+(a.event_time||""))));
  const cancelled=passes.filter(pass=>passValidity(pass).cancelled).sort((a,b)=>String(b.event_date+(b.event_time||"")).localeCompare(String(a.event_date+(a.event_time||""))));
  const unavailable=passes.filter(pass=>passValidity(pass).unavailable).sort((a,b)=>String(b.event_date+(b.event_time||"")).localeCompare(String(a.event_date+(a.event_time||""))));
  const pendingCount=regs.filter(r=>["pending","waitlisted"].includes(r.status)).length;
  let body="";
  if(!passes.length){
   if(passError)body=passError;
   else if(pendingCount)body='<div class="empty glass panel"><div class="empty-icon">◷</div><b>'+safeText(en?"Your registration is awaiting review.":"Ваша регистрация ожидает проверки.")+'</b><p class="tiny">'+safeText(en?"A pass appears here after the event team approves it.":"Пропуск появится здесь после подтверждения организаторами.")+'</p>'+regLink+'</div>';
   else if(!regs.length)body='<div class="empty glass panel"><div class="empty-icon">▦</div><b>'+safeText(en?"No passes yet.":"Пропусков пока нет.")+'</b><p class="tiny">'+safeText(en?"Register for an event to get your QR pass.":"Зарегистрируйтесь на мероприятие, чтобы получить QR-пропуск.")+'</p><a class="text-link" href="/events" data-route="/events">'+safeText(en?"Explore events":"Смотреть мероприятия")+' →</a> '+regLink+'</div>';
   else body='<div class="empty glass panel"><div class="empty-icon">▦</div><b>'+safeText(en?"No approved passes yet.":"Подтверждённых пропусков пока нет.")+'</b><p class="tiny">'+safeText(en?"Only approved registrations have a pass.":"Пропуск есть только у подтверждённых регистраций.")+'</p>'+regLink+'</div>';
  }else{
   const parts=[passError];
   if(active.length)parts.push('<div class="pass-section-head"><h3>'+safeText(en?"Active passes":"Действующие пропуска")+'</h3><span class="badge">'+active.length+'</span></div><div class="stack pass-list">'+active.map(passCardHtml).join("")+'</div>');
   if(upcoming.length)parts.push('<div class="pass-section-head"><h3>'+safeText(en?"Upcoming passes":"Предстоящие пропуска")+'</h3><span class="badge">'+upcoming.length+'</span></div><div class="stack pass-list">'+upcoming.map(passCardHtml).join("")+'</div>');
   if(!active.length&&!upcoming.length&&past.length&&!cancelled.length)parts.push('<div class="notice">'+safeText(en?"All your passes have expired or ended.":"Все ваши пропуска истекли или мероприятия завершились.")+' '+regLink+'</div>');
   if(past.length)parts.push('<details class="glass panel pass-past"><summary>'+safeText(en?"Expired / past passes":"Истёкшие / прошедшие пропуска")+' · '+past.length+'</summary><div class="stack">'+past.map(passCardHtml).join("")+'</div></details>');
   if(cancelled.length)parts.push('<details class="glass panel pass-cancelled"><summary>'+safeText(en?"Cancelled passes":"Отменённые пропуска")+' · '+cancelled.length+'</summary><div class="stack">'+cancelled.map(passCardHtml).join("")+'</div></details>');
   if(unavailable.length)parts.push('<details class="glass panel pass-unavailable"><summary>'+safeText(en?"Unavailable passes":"Недоступные пропуска")+' · '+unavailable.length+'</summary><div class="stack">'+unavailable.map(passCardHtml).join("")+'</div></details>');
   body=parts.join("");
  }
  const activePass=state.passQrId?passes.find(item=>String(item.id)===String(state.passQrId)):null;
  const overlay=activePass&&passValidity(activePass).valid?renderPassQrOverlay(activePass,passValidity(activePass),en):"";
  const upcomingCount=upcoming.length;
  const countBadge='<div class="pass-counts" role="group" aria-label="'+safeText(en?"Pass counts":"Количество пропусков")+'"><span class="badge pass-count">'+safeText(en?"Active: ":"Действующие: ")+active.length+'</span><span class="badge pass-count">'+safeText(en?"Upcoming: ":"Предстоящие: ")+upcoming.length+'</span><span class="badge pass-count">'+safeText(en?"Expired: ":"Истёкшие: ")+past.length+'</span><span class="badge pass-count">'+safeText(en?"Cancelled: ":"Отменённые: ")+cancelled.length+'</span></div>';
  return pageHead(t("myPass").toUpperCase(),t("myPass"),desc,countBadge+refreshBtn)+'<div class="toolbar pass-toolbar">'+regLink+'</div>'+body+overlay;
 }
 if(path==="/me/profile"){
  const account=state.account||{};
  return pageHead(t("profile").toUpperCase(),t("profile"),"Update the name and phone number attached to your account.")+'<form class="glass panel" data-form="profile" style="max-width:760px"><div class="field"><label>'+t("fullName")+'</label><input class="input" name="fullName" required minlength="2" maxlength="100" value="'+safeText(account.fullName||"")+'"></div><div class="field"><label>'+t("email")+'</label><input class="input" type="email" value="'+safeText(account.email||"")+'" readonly></div><div class="field"><label>'+t("phone")+' (+country code)</label><input class="input" name="phone" type="tel" value="'+safeText(account.phone||"")+'" placeholder="+7 900 000 00 00"></div><button class="btn btn-primary" type="submit">'+t("save")+'</button></form>';
 }
 if(path==="/me/certificates"){
  const certs=state.certificates||[];
  const rows=certs.map(c=>[safeText(c.event_name||("Event #"+c.event_id)),displayDate(c.event_date),displayDateTime(c.issued_at),c.revoked_at?'<span class="badge warning">Revoked</span>':'<span class="badge success">Valid</span>','<a class="text-link" href="/verify/'+encodeURIComponent(c.verification_code)+'" data-route="/verify/'+encodeURIComponent(c.verification_code)+'">Verify</a> '+(!c.revoked_at?'<button class="action-link" data-action="print-certificate" data-id="'+safeText(c.id)+'">Print / Save PDF</button>':"")]);
  return pageHead("PARTICIPANT","My certificates","Official certificates issued for your approved EventHub registrations.")+'<div class="glass panel">'+(rows.length?table(["Event","Date","Issued","Status",""],rows):'<p class="muted">No certificates have been issued to this account yet.</p>')+'</div>';
 }
 if(path==="/me/notifications"){
  const rows=(state.inbox||[]).map(n=>'<article class="glass panel"><div class="panel-head"><div><span class="badge '+(n.read_at?"":"success")+'">'+safeText(n.read_at?"Read":"New")+'</span><h3 style="margin-top:9px">'+safeText(n.title)+'</h3></div><span class="tiny">'+displayDateTime(n.created_at)+'</span></div><p class="muted">'+safeText(n.body||"")+'</p>'+(String(n.target_url||"").startsWith("/")?'<a class="text-link" href="#'+safeText(n.target_url)+'" data-route="'+safeText(n.target_url)+'">'+(state.lang==="ru"?"Открыть":"Open")+' →</a> ':"")+(n.read_at?"":'<button class="action-link" data-action="mark-notification-read" data-id="'+safeText(n.id)+'">Mark as read</button>')+'</article>').join("");
  const pref=state.notificationPreferences||{email_enabled:1,inbox_enabled:1,reminders_enabled:1};
  const prefs='<form class="glass panel" data-form="notification-preferences"><h3>Notification preferences</h3>'+[["email_enabled","Email notifications"],["inbox_enabled","In-app inbox"],["reminders_enabled","Event reminders"]].map(([key,label])=>'<div class="field"><label><input type="checkbox" name="'+key+'" value="true" '+(Number(pref[key])===1?"checked":"")+'> '+label+'</label></div>').join("")+'<button class="btn btn-primary" type="submit">Save preferences</button></form>';
  return pageHead(t("notifications").toUpperCase(),t("notifications"),"Personal notifications and delivery preferences.")+'<div class="split"><div class="stack">'+(rows||emptyPanel("Your inbox is empty. Event updates will appear here."))+'</div>'+prefs+'</div>';
 }
 if(path==="/me/sessions"){
  const sessions=state.sessions||[];
  return pageHead("SECURITY","Active sessions","Manage devices and sessions connected to your account.")+'<div class="glass panel">'+(sessions.length?table(["Session","Last active","Expires",""],sessions.map(s=>[s.current?"Current session":"Other session",safeText(s.last_seen_at||s.created_at),safeText(s.expires_at),s.current?"Current":'<button class="btn btn-ghost btn-small" data-action="revoke-session" data-id="'+safeText(s.id)+'">Revoke</button>'])):'<p class="muted">No other active sessions.</p>')+'<button class="btn btn-danger btn-small" data-action="revoke-other-sessions">Sign out other devices</button></div>';
 }
 if(path==="/me/feedback"){
  const en=state.lang!=="ru",items=state.feedbackEvents||[];
  const cards=items.map(item=>{
   const title=safeText(item.event_name||("Event #"+item.event_id)),date=displayDate(item.event_date);
   if(item.feedback_id){
    const status=item.status==="published"?(en?"Published publicly":"Опубликован публично"):item.status==="pending"?(en?"Awaiting moderation":"Ожидает модерации"):item.status==="hidden"?(en?"Hidden by moderation":"Скрыт модератором"):item.status==="withdrawn"?(en?"Withdrawn":"Отозван"):(en?"Private":"Личный отзыв");
    if(state.feedbackEditId===item.feedback_id)return '<article class="glass panel"><h3>'+title+'</h3>'+eventFeedbackForm(item,en,true)+'</article>';
    return '<article class="glass panel"><div class="panel-head"><div><h3>'+title+'</h3><span class="tiny">'+date+'</span></div><span class="badge">'+status+'</span></div><p><strong>'+(en?"Your rating: ":"Ваша оценка: ")+safeText(item.rating)+'/5</strong></p>'+(item.comment?'<p class="muted">'+safeText(item.comment)+'</p>':"")+(item.suggestion?'<p class="tiny">'+(en?"Your private suggestion: ":"Ваше личное предложение: ")+safeText(item.suggestion)+'</p>':"")+'<p class="tiny">'+(item.visibility==="public"?(en?"You consented to public display.":"Вы разрешили публичную публикацию."): (en?"Visible only to you and authorized administrators.":"Видно только вам и уполномоченным администраторам."))+'</p><div class="toolbar"><button class="action-link" data-action="feedback-edit" data-id="'+safeText(item.feedback_id)+'">'+(en?"Edit":"Изменить")+'</button><button class="action-link" data-action="feedback-withdraw" data-id="'+safeText(item.feedback_id)+'">'+(en?"Withdraw review":"Отозвать отзыв")+'</button></div></article>';
   }
   return '<article class="glass panel"><div class="panel-head"><div><h3>'+title+'</h3><span class="tiny">'+date+' · '+safeText(item.venue||"")+'</span></div><span class="badge success">'+(en?"Verified attendance":"Посещение подтверждено")+'</span></div>'+eventFeedbackForm(item,en,false)+'</article>';
  });
  return pageHead(t("feedback").toUpperCase(),t("feedback"),en?"Rate events you attended, edit or withdraw your review, and help improve future activities.":"Оцените посещённые мероприятия, редактируйте или отзывайте отзыв и помогайте улучшать будущие события.")+'<div class="stack">'+(cards.length?cards.join(""):emptyPanel(en?"No completed event with a verified check-in is ready for feedback yet. Feedback opens after the event ends.":"Пока нет завершённых мероприятий с подтверждённым посещением. Отзывы открываются после окончания мероприятия."))+'</div>';
 }
 if(path==="/me/payments"){
  return pageHead(t("payments").toUpperCase(),t("payments"),"Online payments are not enabled for production accounts.")+'<div class="notice warning">Online payment processing is not currently enabled.</div>';
 }
 return pageHead(t("workspace"),t("workspace"),"Choose an option from the account menu.");
}

function scannerPage(events,emptyText){
 const scannable=(events||[]).filter(e=>e.status==="active"&&e.active!==0&&!e.archived_at);
 const selectedId=new URLSearchParams(window.eventHubRouteSearch?window.eventHubRouteSearch():(location.hash.split("?")[1]||location.search.slice(1))).get("eventId")||String(scannable[0]?.id||"");
 const selected=scannable.find(e=>String(e.id)===String(selectedId))||scannable[0];
 if(!scannable.length||!selected)return pageHead(t("scanner"),t("scanner"),"QR check-in for active events.")+emptyPanel(emptyText||"No active event is available for check-in.");
 const opts=scannable.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===String(selectedId)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
 const recent=(window.Hostel5Door?window.Hostel5Door.recentScans():state.recentScans)||[];state.recentScans=recent;
 const en=state.lang==="en",L=(e,r)=>en?e:r;
 return pageHead(t("scanner").toUpperCase(),t("scanner"),L("Scan the QR code, or enter the signed QR token or H5 pass code from an approved registration.","Отсканируйте QR-код или введите подписанный QR-токен либо код H5-пропуска одобренной заявки."))+'<div class="scanner-layout'+(state.doorMode?' door-mode':'')+'"><div class="toolbar" style="grid-column:1/-1;justify-content:flex-end"><button class="btn btn-ghost btn-small" data-action="toggle-door-mode">'+(state.doorMode?L("Exit door mode","Выйти из режима двери"):L("Door mode","Режим двери"))+'</button></div><div class="stack"><div class="field"><label>'+L("Event","Событие")+'</label><select class="select" id="scan-event" aria-label="'+L("Event","Событие")+'">'+opts+'</select></div><div class="field"><label>'+L("Checkpoint","Точка входа")+'</label><select class="select" id="scan-checkpoint" aria-label="'+L("Checkpoint","Точка входа")+'">'+(selected.entry_enabled!==0?'<option value="entry">'+L("Entry","Вход")+'</option>':"")+(selected.proof_storage_enabled!==0?'<option value="proof">'+L("Proof","Подтверждение")+'</option>':"")+(selected.exit_enabled!==0?'<option value="exit">'+L("Exit","Выход")+'</option>':"")+'</select></div><div class="camera-box" id="camera-box"><video id="camera-video" autoplay muted playsinline></video><div class="scan-frame"></div><div class="camera-note" id="camera-note">'+L("Use the camera, or enter the H5 pass code or signed QR token.","Используйте камеру или введите код H5-пропуска либо подписанный QR-токен.")+'</div></div><div class="toolbar"><button class="btn btn-primary" data-action="camera-start">'+L("Start camera","Включить камеру")+'</button><button class="btn btn-ghost" data-action="camera-stop">'+L("Stop camera","Остановить камеру")+'</button></div></div><div class="glass panel"><h3>'+L("Manual check-in","Ручная отметка")+'</h3><form id="manual-scan"><input type="hidden" name="eventId" value="'+safeText(selected.id)+'"><div class="field"><label>'+L("QR pass token or H5 pass code","QR-токен пропуска или код H5")+'</label><input class="input" name="token" autocomplete="off" required minlength="15" maxlength="200" placeholder="'+L("Scan the QR code, or paste the token / enter H5-...","Отсканируйте QR-код или вставьте токен / введите H5-...")+'"></div><button class="btn btn-primary" type="submit">'+L("Verify and record attendance","Проверить и отметить посещение")+'</button></form><div id="scan-result" class="scan-result'+(state.doorMode?' big':'')+'" style="margin-top:12px" role="status" aria-live="assertive"></div><div id="recent-scans-box" style="margin-top:12px">'+recentScansHtml()+'</div><div id="rejected-scans-box" style="margin-top:12px">'+rejectedScansHtml()+'</div><p class="tiny">'+L("The Worker verifies the signed pass, event access, approval status, enabled checkpoint and duplicate-scan rule. When offline, a scan is stored on this device and remains pending; attendance is counted only after the server confirms it on reconnection.","Сервер проверяет подписанный пропуск, доступ к событию, статус заявки, включённую точку входа и правило повторного сканирования. Без сети скан сохраняется на устройстве и ожидает отправки; посещение засчитывается только после подтверждения сервером.")+'</p></div></div>';
}

function workspaceVolunteer(path){
 const assigned=state.volunteerEvents||[];
 const scannable=assigned.filter(e=>Number(e.scanner_enabled)===1&&e.status==="active"&&e.active!==0&&!e.archived_at);
 const selectedId=new URLSearchParams(window.eventHubRouteSearch?window.eventHubRouteSearch():(location.hash.split("?")[1]||location.search.slice(1))).get("eventId")||String(scannable[0]?.id||"");
 const selected=scannable.find(e=>String(e.id)===String(selectedId))||scannable[0];
 if(path==="/volunteer"){
  const rows=assigned.map(e=>[safeText(state.lang==="ru"?(e.title_ru||e.title_en||e.name):(e.title_en||e.name)),displayDate(e.event_date),safeText(e.event_time||""),safeText(e.venue||"")]);
  return '<div class="stack"><section class="glass panel"><div class="panel-head"><h3>'+t("volunteerTitle")+'</h3><span class="badge">'+assigned.length+(state.lang==="ru"?" назначено":" assigned")+'</span></div><p class="tiny">'+(state.lang==="ru"?"Доступ к событию назначает администратор. Офлайн-сканы сохраняются на устройстве, пока сервер не подтвердит синхронизацию.":"Event access is assigned by an administrator. Offline scans stay pending on this device until the server confirms synchronization.")+'</p><p class="tiny" id="offline-sync-status">'+safeText(state.offlineScanSyncMessage||"")+'</p>'+(rows.length?table([t("event"),t("tableDate"),state.lang==="ru"?"Время":"Time",t("venue")],rows):emptyPanel(state.lang==="ru"?"Для этого аккаунта нет активных назначений на события.":"No volunteer event assignments are active for this account."))+'<div class="toolbar" style="margin-top:16px">'+(scannable.length?'<a class="btn btn-primary" href="/volunteer/scan" data-route="/volunteer/scan">'+(state.lang==="ru"?"Открыть QR-сканер":"Open QR scanner")+'</a>':"")+'<a class="btn btn-ghost" href="/volunteer/attendance" data-route="/volunteer/attendance">'+(state.lang==="ru"?"Журнал посещений":"Attendance log")+'</a></div></section></div>';
 }
 if(path==="/volunteer/scan")return scannerPage(scannable,state.lang==="ru"?"Нет активного события с разрешением на QR-сканирование для отметки посещения.":"No active event with QR-scanning permission is available for check-in.");
 if(path==="/volunteer/attendance"){
  const rows=(state.volunteerAttendance||[]).map(a=>[safeText(a.full_name||a.email||"Participant"),safeText(a.pass_code||"—"),safeText(a.checkpoint||"entry"),displayDateTime(a.scanned_at)]);
  const opts=assigned.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===String(selectedId)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  return pageHead(t("attendance").toUpperCase(),t("attendance"),state.lang==="ru"?"Посещения, подтверждённые сервером, для вашего события.":"Server-confirmed check-ins for your assigned event.")+(assigned.length?'<div class="field" style="max-width:420px"><label>'+(state.lang==="ru"?"Событие":"Event")+'</label><select class="select" id="attendance-event">'+opts+'</select></div><div class="glass panel">'+(rows.length?table([t("tableName"),t("passCode"),state.lang==="ru"?"Точка входа":"Checkpoint",state.lang==="ru"?"Время сканирования":"Scanned at"],rows):emptyPanel(state.lang==="ru"?"Для этого события пока нет отметок посещения.":"No check-ins recorded for this event yet."))+'</div>':emptyPanel(state.lang==="ru"?"Нет назначенных событий.":"No assigned events are available."));
 }
 return pageHead(t("workspace"),t("workspace"),state.lang==="ru"?"Для волонтёрского кабинета здесь нет настроенной страницы.":"No volunteer workspace page is configured here.");
}

function workspaceOrganizer(path){
 const assigned=state.organizerEvents||[];
 if(path==="/organizer"||path==="/organizer/events"){
  const rows=assigned.map(e=>[safeText(state.lang==="ru"?(e.title_ru||e.title_en||e.name):(e.title_en||e.name)),displayDate(e.event_date),safeText(e.event_time||""),safeText(e.status||""),'<button class="action-link" data-action="organizer-event-registrations" data-id="'+safeText(e.id)+'">View registrations</button> <button class="action-link" data-action="export-organizer" data-id="'+safeText(e.id)+'">Export CSV</button>']);
  let selectedHtml="";
  if(state.organizerSelectedEvent){
   const regs=state.organizerRegistrations||[];
   selectedHtml='<section class="glass panel"><div class="panel-head"><h3>Registrations · '+safeText(state.organizerSelectedTitle||"Event")+'</h3><button class="btn btn-ghost btn-small" data-action="close-organizer-registrations">Close</button></div>'+(regs.length?table([t("tableName"),t("email"),t("status"),"Created"],regs.map(r=>[safeText(registrationName(r)),safeText(r.email||""),liveStatus(r.status),displayDateTime(r.created_at)])):emptyPanel("No registrations are recorded for this event yet."))+'</section>';
  }
  return pageHead(t("myEvents").toUpperCase(),t("myEvents"),"Events assigned to your organizer role.")+'<div class="glass panel">'+(rows.length?table([t("event"),t("tableDate"),"Time",t("tableState"),t("action")],rows):emptyPanel("No organizer event assignments are active."))+'</div>'+selectedHtml;
 }
 return pageHead(t("reports"),t("reports"),"Organizer reporting is limited to the events assigned to your account.")+'<div class="notice">Select an assigned event and open its registrations to view live records or export a CSV.</div>';
}

function eventEditorForm(event){
 const editing=!!event;
 const dt=event?(String(event.event_date||"")+"T"+String(event.event_time||"").slice(0,5)):"";
 const schema=event?.registration_schema||[
  {key:"full_name",label:"Full name",type:"text",required:true,maxLength:100},
  {key:"phone",label:"Phone number",type:"tel",required:false,maxLength:24}
 ];
 const body='<form class="glass panel" data-form="event-editor" data-id="'+safeText(event?.id||"")+'"><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="titleEn" required minlength="3" maxlength="160" value="'+safeText(event?.title_en||event?.name||"")+'"></div><div class="field"><label>Title (Russian)</label><input class="input" name="titleRu" maxlength="160" value="'+safeText(event?.title_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Description (English)</label><textarea class="textarea" name="descriptionEn" maxlength="12000">'+safeText(event?.description_en||"")+'</textarea></div><div class="field"><label>Description (Russian)</label><textarea class="textarea" name="descriptionRu" maxlength="12000">'+safeText(event?.description_ru||"")+'</textarea></div></div><div class="field-row"><div class="field"><label>Date and time</label><input class="input" name="dateTime" type="datetime-local" required value="'+safeText(dt)+'"></div><div class="field"><label>Venue</label><input class="input" name="venue" required maxlength="250" value="'+safeText(event?.venue||"")+'"></div></div><div class="field-row"><div class="field"><label>Category</label><select class="select" name="category">'+["social","sports","cultural","workshops","academic","other"].map(v=>'<option value="'+v+'" '+((["social","sports","cultural","workshops","academic","other"].includes(String(event?.category||"").toLowerCase())?String(event.category).toLowerCase():"other")===v?"selected":"")+'>'+t(v)+'</option>').join("")+'</select></div><div class="field"><label>Capacity (leave blank for unlimited)</label><input class="input" name="capacity" type="number" min="1" max="50000" value="'+safeText(event?.capacity??"")+'"></div></div><div class="field-row"><div class="field"><label>Registration policy</label><select class="select" name="registrationOpen"><option value="true" '+(event?.registration_open!==false?"selected":"")+'>Open</option><option value="false" '+(event?.registration_open===false?"selected":"")+'>Closed</option></select><p class="tiny">Registrations are submitted as pending for administrator review. Waitlist is automatic when capacity is reached.</p></div><div class="field"><label>Payment policy</label><select class="select" name="paymentMode"><option value="free" '+((event?.payment_mode||"free")==="free"?"selected":"")+'>Free</option><option value="manual" '+(event?.payment_mode==="manual"?"selected":"")+'>Manual payment instructions</option></select><p class="tiny">Online payments and refunds are not configured.</p></div></div><div class="field-row"><div class="field"><label>Entry checkpoint</label><select class="select" name="entryEnabled"><option value="true" '+(event?.entry_enabled!==false?"selected":"")+' >Enabled</option><option value="false" '+(event?.entry_enabled===false?"selected":"")+' >Disabled</option></select></div><div class="field"><label>Proof checkpoint</label><select class="select" name="proofEnabled"><option value="true" '+(event?.proof_storage_enabled!==false?"selected":"")+' >Enabled</option><option value="false" '+(event?.proof_storage_enabled===false?"selected":"")+' >Disabled</option></select></div><div class="field"><label>Exit checkpoint</label><select class="select" name="exitEnabled"><option value="true" '+(event?.exit_enabled!==false?"selected":"")+' >Enabled</option><option value="false" '+(event?.exit_enabled===false?"selected":"")+' >Disabled</option></select></div></div><p class="tiny">Disabled checkpoints are removed from the volunteer scanner and rejected by the Worker.</p><div class="field"><label>Registration form schema (JSON)</label><textarea class="textarea" name="registrationSchema" rows="8" spellcheck="false">'+safeText(JSON.stringify(schema,null,2))+'</textarea><p class="tiny">Each field needs a unique key, label and type (text, email, tel, number, select, textarea or date). Optional: required, maxLength and options.</p></div><div class="field-row"><div class="field"><label>Payment instructions (English)</label><textarea class="textarea" name="paymentEn" maxlength="2000">'+safeText(event?.payment_instructions_en||"")+'</textarea></div><div class="field"><label>Payment instructions (Russian)</label><textarea class="textarea" name="paymentRu" maxlength="2000">'+safeText(event?.payment_instructions_ru||"")+'</textarea></div></div><div class="field"><label>Cover photo (optional) — JPEG, PNG or WebP up to 10 MB</label><input class="input" type="file" name="coverFile" accept="image/jpeg,image/png,image/webp"><p class="tiny">The photo shows on event cards and on the event page. It uploads when you save. Leave it empty to keep the current photo.</p></div><div class="field-row"><div class="field"><label>Photo description (English)</label><input class="input" name="coverAltEn" maxlength="250" placeholder="Uses the event title if empty"></div><div class="field"><label>Описание фото (Русский)</label><input class="input" name="coverAltRu" maxlength="250" placeholder="Название события, если пусто"></div></div><div class="toolbar"><button class="btn btn-primary" type="submit">'+(editing?"Save changes":"Save draft")+'</button><a class="btn btn-ghost" href="/admin/events" data-route="/admin/events">Cancel</a></div></form>';
 return pageHead(t("eventEditor").toUpperCase(),editing?"Edit event":"Create event",state.lang==="en"?"Save bilingual event details and the registration fields used by the live API. Drafts must be submitted for Super Admin approval before publication.":"Сохраните двуязычные сведения и поля регистрации. Черновики отправляются на утверждение Супер-администратору до публикации.")+body;
}

function renderAdminSupport(path){
 const en=state.lang!=="ru",threads=state.adminSupportThreads||[];
 if(path==="/admin/support"){
  const rows=threads.map(x=>[safeText(x.reference_code),safeText(x.subject),safeText(x.guest_name||x.guest_email||"Guest"),safeText(x.priority),liveStatus(x.status),safeText(x.assignee_name||x.assignee_email||(en?"Unassigned":"Не назначено")),displayDateTime(x.sla_due_at),'<a class="text-link" href="/admin/support/'+safeText(x.id)+'" data-route="/admin/support/'+safeText(x.id)+'">'+(en?"Open":"Открыть")+' →</a>']);
  const settings=hasWebRole("super_admin")?'<form class="glass panel" data-form="admin-support-settings"><h3>'+(en?"Support SLA settings":"Настройки SLA")+'</h3>'+[
   ["normal_sla_hours",en?"Normal response target (hours)":"Обычный срок ответа (часы)",24],["important_sla_hours",en?"Important response target (hours)":"Важный срок ответа (часы)",8],["urgent_sla_hours",en?"Urgent response target (hours)":"Срочный срок ответа (часы)",1]
  ].map(([key,label,fallback])=>'<div class="field"><label>'+label+'</label><input class="input" type="number" min="1" max="720" name="'+key+'" value="'+safeText(state.adminSupportSettings?.[key]??fallback)+'" required></div>').join("")+'<div class="field"><label>Timezone</label><input class="input" name="support_timezone" value="'+safeText(state.adminSupportSettings?.support_timezone||"Europe/Moscow")+'" required></div>'+
   '<div class="field"><label>'+(en?"Weekly business hours JSON (weekday 1=Monday … 7=Sunday)":"Рабочие часы по дням (JSON; 1=понедельник … 7=воскресенье)")+'</label><textarea class="textarea" name="business_hours_json" rows="8" spellcheck="false">'+safeText(state.adminSupportSettings?.business_hours_json||'{"1":{"open":"09:00","close":"18:00"},"2":{"open":"09:00","close":"18:00"},"3":{"open":"09:00","close":"18:00"},"4":{"open":"09:00","close":"18:00"},"5":{"open":"09:00","close":"18:00"},"6":null,"7":null}')+'</textarea><p class="tiny">'+(en?"Use null for a closed day and HH:MM 24-hour times.":"Используйте null для выходного дня и формат времени ЧЧ:ММ.")+'</p></div>'+
   '<div class="field"><label>'+(en?"Holiday/closure dates (JSON array, YYYY-MM-DD)":"Праздничные/нерабочие даты (JSON-массив, ГГГГ-ММ-ДД)")+'</label><textarea class="textarea" name="closures_json" rows="3" spellcheck="false">'+safeText(state.adminSupportSettings?.closures_json||"[]")+'</textarea></div>'+
   '<button class="btn btn-primary" type="submit">'+(en?"Save support settings":"Сохранить")+'</button></form>':"";
  const guestRequests=state.adminGuestSupportRequests||[];
  const guestRows=guestRequests.map(x=>'<tr><td><b>'+safeText(x.reference_code)+'</b></td><td>'+safeText(x.full_name)+'<br><span class="tiny">'+safeText(x.email)+'</span></td><td>'+safeText(x.subject)+'<br><span class="tiny" style="white-space:pre-wrap">'+safeText(x.message)+'</span></td><td>'+safeText(x.category)+'</td><td>'+displayDateTime(x.created_at)+'</td><td><form data-form="admin-guest-support-status" data-request-id="'+safeText(x.id)+'" class="toolbar"><select class="select" name="status" aria-label="'+(en?"Status":"Статус")+'">'+["open","in_progress","resolved","closed"].map(v=>'<option value="'+v+'" '+(x.status===v?"selected":"")+'>'+v.replace("_"," ")+'</option>').join("")+'</select><button class="btn btn-ghost btn-small" type="submit">'+(en?"Save":"Сохранить")+'</button></form></td></tr>').join("");
  const guestPanel='<div class="glass panel" style="margin-top:14px"><div class="panel-head"><h3>'+(en?"Guest requests from the Help page":"Обращения гостей со страницы помощи")+'</h3><span class="badge">'+guestRequests.length+'</span></div>'+(guestRows?'<div style="overflow-x:auto"><table><thead><tr><th>'+(en?"Reference":"Номер")+'</th><th>'+(en?"Name and email":"Имя и почта")+'</th><th>'+(en?"Subject and message":"Тема и сообщение")+'</th><th>'+(en?"Category":"Категория")+'</th><th>'+(en?"Received":"Получено")+'</th><th>'+(en?"Status":"Статус")+'</th></tr></thead><tbody>'+guestRows+'</tbody></table></div>':emptyPanel(en?"No guest requests from the Help page yet.":"Обращений гостей со страницы помощи пока нет."))+'<p class="tiny">'+(en?"These visitors sent a request without an account. Reply by email. Change the status after you answer.":"Эти посетители отправили обращение без аккаунта. Ответьте по электронной почте и измените статус после ответа.")+'</p></div>';
  return pageHead("SUPPORT OPERATIONS",en?"Support Inbox":"Входящие обращения",en?"Review requests, assign responsibility, reply securely and monitor response targets.":"Просматривайте обращения, назначайте ответственных, отвечайте и контролируйте сроки.")+'<div class="glass panel"><div class="panel-head"><h3>'+(en?"Open and recent requests":"Новые и недавние обращения")+'</h3><span class="badge">'+threads.length+'</span></div>'+(rows.length?table([en?"Reference":"Номер",en?"Subject":"Тема",en?"Guest":"Гость",en?"Priority":"Приоритет",en?"Status":"Статус",en?"Assignee":"Ответственный",en?"SLA due":"Срок ответа",""],rows):emptyPanel(en?"No support requests have been submitted.":"Обращений пока нет."))+'<p class="tiny">'+(en?"Normal 24h · Important 8h · Urgent 1h. SLA pauses while waiting for a Guest reply. Maileroo email notifications use the configured delivery queue and retry path. Telegram bot notifications require a bot token and verified bot-chat mapping, which are not configured.":"Обычный — 24 ч · важный — 8 ч · срочный — 1 ч. Срок приостанавливается в ожидании гостя. Почта и Telegram-бот пока не подключены.")+'</p></div>'+guestPanel+settings;
 }
 const parts=path.split("/").filter(Boolean),thread=state.adminSupportThread;
 if(parts.length!==3||!thread)return emptyPanel(en?"Support request not found.":"Обращение не найдено.");
 const msgs=(state.adminSupportMessages||[]).map(m=>'<article class="glass panel"><div class="panel-head"><b>'+safeText(m.sender_name||m.sender_email||(m.sender_kind==="guest"?"Guest":"KSMU Hostel 5 Support"))+'</b><span class="tiny">'+displayDateTime(m.created_at)+'</span></div>'+(m.internal_only?'<span class="badge warning">INTERNAL NOTE</span>':"")+'<p style="white-space:pre-wrap">'+safeText(m.body)+'</p></article>').join("");
 const attachments=(state.adminSupportAttachments||[]).map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(x.file_name)+'</b><span class="tiny">'+Math.max(1,Math.ceil(Number(x.size_bytes||0)/1024))+' KB · '+safeText(x.mime_type)+' · '+safeText(x.uploaded_by_name||"")+'</span>'+(x.internal_only?'<span class="badge warning">INTERNAL ONLY</span>':"")+'<span class="tiny">'+(en?"Antivirus scan not configured":"Антивирусная проверка не настроена")+'</span></div><button class="btn btn-ghost btn-small" type="button" data-action="support-attachment-download" data-audience="admin" data-thread-id="'+safeText(thread.id)+'" data-attachment-id="'+safeText(x.id)+'" data-file-name="'+safeText(x.file_name)+'">'+(en?"Download":"Скачать")+'</button></div>').join("");
 const attachmentPanel='<section class="glass panel"><h3>'+(en?"Attachments":"Вложения")+'</h3>'+(attachments||'<p class="muted">'+(en?"No attachments yet.":"Вложений пока нет.")+'</p>')+'<form class="stack" style="margin-top:14px" data-form="admin-support-attachment" data-thread-id="'+safeText(thread.id)+'"><div class="field"><label>'+(en?"Add a file":"Добавить файл")+'</label><input class="input" type="file" name="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain" required></div><label><input type="checkbox" name="internalOnly" value="true"> '+(en?"Internal only (Guest cannot see this file)":"Только для команды (гость не увидит файл)")+'</label><p class="tiny">'+(en?"PDF, JPEG, PNG, WebP or UTF-8 text · up to 10 MB. Private B2 storage; no antivirus scanning is configured.":"PDF, JPEG, PNG, WebP или текст UTF-8 · до 10 МБ. Приватное хранилище B2; антивирусная проверка не настроена.")+'</p><button class="btn btn-secondary" type="submit">'+(en?"Upload attachment":"Загрузить файл")+'</button></form></section>';
 const roles=(state.adminRoles||[]).filter(r=>["admin","super_admin"].includes(r.role)&&r.event_id==null);
 const assign='<form class="glass panel" data-form="admin-support-assign" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Assign to an administrator":"Назначить администратора")+'</h3><div class="field"><label>'+(en?"Responsible administrator":"Ответственный администратор")+'</label><select class="select" name="accountId"><option value="">'+(en?"Assign to myself":"Назначить себе")+'</option>'+roles.map(r=>'<option value="'+safeText(r.account_id)+'" '+(String(r.account_id)===String(thread.assigned_to||"")?"selected":"")+'>'+safeText(r.full_name||r.email)+' · '+safeText(r.role)+'</option>').join("")+'</select></div><div class="field"><label>'+(en?"Reason (optional)":"Причина (необязательно)")+'</label><input class="input" name="reason" maxlength="300"></div><button class="btn btn-primary" type="submit">'+(en?"Save assignment":"Сохранить назначение")+'</button><p class="tiny">'+(en?"Only a Super Admin can assign to another administrator.":"Только Супер-администратор может назначить обращение другому администратору.")+'</p></form>';
 const reply='<form class="glass panel" data-form="admin-support-reply" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Reply or add an internal note":"Ответить или добавить внутреннюю заметку")+'</h3><div class="field"><label>'+(en?"Message":"Сообщение")+'</label><textarea class="textarea" name="message" maxlength="5000" rows="4" required></textarea></div><div class="field"><label><input type="checkbox" name="internalOnly" value="true"> '+(en?"Internal note only (Guest cannot see this)":"Только внутренняя заметка (гость её не увидит)")+'</label></div><button class="btn btn-primary" type="submit">'+(en?"Send":"Отправить")+'</button></form>';
 const status='<form class="glass panel" data-form="admin-support-status" data-thread-id="'+safeText(thread.id)+'"><h3>'+(en?"Update request":"Изменить обращение")+'</h3><div class="field"><label>'+(en?"Status":"Статус")+'</label><select class="select" name="status">'+["open","in_progress","waiting_guest","resolved","closed"].map(v=>'<option value="'+v+'" '+(thread.status===v?"selected":"")+'>'+v.replace("_"," ")+'</option>').join("")+'</select></div><div class="field"><label>'+(en?"Priority":"Приоритет")+'</label><select class="select" name="priority">'+["normal","important","urgent"].map(v=>'<option value="'+v+'" '+(thread.priority===v?"selected":"")+'>'+v+'</option>').join("")+'</select></div><button class="btn btn-primary" type="submit">'+(en?"Save status":"Сохранить статус")+'</button></form>';
 const history=(state.adminSupportAssignmentHistory||[]).map(h=>'<div class="list-item"><div class="list-main"><b>'+safeText(h.changed_by_name||"Admin")+'</b><span>'+safeText(h.previous_email||"Unassigned")+' → '+safeText(h.new_email||"Unassigned")+'</span><span class="tiny">'+safeText(h.reason||"")+' · '+displayDateTime(h.created_at)+'</span></div></div>').join("");
 return pageHead(safeText(thread.reference_code),safeText(thread.subject),safeText(thread.guest_name||thread.guest_email||"Guest"),'<a class="btn btn-ghost btn-small" href="/admin/support" data-route="/admin/support">← '+(en?"Inbox":"Входящие")+'</a>')+'<div class="split"><section class="stack"><div class="glass panel"><div class="toolbar">'+liveStatus(thread.status)+' <span class="badge">'+safeText(thread.priority)+'</span></div><p class="muted">'+safeText(thread.guest_email||"")+'</p><p class="tiny">SLA due: '+displayDateTime(thread.sla_due_at)+(thread.sla_paused_at?" · Paused while waiting for Guest":"")+'</p></div>'+(msgs||emptyPanel("No messages."))+attachmentPanel+reply+'</section><aside class="stack">'+assign+status+'<section class="glass panel"><h3>Assignment history</h3>'+(history||'<p class="muted">No assignment history.</p>')+'</section></aside></div>';
}

function passTemplatePreviewHtml(template,previewEvent){
 const en=state.lang!=="ru",allowed=["social","sports","cultural","workshops","academic","other"],cat=String(previewEvent.category||"community").toLowerCase();
 const title=state.lang==="ru"?(previewEvent.title_ru||previewEvent.title_en||"Превью события"):(previewEvent.title_en||previewEvent.title_ru||"Event preview");
 const bg=template.backgroundUrl||absoluteEventMediaUrl(previewEvent.coverUrl||""),accent=template.accentColor||"#6de3ec";
 const style="--pass-accent:"+accent+";"+(bg?"background-image:linear-gradient(180deg,rgba(5,12,24,.62),rgba(5,12,24,.88)),url("+String(bg).replace(/[)\s"']/g,"")+");background-size:cover;background-position:center":"");
 const logo=template.logoUrl?'<img class="pass-logo" src="'+safeText(template.logoUrl)+'" alt="">':"";
 const instructions=state.lang==="ru"?template.instructions_ru:template.instructions_en,footer=state.lang==="ru"?template.footer_ru:template.footer_en;
 return '<article class="glass panel pass-preview pass-layout-'+template.layout+' pass-cat-'+(allowed.includes(cat)?cat:"other")+'" style="'+style+'"><div class="pass-info">'+logo+'<div class="pass-badges"><span class="badge success">'+safeText(en?"Valid for entry":"Действителен для входа")+'</span><span class="badge">'+safeText(en?"Approved":"Подтверждено")+'</span></div>'+(template.showName?'<h2>'+safeText(title)+'</h2>':"")+'<p class="pass-date">'+displayDate(previewEvent.event_date)+' · '+safeText(previewEvent.event_time||"")+(template.showVenue&&previewEvent.venue?' · '+safeText(previewEvent.venue):"")+'</p>'+(template.showPassCode?'<div class="pass-code-row"><span>'+safeText(en?"H5 pass code":"Код пропуска H5")+'</span><strong class="pass-code">H5-PREVIEW</strong></div>':"")+'</div><div class="pass-qr"><span class="qr-placeholder pass-qr-box pass-qr-mock" aria-hidden="true">QR</span></div>'+(template.showInstructions||template.showFooter?'<div class="pass-notes">'+(template.showInstructions&&instructions?'<p class="pass-instructions tiny">'+safeText(instructions)+'</p>':"")+(template.showFooter&&footer?'<p class="pass-footer tiny">'+safeText(footer)+'</p>':"")+'</div>':"")+'</article>';
}

function passTemplatePreviewValues(form,data){
 const fd=new FormData(form),existing=data.effective||{};
 const template={layout:String(fd.get("layout")||"cover"),accentColor:String(fd.get("accentColor")||"#6de3ec"),showName:fd.has("showName"),showPassCode:fd.has("showPassCode"),showVenue:fd.has("showVenue"),showInstructions:fd.has("showInstructions"),showFooter:fd.has("showFooter"),instructions_en:String(fd.get("instructions_en")||existing.instructions_en||""),instructions_ru:String(fd.get("instructions_ru")||existing.instructions_ru||""),footer_en:String(fd.get("footer_en")||existing.footer_en||""),footer_ru:String(fd.get("footer_ru")||existing.footer_ru||""),backgroundUrl:absoluteEventMediaUrl(existing.backgroundUrl||""),logoUrl:absoluteEventMediaUrl(existing.logoUrl||"")};
 const bgFile=form.elements.backgroundFile?.files?.[0];
 if(bgFile&&String(bgFile.type).startsWith("image/")){
  if(state.passTemplatePreviewBgFile!==bgFile){state.passTemplatePreviewBg=URL.createObjectURL(bgFile);state.passTemplatePreviewBgFile=bgFile;}
  template.backgroundUrl=state.passTemplatePreviewBg||"";
 }
 if(fd.has("removeBackground"))template.backgroundUrl="";
 const logoFile=form.elements.logoFile?.files?.[0];
 if(logoFile&&String(logoFile.type).startsWith("image/")){
  if(state.passTemplatePreviewLogoFile!==logoFile){state.passTemplatePreviewLogo=URL.createObjectURL(logoFile);state.passTemplatePreviewLogoFile=logoFile;}
  template.logoUrl=state.passTemplatePreviewLogo||"";
 }
 if(fd.has("removeLogo"))template.logoUrl="";
 return template;
}

function updatePassTemplatePreview(){
 const box=$("#pass-template-preview"),form=document.querySelector('form[data-form="pass-template"]');if(!box||!form||!state.passTemplateData)return;
 const template=passTemplatePreviewValues(form,state.passTemplateData);
 box.innerHTML=passTemplatePreviewHtml(template,state.passTemplateData.preview||{title_en:"Hostel 5 Event",title_ru:"Мероприятие общежития 5",category:"community",event_date:new Date().toISOString().slice(0,10),event_time:"18:00",venue:"KSMU Hostel 5",coverUrl:""});
}

function renderPassTemplateAdmin(){
 const en=state.lang!=="ru",data=state.passTemplateData||{},isSuper=hasWebRole("super_admin"),events=(state.adminEvents||[]).filter(e=>e.status!=="archived");
 const head=pageHead("PASS TEMPLATES",en?"Pass templates":"Шаблоны пропусков",en?"Control the global pass style or override it for one event. Changes apply to new pass views immediately.":"Настройте глобальный стиль пропусков или переопределите его для мероприятия. Изменения сразу применяются к новым показам пропусков.");
 const scope=state.passTemplateScope||"";
 if(!scope||(!data.effective&&!data.global))return head+'<div class="glass panel">'+emptyPanel(en?"Choose an event to edit its pass style.":"Выберите мероприятие, чтобы настроить стиль пропусков.")+'</div>';
 const t=data.effective||data.defaults||{};
 const options=[];if(isSuper)options.push('<option value="global" '+(scope==="global"?"selected":"")+'>'+(en?"Global default (Super Admin)":"Глобальный стиль (Super Admin)")+'</option>');
 events.forEach(e=>options.push('<option value="'+safeText(e.id)+'" '+(String(e.id)===String(scope)?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>'));
 const picker=options.length?'<article class="glass panel"><div class="field"><label>'+safeText(en?"Style scope":"Область стиля")+'</label><select class="select" id="pass-template-scope">'+options.join("")+'</select></div><p class="tiny">'+safeText(scope==="global"?(en?"This global style applies to all events without their own override.":"Этот глобальный стиль применяется ко всем мероприятиям без собственного переопределения."):(en?"This is an event override. Reset removes it and restores the global style.":"Это переопределение для мероприятия. Сброс удаляет его и возвращает глобальный стиль."))+'</p><button class="btn btn-ghost btn-small" type="button" data-action="load-pass-template">'+safeText(en?"Load style":"Загрузить стиль")+'</button></article>':"";
 const previewEvent=data.preview||{title_en:"Hostel 5 Event",title_ru:"Мероприятие общежития 5",category:"community",event_date:new Date().toISOString().slice(0,10),event_time:"18:00",venue:"KSMU Hostel 5",coverUrl:""};
 const initialTemplate={...t,backgroundUrl:absoluteEventMediaUrl(t.backgroundUrl||""),logoUrl:absoluteEventMediaUrl(t.logoUrl||"")};
 const form='<form class="glass panel" data-form="pass-template" data-scope="'+safeText(scope)+'"><h3>'+safeText(scope==="global"?(en?"Global pass style":"Глобальный стиль пропусков"):(en?"Event pass override":"Переопределение стиля мероприятия"))+'</h3><input type="hidden" name="backgroundObjectId" value="'+safeText(t.backgroundObjectId||"")+'"><input type="hidden" name="logoObjectId" value="'+safeText(t.logoObjectId||"")+'"><div class="field-row"><div class="field"><label>'+safeText(en?"Layout":"Макет")+'</label><select class="select" name="layout">'+[["cover",en?"Cover":"Обложка"],["classic",en?"Classic":"Классический"],["minimal",en?"Minimal":"Минимальный"]].map(([v,l])=>'<option value="'+v+'" '+(t.layout===v?"selected":"")+'>'+safeText(l)+'</option>').join("")+'</select></div><div class="field"><label>'+safeText(en?"Accent color":"Акцентный цвет")+'</label><input class="input" type="color" name="accentColor" value="'+safeText(t.accentColor||"#6de3ec")+'"></div></div><div class="field"><label>'+safeText(en?"Background image (JPEG, PNG or WebP · up to 10 MB)":"Фоновое изображение (JPEG, PNG или WebP · до 10 МБ)")+'</label><input class="input" type="file" name="backgroundFile" accept="image/jpeg,image/png,image/webp"></div><label><input type="checkbox" name="removeBackground" value="true"> '+safeText(en?"Remove uploaded background (use event cover or category gradient)":"Убрать загруженный фон (использовать обложку события или градиент категории)")+'</label><div class="field"><label>'+safeText(en?"Logo (JPEG, PNG or WebP · up to 5 MB)":"Логотип (JPEG, PNG или WebP · до 5 МБ)")+'</label><input class="input" type="file" name="logoFile" accept="image/jpeg,image/png,image/webp"></div><label><input type="checkbox" name="removeLogo" value="true"> '+safeText(en?"Remove uploaded logo":"Убрать загруженный логотип")+'</label><fieldset class="field pass-fieldset"><legend>'+safeText(en?"Visible fields":"Видимые поля")+'</legend><label><input type="checkbox" name="showName" value="true" '+(t.showName!==false?"checked":"")+'> '+safeText(en?"Event title":"Название мероприятия")+'</label><label><input type="checkbox" name="showPassCode" value="true" '+(t.showPassCode!==false?"checked":"")+'> '+safeText(en?"H5 pass code":"Код пропуска H5")+'</label><label><input type="checkbox" name="showVenue" value="true" '+(t.showVenue!==false?"checked":"")+'> '+safeText(en?"Venue":"Место")+'</label><label><input type="checkbox" name="showInstructions" value="true" '+(t.showInstructions!==false?"checked":"")+'> '+safeText(en?"Instructions":"Инструкция")+'</label><label><input type="checkbox" name="showFooter" value="true" '+(t.showFooter!==false?"checked":"")+'> '+safeText(en?"Footer note":"Примечание внизу")+'</label></fieldset><div class="field-row"><div class="field"><label>Instructions (English)</label><textarea class="textarea" name="instructions_en" maxlength="300" rows="2">'+safeText(t.instructions_en||"")+'</textarea></div><div class="field"><label>Инструкция (Русский)</label><textarea class="textarea" name="instructions_ru" maxlength="300" rows="2">'+safeText(t.instructions_ru||"")+'</textarea></div></div><div class="field-row"><div class="field"><label>Footer (English)</label><textarea class="textarea" name="footer_en" maxlength="200" rows="2">'+safeText(t.footer_en||"")+'</textarea></div><div class="field"><label>Примечание (Русский)</label><textarea class="textarea" name="footer_ru" maxlength="200" rows="2">'+safeText(t.footer_ru||"")+'</textarea></div></div><div class="toolbar"><button class="btn btn-primary" type="submit">'+safeText(en?"Save pass style":"Сохранить стиль")+'</button><button class="btn btn-ghost" type="button" data-action="reset-pass-template">'+safeText(scope==="global"?(en?"Reset global style":"Сбросить глобальный стиль"):(en?"Reset to default":"Сбросить к стилю по умолчанию"))+'</button></div></form>';
 return head+picker+'<div class="split pass-template-layout"><div class="stack">'+form+'</div><div class="stack"><div class="glass panel"><h3>'+safeText(en?"Live preview":"Предпросмотр")+'</h3><div id="pass-template-preview">'+passTemplatePreviewHtml(initialTemplate,previewEvent)+'</div><p class="tiny">'+safeText(en?"Preview updates as you edit. Default background is the event cover, then a category gradient.":"Предпросмотр обновляется при изменении настроек. По умолчанию используется обложка события, затем градиент категории.")+'</p></div></div></div>';
}

function workspaceAdmin(path){
 if(path.startsWith("/admin/support"))return renderAdminSupport(path);
 if(path==="/admin/scan")return scannerPage(state.adminScanEvents||[],state.lang==="ru"?"Нет активного события для отметки посещения.":"No active event is available for check-in.");
 if(path==="/admin/feedback"){
  const en=state.lang!=="ru",rows=(state.adminFeedback||[]).map(item=>{
   const canPublish=item.visibility==="public"&&item.status!=="published";
   const actions=item.visibility!=="public"?"Private — not publishable":item.status==="published"?'<button class="action-link" data-action="feedback-moderate" data-status="hidden" data-id="'+safeText(item.id)+'">Hide</button>':'<button class="action-link" data-action="feedback-moderate" data-status="published" data-id="'+safeText(item.id)+'">Publish</button>';
   const identity=item.anonymous? (en?"Anonymous attendee":"Анонимный посетитель") : safeText(item.participant_name||item.participant_email||"Participant");
   return [safeText(item.event_name||("Event #"+item.event_id)),displayDate(item.event_date),safeText(item.rating)+"/5",identity,safeText(item.comment||"—"),safeText(item.suggestion||"—"),safeText(item.visibility)+" · "+safeText(item.status),actions];
  });
  const summaries=(state.adminFeedbackSummaries||[]).map(item=>'<div class="list-item"><div class="list-main"><b>Event #'+safeText(item.event_id)+'</b><span>'+safeText(item.responses)+' '+(en?"responses":"ответов")+'</span></div><strong>'+safeText(item.average_rating||"—")+'/5</strong></div>').join("");
  return pageHead(en?"EVENT FEEDBACK":"ОТЗЫВЫ О МЕРОПРИЯТИЯХ",en?"Feedback & reviews":"Отзывы и оценки",en?"Review verified attendee feedback. Private submissions remain private; only public submissions can be published after moderation.":"Модерация отзывов подтверждённых посетителей. Личные отзывы остаются закрытыми; публиковать можно только отзывы с согласием на публичный показ.")+'<div class="stack"><section class="glass panel"><h3>'+(en?"Event rating summaries":"Сводка оценок")+'</h3>'+(summaries||emptyPanel(en?"No feedback has been submitted.":"Пока нет отзывов."))+'</section><section class="glass panel"><h3>'+(en?"Submitted feedback":"Отправленные отзывы")+'</h3><div class="table-wrap">'+(rows.length?table([en?"Event":"Мероприятие",en?"Date":"Дата",en?"Rating":"Оценка",en?"Participant":"Участник",en?"Comment":"Отзыв",en?"Suggestion":"Предложение",en?"Visibility / status":"Видимость / статус",en?"Moderation":"Модерация"],rows):emptyPanel(en?"No feedback to moderate yet.":"Пока нечего модерировать."))+'</div></section></div>';
 }
 const summary=state.adminSummary||{},events=state.adminEvents||[];
 if(path==="/admin/pass-templates")return renderPassTemplateAdmin();
 if(path==="/admin/email-templates"){
  if(!hasWebRole("super_admin"))return emptyPanel("Primary Owner permission required for global email templates.");
  const rows=(state.emailTemplates||[]).filter(x=>x.scope_event_id==null);
  const selected=rows.find(x=>x.id===state.emailTemplateEditId)||null;
  const draft=state.emailTemplateDraft||selected||{template_key:"registration_confirmation",subject_en:"EventHub · Registration received",subject_ru:"EventHub · Регистрация получена",heading_en:"Registration received",heading_ru:"Регистрация получена",body_en:"Hello {{name}}, your registration for {{eventTitle}} has been received.",body_ru:"Здравствуйте, {{name}}, ваша регистрация на событие {{eventTitle}} получена.",cta_label_en:"Open EventHub",cta_label_ru:"Открыть EventHub",cta_route:"notifications"};
  return pageHead("EMAIL OPERATIONS","Email templates","Create bilingual, versioned templates. Authentication and password-reset emails remain locked system messages.")+'<div class="split"><form class="glass panel" data-form="email-template" data-template-id="'+safeText(draft.id||"")+'"><h3>'+(draft.id?"Edit draft":"New template version")+'</h3><div class="field"><label>Message type</label><select class="select" name="template_key">'+["registration_confirmation","registration_update","registration_cancelled","event_reminder","feedback_invite","feedback_reminder","admin_new_registration"].map(k=>'<option value="'+k+'" '+(draft.template_key===k?"selected":"")+'>'+k.replace(/_/g," ")+'</option>').join("")+'</select></div><div class="field-row"><div class="field"><label>Subject (English)</label><input class="input" name="subject_en" maxlength="180" required value="'+safeText(draft.subject_en||"")+'"></div><div class="field"><label>Тема (Русский)</label><input class="input" name="subject_ru" maxlength="180" required value="'+safeText(draft.subject_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Heading (English)</label><input class="input" name="heading_en" maxlength="180" required value="'+safeText(draft.heading_en||"")+'"></div><div class="field"><label>Заголовок (Русский)</label><input class="input" name="heading_ru" maxlength="180" required value="'+safeText(draft.heading_ru||"")+'"></div></div><div class="field-row"><div class="field"><label>Body (English)</label><textarea class="textarea" name="body_en" required>'+safeText(draft.body_en||"")+'</textarea></div><div class="field"><label>Текст (Русский)</label><textarea class="textarea" name="body_ru" required>'+safeText(draft.body_ru||"")+'</textarea></div></div><div class="field-row"><div class="field"><label>Button label (English)</label><input class="input" name="cta_label_en" maxlength="80" value="'+safeText(draft.cta_label_en||"")+'"></div><div class="field"><label>Текст кнопки (Русский)</label><input class="input" name="cta_label_ru" maxlength="80" value="'+safeText(draft.cta_label_ru||"")+'"></div></div><div class="field"><label>Button destination</label><select class="select" name="cta_route">'+["notifications","event","feedback","support"].map(k=>'<option value="'+k+'" '+(draft.cta_route===k?"selected":"")+'>'+k+'</option>').join("")+'</select></div><p class="tiny">Allowed placeholders: {{name}}, {{eventTitle}}, {{eventDate}}, {{eventTime}}, {{venue}}, {{status}}. HTML is not accepted.</p><button class="btn btn-primary" type="submit">Save draft</button></form><article class="glass panel"><h3>Template versions</h3>'+(rows.length?rows.map(x=>'<div class="list-item"><div class="list-main"><b>'+safeText(String(x.template_key||"").replace(/_/g," "))+' · v'+x.version+'</b><span>'+safeText(x.status)+(x.scope_event_id?" · event "+x.scope_event_id:" · global")+'</span></div>'+'<button class="action-link" data-action="email-template-test" data-id="'+safeText(x.id)+'">Send test to owner</button>'+(x.status==="draft"?'<button class="action-link" data-action="email-template-edit" data-id="'+safeText(x.id)+'">Edit</button> <button class="action-link" data-action="email-template-publish" data-id="'+safeText(x.id)+'">Publish</button>':"")+'</div>').join(""):'<p class="muted">No custom templates yet. Existing code-managed templates remain active until a custom version is published.</p>')+'</article></div>';
 }
 if(path==="/admin/media"){
  const selected=String(state.eventMediaEventId||events[0]?.id||"");
  const eventOptions=events.filter(e=>e.status!=="archived").map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===selected?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  const photos=state.adminEventMedia||[];
  const cards=photos.map(m=>'<article class="glass panel"><img src="'+safeText(m.previewUrl||"")+'" alt="'+safeText(state.lang==="ru"?m.alt_ru:m.alt_en)+'" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px" loading="lazy"><div class="list-item"><div class="list-main"><b>'+safeText(m.original_filename||"Event photo")+'</b><span>'+safeText(m.content_type)+' · '+Math.ceil(Number(m.size_bytes||0)/1024)+' KB '+(m.is_cover?"· Cover":"")+'</span></div></div><form data-form="event-media-edit" data-id="'+safeText(m.id)+'"><div class="field"><label>Gallery order</label><input class="input" type="number" name="sort_order" min="0" max="19" value="'+safeText(m.sort_order)+'" required></div><div class="field-row"><div class="field"><label>Alt text (English)</label><input class="input" name="alt_en" maxlength="250" value="'+safeText(m.alt_en||"")+'" required></div><div class="field"><label>Alt text (Russian)</label><input class="input" name="alt_ru" maxlength="250" value="'+safeText(m.alt_ru||"")+'" required></div></div><div class="field-row"><div class="field"><label>Caption (English)</label><input class="input" name="caption_en" maxlength="500" value="'+safeText(m.caption_en||"")+'"></div><div class="field"><label>Caption (Russian)</label><input class="input" name="caption_ru" maxlength="500" value="'+safeText(m.caption_ru||"")+'"></div></div><label><input type="checkbox" name="is_cover" value="true" '+(m.is_cover?"checked":"")+'> Event cover</label><div class="toolbar"><button class="btn btn-ghost btn-small" type="submit">Save photo details</button><button class="btn btn-ghost btn-small" type="button" data-action="event-media-delete" data-id="'+safeText(m.id)+'">Remove</button></div></form></article>').join("");
  return pageHead("EVENT MEDIA","Event photos","Manage event cover images and photo galleries. Images are stored privately and served through Cloudflare.")+'<article class="glass panel"><div class="field"><label>Choose event</label><select class="select" id="event-media-event">'+eventOptions+'</select></div><button class="btn btn-ghost btn-small" data-action="load-event-media" '+(!selected?"disabled":"")+'>Load gallery</button></article>'+(selected?'<form class="glass panel" data-form="event-media-upload" data-event-id="'+safeText(selected)+'"><h3>Upload photos</h3><div class="field"><label>Image (JPEG, PNG or WebP · up to 10 MB)</label><input class="input" type="file" name="file" accept="image/jpeg,image/png,image/webp" required></div><div class="field-row"><div class="field"><label>Accessibility description (English)</label><input class="input" name="alt_en" maxlength="250" required></div><div class="field"><label>Описание изображения (Русский)</label><input class="input" name="alt_ru" maxlength="250" required></div></div><div class="field-row"><div class="field"><label>Caption (English)</label><input class="input" name="caption_en" maxlength="500"></div><div class="field"><label>Подпись (Русский)</label><input class="input" name="caption_ru" maxlength="500"></div></div><label><input type="checkbox" name="is_cover" value="true"> Set as event cover</label><p class="tiny">Maximum 20 images per event. Draft event photos are private to authorized event managers.</p><button class="btn btn-primary" type="submit">Upload photo</button></form>':"")+'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">'+(cards||'<div class="glass panel">No photos loaded for this event yet.</div>')+'</div>';
 }
 if(path==="/admin/storage"){
  if(!hasWebRole("super_admin"))return emptyPanel("Super Admin permission required.");
  const backupId=state.storageBackupId||"";
  const output=state.storageOutput?'<pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:320px;overflow:auto;padding:14px;border-radius:12px;background:var(--panel);font-size:11px">'+safeText(state.storageOutput)+'</pre>':"";
  return pageHead("PRODUCTION OPERATIONS","Storage & encrypted backups","Private Backblaze B2 storage, authenticated file lifecycle tests and encrypted database recovery.")+
   '<div class="stack"><article class="glass panel"><div class="panel-head"><h3>Complete storage acceptance</h3><span class="badge warning">Super Admin only</span></div><p class="muted">Runs a temporary B2 provider PUT/HEAD/GET/DELETE check; creates an authenticated test image, downloads and deletes it; creates an encrypted production D1 backup; verifies its integrity; then restores it into the isolated DB_RESTORE_TEST database.</p><p class="tiny">The backup contains production account and event data and is retained encrypted in the private B2 bucket. The restore step does not modify production D1. The test image is deleted at the end.</p><button class="btn btn-primary" data-action="storage-full-acceptance" '+(state.storageBusy?"disabled":"")+'>Run all storage and backup checks</button></article>'+
   '<div class="split"><article class="glass panel"><h3>Run individual checks</h3><div class="stack"><button class="btn btn-ghost" data-action="storage-provider-check" '+(state.storageBusy?"disabled":"")+'>B2 provider round-trip</button><button class="btn btn-ghost" data-action="storage-create-backup" '+(state.storageBusy?"disabled":"")+'>Create encrypted backup</button><label for="storage-backup-id">Backup ID</label><input id="storage-backup-id" class="input" style="width:100%" value="'+safeText(backupId)+'" placeholder="Backup UUID" autocomplete="off"><div class="toolbar"><button class="btn btn-ghost btn-small" data-action="storage-verify-backup" '+(state.storageBusy?"disabled":"")+'>Verify</button><button class="btn btn-ghost btn-small" data-action="storage-restore-test" '+(state.storageBusy?"disabled":"")+'>Restore rehearsal</button></div></div></article><article class="glass panel"><h3>Production safety</h3><p class="muted">The API uses the authenticated account session. B2 keys stay in Cloudflare Worker secrets. Files are private by default, and D1 stores metadata only.</p><p class="muted">R2 is not used. Restore tests use only the isolated rehearsal database.</p><p class="tiny">Save the recovery key offline, separately from Cloudflare and B2. Without that key, an encrypted archive cannot be recovered.</p></article></div>'+output+'</div>';
 }
 if(path==="/admin"){
  return '<div class="stats">'+statCard(t("totalEvents"),String(summary.events??0),"Active and draft, excluding archived","◫")+statCard(t("registrationsCount"),String(summary.registrations??0),"All saved registrations","▤")+statCard(t("checkedIn"),String(summary.checkedIn??0),"Server-verified attendance records","✓")+statCard(t("volunteersCount"),String(summary.volunteers??0),"Accounts assigned to volunteer roles","♙")+'</div><div class="split"><div class="glass panel"><div class="panel-head"><h3>'+t("manageEvents")+'</h3><a class="text-link" href="/admin/events" data-route="/admin/events">View all →</a></div>'+(state.adminEvents||[]).slice(0,6).map(e=>'<div class="list-item"><div class="list-main"><b>'+safeText(e.title_en||e.name)+'</b><span>'+displayDate(e.event_date)+' · '+safeText(e.event_time||"")+'</span></div>'+liveStatus(e.status)+'</div>').join("")+((state.adminEvents||[]).length?"":emptyPanel("No events have been created yet."))+'</div><div class="glass panel"><h3>Administration</h3><a class="side-link" href="/admin/events/new" data-route="/admin/events/new">＋ Create event</a><a class="side-link" href="/admin/registrations" data-route="/admin/registrations">Review registrations</a><a class="side-link" href="/admin/team" data-route="/admin/team">Manage roles</a><a class="side-link" href="/admin/attendance" data-route="/admin/attendance">Attendance log</a><a class="side-link" href="/admin/communications" data-route="/admin/communications">Publish announcement</a></div></div>';
 }
 if(path==="/admin/events/new")return eventEditorForm(null);
 const editMatch=path.match(/^\/admin\/events\/edit\/(\d+)$/);
 if(editMatch){
  const event=(state.adminEvents||[]).find(e=>String(e.id)===editMatch[1]);
  return event?eventEditorForm(event):emptyPanel("Event not found in the current administrator event list.");
 }
 if(path==="/admin/events"){
  const canApproveEvent=hasWebRole("super_admin");
  const rows=(state.adminEvents||[]).map(e=>{
   const approval=e.approval_status||"draft";
   const submit=e.status==="draft"&&approval!=="submitted"&&approval!=="approved"?'<button class="action-link" data-action="submit-event-approval" data-id="'+safeText(e.id)+'">Submit for approval</button>':"";
   const decide=e.status==="draft"&&approval==="submitted"&&canApproveEvent?'<button class="action-link" data-action="approve-event" data-id="'+safeText(e.id)+'">Approve</button> <button class="action-link" data-action="reject-event" data-id="'+safeText(e.id)+'">Reject</button>':"";
   const awaiting=e.status==="draft"&&approval==="submitted"&&!canApproveEvent?(state.lang==="en"?"Awaiting Super Admin approval":"Ожидает утверждения Супер-администратором"):"";
   const publish=e.status==="draft"&&approval==="approved"?'<button class="action-link" data-action="publish-event" data-id="'+safeText(e.id)+'">Publish</button>':"";
   const archive=e.status!=="archived"?'<button class="action-link" data-action="archive-event" data-id="'+safeText(e.id)+'">Archive</button>':"";
   const stateText=e.status==="draft"?(approval==="submitted"?(state.lang==="en"?"Draft · Awaiting approval":"Черновик · ожидает утверждения"):approval==="approved"?(state.lang==="en"?"Draft · Approved":"Черновик · утверждён"):approval==="rejected"?(state.lang==="en"?"Draft · Rejected":"Черновик · отклонён"):(state.lang==="en"?"Draft":"Черновик")):e.status==="active"&&approval==="reapproval_required"?(state.lang==="en"?"Published · review required":"Опубликовано · требуется проверка"):safeText(e.status);
   const actions='<a class="action-link" href="/admin/events/edit/'+e.id+'" data-route="/admin/events/edit/'+e.id+'">Edit</a> '+submit+decide+awaiting+publish+archive;
   return [safeText(e.title_en||e.name),displayDate(e.event_date),safeText(e.category||""),e.capacity==null?"Unlimited":String(e.capacity),safeText(stateText),actions];
  });
  return pageHead(t("manageEvents").toUpperCase(),t("manageEvents"),state.lang==="en"?"Create and edit events, submit drafts for Super Admin approval, then publish approved events.":"Создавайте и редактируйте события, отправляйте черновики Супер-администратору на утверждение и публикуйте одобренные события.",'<a class="btn btn-primary btn-small" href="/admin/events/new" data-route="/admin/events/new">＋ Create event</a>')+'<div class="glass panel">'+(rows.length?table([t("event"),t("tableDate"),t("category"),t("capacity"),t("tableState"),t("action")],rows):emptyPanel("No events have been created yet."))+'</div>';
 }
 if(path==="/admin/registrations"){
  const query=String(state.adminRegistrationQuery||"").trim().toLowerCase(),statusFilter=String(state.adminRegistrationStatus||"");
  const filtered=(state.adminRegistrations||[]).filter(r=>{const haystack=[registrationName(r),r.email||"",registrationEventName(r),JSON.stringify(r.form_data||{})].join(" ").toLowerCase();return (!query||haystack.includes(query))&&(!statusFilter||r.status===statusFilter);});
  const rows=filtered.map(r=>{
   const actions=r.status==="pending"||r.status==="waitlisted"?'<button class="action-link" data-action="registration-decision" data-decision="approve" data-id="'+safeText(r.id)+'">Approve</button> <button class="action-link" data-action="registration-decision" data-decision="reject" data-id="'+safeText(r.id)+'">Reject</button>':r.status==="approved"?'<button class="action-link" data-action="reissue-pass" data-id="'+safeText(r.id)+'">Reissue pass</button> <button class="action-link" data-action="reset-all-attendance" data-id="'+safeText(r.id)+'">Reset all scans</button> <button class="action-link" data-action="revoke-pass" data-id="'+safeText(r.id)+'">Revoke pass</button>':"—";
   return [safeText(registrationName(r)),safeText(r.email||""),safeText(registrationEventName(r)),displayDate(r.event_date),liveStatus(r.status),actions];
  });
  return pageHead(t("adminRegistrations").toUpperCase(),t("adminRegistrations"),"Review real registration records, issue QR passes, reissue or revoke an approved pass.",'<button class="btn btn-ghost btn-small" data-action="export-admin">Export all CSV</button>')+'<form class="glass panel" data-form="admin-registration-filter" style="margin-bottom:14px"><div class="field-row"><div class="field"><label>Search name, email or event</label><input class="input" name="query" type="search" value="'+safeText(state.adminRegistrationQuery||"")+'" placeholder="Search registrations"></div><div class="field"><label>Registration status</label><select class="select" name="status"><option value="">All statuses</option>'+["pending","approved","waitlisted","rejected","cancelled"].map(x=>'<option value="'+x+'" '+(statusFilter===x?"selected":"")+' >'+safeText(statusLabel(x))+'</option>').join("")+'</select></div></div><button class="btn btn-primary btn-small" type="submit">Apply filters</button><span class="tiny" style="margin-left:10px">'+filtered.length+' matching records</span></form><div class="glass panel">'+(rows.length?table([t("tableName"),t("email"),t("event"),t("tableDate"),t("status"),t("action")],rows):emptyPanel("No registrations match these filters."))+'</div>';
 }
 if(path==="/admin/tickets"){
  const selected=String(state.ticketEventId||state.adminEvents?.[0]?.id||"");
  const eventOptions=(state.adminEvents||[]).map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===selected?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+' · '+safeText(e.event_date||"")+'</option>').join("");
  const types=Array.isArray(state.adminTicketTypes)?state.adminTicketTypes:[];
  const rows=types.map(t=>[safeText(t.name),safeText(t.description||"—"),(Number(t.price_minor||0)/100).toFixed(2)+" "+safeText(t.currency||""),t.quantity==null?"Unlimited":safeText(t.quantity),t.active?"Active":"Inactive",safeText(t.sales_start||"—")+" → "+safeText(t.sales_end||"—")]);
  return pageHead("EVENT INVENTORY","Ticket types","Configure ticket options for an event. Creating a ticket type does not publish the event or issue tickets.")+
   '<div class="glass panel"><form data-form="ticket-event-filter" class="field-row"><div class="field"><label>Event</label><select class="select" name="eventId" required>'+(eventOptions||'<option value="">No events available</option>')+'</select></div><div class="field" style="align-self:end"><button class="btn btn-ghost" type="submit">Load ticket types</button></div></form></div>'+
   (selected?'<div class="glass panel"><h3>Create ticket type</h3><form data-form="ticket-type"><input type="hidden" name="eventId" value="'+safeText(selected)+'"><div class="field-row"><div class="field"><label>Ticket name</label><input class="input" name="name" required minlength="2" maxlength="100" placeholder="General admission"></div><div class="field"><label>Description</label><input class="input" name="description" maxlength="500" placeholder="Optional details"></div></div><div class="field-row"><div class="field"><label>Price (major currency units)</label><input class="input" name="price" type="number" min="0" step="0.01" value="0" required></div><div class="field"><label>Currency</label><input class="input" name="currency" value="RUB" minlength="3" maxlength="3" required></div><div class="field"><label>Quantity (blank = unlimited)</label><input class="input" name="quantity" type="number" min="0" step="1"></div></div><div class="notice">Prices are stored in minor units. Blank quantity means unlimited inventory. Online payment is not configured.</div><button class="btn btn-primary" type="submit">Create ticket type</button></form></div>':emptyPanel("Create an event before configuring tickets."))+
   '<div class="glass panel"><h3>Configured ticket types</h3>'+(rows.length?table(["Name","Description","Price","Quantity","Status","Sales window"],rows):emptyPanel("No ticket types are configured for this event."))+'</div>';
 }
 if(path==="/admin/team"){
  const canManageAdminRoles=hasWebRole("super_admin");
  const adminRoleOption=canManageAdminRoles?'<option value="admin">Administrator</option>':"";
  const eventOptions=(state.adminEvents||[]).map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.title_en||e.name)+'</option>').join("");
  const grantPermissionOptions=[
   ["attendance.view","View attendance"],
   ["qr.entry","QR entry check-in"],
   ["qr.proof","QR proof check-in"],
   ["qr.exit","QR exit check-in"],
  ];
  const defaultVolunteerExpiry=new Date(Date.now()+30*86400000);
  const defaultVolunteerExpiryLocal=new Date(defaultVolunteerExpiry.getTime()-defaultVolunteerExpiry.getTimezoneOffset()*60000).toISOString().slice(0,16);
  const grantFields='<fieldset class="field"><legend>Volunteer permissions</legend><div class="stack">'+grantPermissionOptions.map(([key,label])=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" checked><span><b>'+label+'</b></span></label>').join("")+'</div></fieldset><div class="field"><label>Assignment starts (optional)</label><input class="input" type="datetime-local" name="startsAt"></div><div class="field"><label>Assignment expires</label><input class="input" type="datetime-local" name="expiresAt" value="'+defaultVolunteerExpiryLocal+'" required><p class="tiny">Default is 30 days. The assignment never becomes permanent by accident.</p></div>';
  const form='<form class="glass panel" data-form="staff-invitation"><h3>Invite event staff</h3><div class="field"><label>Staff email</label><input class="input" type="email" name="email" required maxlength="254"></div><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Role</label><select class="select" name="role"><option value="volunteer">Volunteer</option></select></div>'+grantFields+'<button class="btn btn-primary" type="submit">Create invitation</button><p class="tiny">A single-use invitation token is generated for the specified email and expires after seven days. The recipient must sign in with that email to accept.</p></form><form class="glass panel" data-form="role-assignment"><h3>Assign an existing active account</h3><div class="field"><label>Account email</label><input class="input" type="email" name="email" required></div><div class="field"><label>Role</label><select class="select" name="role"><option value="volunteer">Volunteer</option>'+adminRoleOption+'</select></div><div class="field"><label>Event (required for Volunteer; Admin is platform-wide)</label><select class="select" name="eventId"><option value="">Select event</option>'+eventOptions+'</select></div>'+grantFields+'<button class="btn btn-primary" type="submit">Assign role</button></form>'+(state.staffInvitation?'<div class="notice success"><b>Invitation created</b><p>Send this one-time token to '+safeText(state.staffInvitation.email)+':</p><code>'+safeText(state.staffInvitation.token)+'</code><p><button class="btn btn-ghost btn-small" data-action="copy-transfer-token" data-token="'+safeText(state.staffInvitation.token)+'">Copy invitation token</button> <a class="text-link" href="/invite" data-route="/invite">Open acceptance screen</a></p><p class="tiny">Delivery is manual because the deployed API currently returns a secure token and does not send staff invitation emails.</p></div>':"");
  const teamVolunteers=(state.adminRoles||[]).filter(r=>r.role==="volunteer"&&r.active!==0);
  const teamVolunteerOptions=teamVolunteers.map(v=>'<option value="'+safeText(v.account_id)+'">'+safeText(v.full_name||v.email||v.account_id)+' · '+safeText(v.event_name||("Event #"+v.event_id))+'</option>').join("");
  const loadPermissions='<div class="glass panel"><h3>Volunteer access</h3><p class="tiny">Review and manage the event-scoped permissions of an assigned Volunteer. Changes are audited and must have an expiry.</p><form data-form="volunteer-permissions-load"><div class="field"><label>Event</label><select class="select" name="eventId" required><option value="">Select event</option>'+eventOptions+'</select></div><div class="field"><label>Assigned Volunteer</label><select class="select" name="volunteerAccountId" required><option value="">Select Volunteer</option>'+teamVolunteerOptions+'</select></div><button class="btn btn-ghost" type="submit" '+(!teamVolunteers.length?"disabled":"")+'>Load current access</button></form></div>';
  const permissionEditor=state.volunteerPermissionEditor;
  const toDateTimeLocal=value=>{if(!value)return "";const date=new Date(value);return Number.isNaN(date.getTime())?"":new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);};
  const permissionDefinitions=[
   ["attendance.view","View attendance","View attendee names and verified check-in records for this event."],
   ["qr.entry","QR entry check-in","Verify and record entry checkpoint scans."],
   ["qr.proof","QR proof check-in","Verify and record proof/storage checkpoint scans."],
   ["qr.exit","QR exit check-in","Verify and record exit checkpoint scans."],
  ];
  const currentPermissions=permissionEditor?.permissions||[];
  const savePermissions=permissionEditor?'<div class="glass panel"><div class="panel-head"><h3>Access for '+safeText(permissionEditor.staff.full_name||permissionEditor.staff.email)+'</h3><span class="badge">Event #'+safeText(permissionEditor.eventId)+'</span></div><form data-form="volunteer-permissions-save"><input type="hidden" name="eventId" value="'+safeText(permissionEditor.eventId)+'"><input type="hidden" name="volunteerAccountId" value="'+safeText(permissionEditor.accountId)+'"><div class="stack">'+permissionDefinitions.map(([key,label,description])=>'<label class="check-row"><input type="checkbox" name="permissions" value="'+key+'" '+(currentPermissions.includes(key)?"checked":"")+'><span><b>'+label+'</b><small>'+description+'</small></span></label>').join("")+'</div><div class="field"><label>Assignment starts (optional; blank means immediately)</label><input class="input" type="datetime-local" name="startsAt" value="'+toDateTimeLocal(permissionEditor.staff.starts_at)+'"></div><div class="field"><label>Assignment expires (required)</label><input class="input" type="datetime-local" name="expiresAt" value="'+toDateTimeLocal(permissionEditor.staff.expires_at)+'" required></div><div class="field"><label>Reason for change</label><textarea class="textarea" name="reason" minlength="5" maxlength="300" required placeholder="Explain the event duty or access review reason"></textarea></div><p class="tiny">Start may be immediate or scheduled. Expiry is required and limited to 366 days. Unchecked permissions are removed.</p><button class="btn btn-primary" type="submit">Save Volunteer access</button></form></div>':"";
  const rows=(state.adminRoles||[]).map(r=>[safeText(r.email||""),safeText(r.role),safeText(r.event_name||"Platform-wide"),liveStatus("active"),(r.role==="admin"||r.role==="super_admin")&&!canManageAdminRoles?'<span class="tiny">Protected</span>':'<button class="action-link" data-action="revoke-role" data-id="'+safeText(r.id)+'">Revoke</button>']);
  return pageHead(t("team").toUpperCase(),t("team"),"Invite staff members, assign existing accounts and revoke event-scoped permissions.")+'<div class="split"><div>'+form+'</div><div class="glass panel">'+(rows.length?table([t("email"),t("tableRole"),t("event"),t("tableState"),t("action")],rows):emptyPanel("No active staff role grants are present."))+'</div></div>'+loadPermissions+savePermissions;
 }
 if(path==="/admin/communications"){
  const eventOptions=(state.adminEvents||[]).map(e=>'<option value="'+safeText(e.id)+'">'+safeText(e.title_en||e.name)+'</option>').join("");
  const form='<form class="glass panel" data-form="announcement"><h3>Public announcement</h3><div class="field"><label>Event (optional)</label><select class="select" name="eventId"><option value="">All visitors</option>'+eventOptions+'</select></div><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="title_en" required maxlength="160"></div><div class="field"><label>Title (Russian)</label><input class="input" name="title_ru" maxlength="160"></div></div><div class="field-row"><div class="field"><label>Message (English)</label><textarea class="textarea" name="body_en" required maxlength="5000"></textarea></div><div class="field"><label>Message (Russian)</label><textarea class="textarea" name="body_ru" maxlength="5000"></textarea></div></div><button class="btn btn-primary" type="submit">Publish announcement</button><p class="tiny">This publishes information for all visitors. Use the targeted campaign below for selected account audiences.</p></form>';
  const targeted='<form class="glass panel" data-form="targeted-announcement"><h3>Targeted community announcement</h3><div class="field"><label>Audience</label><select class="select" name="audience"><option value="participants">Registered participants</option><option value="volunteers">Event volunteers</option><option value="all">All active accounts</option></select></div><div class="field"><label>Event scope (optional)</label><select class="select" name="eventId"><option value="">All matching events</option>'+eventOptions+'</select></div><div class="field-row"><div class="field"><label>Title (English)</label><input class="input" name="title_en" required maxlength="160"></div><div class="field"><label>Title (Russian)</label><input class="input" name="title_ru" required maxlength="160"></div></div><div class="field-row"><div class="field"><label>Message (English)</label><textarea class="textarea" name="body_en" required maxlength="3000"></textarea></div><div class="field"><label>Message (Russian)</label><textarea class="textarea" name="body_ru" required maxlength="3000"></textarea></div></div><button class="btn btn-primary" type="submit">Queue in-app + email</button><p class="tiny">Sends localized in-app notifications and queues Maileroo email for up to 500 matching accounts. Recipient notification preferences are respected; email delivery is retried automatically.</p></form>';
  const notices=(state.adminAnnouncements||[]).map(a=>'<article class="list-item"><div class="list-main"><b>'+safeText(a.title_en)+'</b><span>'+displayDateTime(a.created_at)+' · '+safeText(a.event_name||"Public")+'</span></div></article>').join("");
  const campaignHistory=(state.targetedAnnouncements||[]).map(a=>'<article class="list-item"><div class="list-main"><b>'+safeText(a.title_en||"Targeted announcement")+'</b><span>'+safeText(a.audience)+' · '+displayDateTime(a.created_at)+' · '+safeText(a.recipient_count)+' recipients</span><span>Email: '+safeText(a.email_sent||0)+' sent · '+safeText(a.email_pending||0)+' queued · '+safeText(a.email_failed||0)+' failed · '+safeText(a.email_skipped||0)+' skipped</span></div></article>').join("");
  return pageHead(t("communications").toUpperCase(),t("communications"),"Publish public updates or targeted bilingual campaigns with delivery tracking.")+'<div class="stack"><div class="split"><div>'+form+targeted+'</div><div class="glass panel"><h3>Published announcements</h3>'+(notices||emptyPanel("No announcements have been published."))+'</div></div><section class="glass panel"><h3>Targeted campaign delivery history</h3>'+(campaignHistory||emptyPanel("No targeted campaigns have been sent."))+'</section></div>';
 }
 if(path==="/admin/attendance"){
  const summary=state.adminAttendanceSummary,events=state.adminEvents||[],selectedEvent=String(state.adminAttendanceEventId||""),selectedCheckpoint=String(state.adminAttendanceCheckpoint||"");
  const eventOptions='<option value="">All events</option>'+events.map(e=>'<option value="'+safeText(e.id)+'" '+(String(e.id)===selectedEvent?"selected":"")+'>'+safeText(e.title_en||e.name||("Event #"+e.id))+'</option>').join("");
  const checkpointOptions=["","entry","proof","exit"].map(v=>'<option value="'+v+'" '+(v===selectedCheckpoint?"selected":"")+'>'+(v?v.charAt(0).toUpperCase()+v.slice(1):"All checkpoints")+'</option>').join("");
  const summaryCards=summary?'<div class="stats">'+statCard("Approved registrations",String(summary.registered??0),"Expected participants for this event","▤")+statCard("Total scans",String(summary.totalScans??0),"All enabled checkpoints","✓")+statCard("Entry",String(summary.checkpoints?.entry??0),"Entry scans","⇥")+statCard("Proof / Exit",String(summary.checkpoints?.proof??0)+" / "+String(summary.checkpoints?.exit??0),"Proof and exit scans","⇤")+'</div>':"";
  const rows=(state.adminAttendance||[]).map(a=>[safeText(a.full_name||a.email||"Participant"),safeText(a.event_title||("Event #"+a.event_id)),safeText(a.pass_code||"—"),safeText(a.checkpoint),displayDateTime(a.scanned_at),'<button class="btn btn-danger btn-small" data-action="reset-attendance" data-registration-id="'+safeText(a.registration_id||"")+'" data-checkpoint="'+safeText(a.checkpoint||"")+'">Reset everything</button>']);
  const helpResults=state.helpDeskError?'<div class="notice error">'+safeText(state.helpDeskError)+'</div>':Array.isArray(state.helpDeskResults)?(state.helpDeskResults.length?state.helpDeskResults.map(r=>{
   const cps=Array.isArray(r.checkpoints)?r.checkpoints:[];
   const actions=(r.status==="approved"?'<button class="action-link" data-action="reissue-pass" data-id="'+safeText(r.id)+'">Reissue pass</button> ':"")+(cps.length?'<button class="action-link" data-action="reset-all-attendance" data-id="'+safeText(r.id)+'">Reset all scans</button> ':"")+cps.map(cp=>'<button class="action-link" data-action="reset-attendance" data-registration-id="'+safeText(r.id)+'" data-checkpoint="'+safeText(cp)+'">Reset '+safeText(cp)+'</button>').join(" ");
   return '<div class="list-item"><div class="list-main"><b>'+safeText(r.full_name||r.email||"Participant")+'</b><span>'+safeText(r.email||"")+(r.phone?' · '+safeText(r.phone):"")+' · '+safeText(r.event_title||("Event #"+r.event_id))+'</span><span class="tiny">Pass '+safeText(r.pass_code||"—")+' · '+safeText(r.status)+(cps.length?' · Scans: '+safeText(cps.join(", ")):" · No scans")+'</span></div><div class="toolbar">'+(actions||"<span class=\"tiny\">No actions</span>")+'</div></div>';
  }).join(""):emptyPanel("No registrations match this lookup.")):"";
  const pageTools='<button class="btn btn-ghost btn-small" data-action="export-attendance">Export CSV</button><button class="btn btn-primary btn-small" data-action="print-attendance">Print backup list</button>';
  const filterForm='<form class="glass panel" data-form="admin-attendance-filter" style="margin-bottom:14px"><div class="field-row"><div class="field"><label>Event</label><select class="select" name="eventId">'+eventOptions+'</select></div><div class="field"><label>Checkpoint</label><select class="select" name="checkpoint">'+checkpointOptions+'</select></div><div class="field"><label>Search participant or pass code</label><input class="input" name="q" type="search" value="'+safeText(state.adminAttendanceQuery||"")+'" placeholder="Name, email or H5 code"></div></div><button class="btn btn-primary btn-small" type="submit">Apply filters</button></form>';
  const helpForm='<section class="glass panel" style="margin-bottom:14px"><h3>Help desk lookup</h3><p class="tiny">Find one registration by name, email, phone, pass code or registration ID. Then reissue the pass or reset a wrong scan.</p><form data-form="admin-help-desk"><div class="field-row"><div class="field"><label>Participant or pass search</label><input class="input" name="q" type="search" value="'+safeText(state.helpDeskQuery||"")+'" placeholder="Name, email, phone or H5-..." required minlength="2" maxlength="100"></div><div class="field" style="align-self:end"><button class="btn btn-primary" type="submit">Look up participant</button></div></div></form><div style="margin-top:12px">'+helpResults+'</div></section>';
  return pageHead(t("attendance").toUpperCase(),t("attendance"),"Live check-in dashboard and attendance records. Reset clears a wrong scan for one registration and checkpoint, including related offline scan records.",pageTools)+summaryCards+filterForm+helpForm+'<div class="glass panel">'+(rows.length?table([t("tableName"),t("event"),t("passCode"),"Checkpoint","Scanned at","Actions"],rows):emptyPanel("No check-ins match these filters."))+'</div>';
 }
 if(path==="/admin/audit"){
  const rows=(state.adminAudit||[]).map(a=>[safeText(a.full_name||a.email||"Administrator"),safeText(a.action),safeText((a.target_type||"")+" #"+(a.target_id||"")),safeText(JSON.stringify(a.details||{})),displayDateTime(a.created_at)]);
  const actions=[...new Set((state.adminAudit||[]).map(a=>String(a.action||"")).filter(Boolean))].sort();
  const filter='<form class="glass panel" data-form="admin-audit-filter" style="margin-bottom:14px"><div class="field-row"><div class="field"><label>Search actor, action, target or details</label><input class="input" name="q" type="search" value="'+safeText(state.adminAuditQuery||"")+'" placeholder="Search audit log"></div><div class="field"><label>Action</label><select class="select" name="action"><option value="">All actions</option>'+actions.map(action=>'<option value="'+safeText(action)+'" '+(state.adminAuditAction===action?"selected":"")+'>'+safeText(action)+'</option>').join("")+'</select></div></div><button class="btn btn-primary btn-small" type="submit">Apply filters</button></form>';
  return pageHead("ADMINISTRATION","Audit log","Recent administrator and system actions recorded by the production API.",'<button class="btn btn-ghost btn-small" data-action="export-audit">Export CSV</button>')+filter+'<div class="glass panel">'+(rows.length?table(["Actor","Action","Target","Details","Date"],rows):emptyPanel("No audit entries match these filters."))+'</div>';
 }
 if(path==="/admin/payments"){
  return pageHead(t("adminPayments").toUpperCase(),t("adminPayments"),"Payment processing is not currently configured.")+'<div class="notice warning">No payment provider credentials or webhook configuration are installed. Online payments, refunds and transaction records are disabled; the website will not claim a payment succeeded.</div>';
 }
 if(path==="/admin/analytics"){
  const a=state.adminAnalytics||{},r=a.registrations||{},statusRows=(a.byStatus||[]).map(x=>[safeText(x.status),String(x.total)]),attendanceRows=(a.attendance||[]).map(x=>[safeText(x.checkpoint),String(x.scans)]),dayRows=(a.byDay||[]).map(x=>[displayDate(x.day),String(x.total)]);
  return pageHead(t("analytics").toUpperCase(),"Production analytics","Live counts and daily registration trends from the Cloudflare database.",'<button class="btn btn-ghost btn-small" data-action="export-analytics">Export Excel-compatible CSV</button><button class="btn btn-primary btn-small" data-action="print-analytics">Print / Save PDF</button>')+'<div class="stats">'+statCard("Registrations",String(r.total??0),"All event registrations","▤")+statCard("Unique participants",String(r.participants??0),"Distinct account IDs","♙")+statCard("Attendance scans",String((a.attendance||[]).reduce((n,x)=>n+Number(x.scans||0),0)),"Server-verified scans","✓")+statCard("Status groups",String((a.byStatus||[]).length),"Registration status categories","◷")+'</div><div class="split"><section class="glass panel"><h3>Registration status</h3>'+(statusRows.length?table(["Status","Total"],statusRows):emptyPanel("No registration records are available."))+'</section><section class="glass panel"><h3>Attendance checkpoints</h3>'+(attendanceRows.length?table(["Checkpoint","Scans"],attendanceRows):emptyPanel("No attendance scans are available."))+'</section></div><section class="glass panel"><h3>Registrations by day</h3>'+(dayRows.length?table(["Date","Registrations"],dayRows):emptyPanel("Daily registration history will appear here once registrations are submitted."))+'</section>';
 }
 return pageHead(t("workspace"),t("workspace"),"This workspace feature is not enabled for production data.")+'<div class="notice warning">This feature is not connected to a production API. No sample records or simulated actions are displayed.</div>';
}

Object.assign(core.lazy, {
 workspaceNavCompactLabel, roleSidebar, workspaceScannerShortcut, workspaceLayout, loadWorkspaceData, renderSuperAdminControlCentre, renderWorkspace, renderGuestSupport, passCategoryClass, passLocalDateKey, passEventTimestamp, passStoredTimestamp, passEventStartTimestamp, passEventEndTimestamp, passTemplateData, passEventTitle, passCountLabel, passValidity, passQrSource, passBackgroundStyle, renderPassQrOverlay, passCardHtml, workspaceParticipant, scannerPage, workspaceVolunteer, workspaceOrganizer, eventEditorForm, renderAdminSupport, passTemplatePreviewHtml, passTemplatePreviewValues, updatePassTemplatePreview, renderPassTemplateAdmin, workspaceAdmin
});
})(window.EventHubCore);
