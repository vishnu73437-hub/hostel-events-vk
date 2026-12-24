const API="https://eventhub-web-api.ksmu.workers.dev";
const MODEL_LABEL="Cloudflare Workers AI · GLM-4.7-Flash";
const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const token=()=>{try{return sessionStorage.getItem("eventhub-access-token")||"";}catch{return "";}};
const state={tab:"overview",status:null,platformOverview:null,intelligence:null,conversations:[],conversationId:"",messages:[],approvals:[],loading:false,error:""};
function requestOwnerMfaCode(){
 return new Promise(resolve=>{
  const overlay=document.createElement("div");
  overlay.setAttribute("role","presentation");
  overlay.style.cssText="position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:rgba(5,6,12,.78);backdrop-filter:blur(5px)";
  overlay.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="eh-owner-mfa-title" style="width:min(100%,420px);box-sizing:border-box;padding:22px;border:1px solid rgba(160,145,220,.45);border-radius:18px;background:#24232d;color:#f5f2fb;box-shadow:0 24px 80px rgba(0,0,0,.5)"><h3 id="eh-owner-mfa-title" style="margin:0 0 8px;color:#fff">Verify it’s you</h3><p style="color:#c9c4d2;line-height:1.5;margin:0 0 16px">Enter the current 6-digit authenticator code, or an unused recovery code, to change this sensitive AI setting.</p><form id="eh-owner-mfa-form"><label for="eh-owner-mfa-code" style="display:block;margin-bottom:7px;color:#eee">Authenticator or recovery code</label><input id="eh-owner-mfa-code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" required maxlength="32" style="box-sizing:border-box;width:100%;min-height:50px;padding:12px;border:1px solid #777184;border-radius:10px;background:#17161e;color:#fff;font-size:18px;letter-spacing:2px"><div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:18px"><button type="button" data-mfa-cancel style="min-height:44px;padding:9px 16px;border:1px solid #777184;border-radius:10px;background:transparent;color:#eee">Cancel</button><button type="submit" style="min-height:44px;padding:9px 18px;border:0;border-radius:10px;background:#d9d4e8;color:#191722;font-weight:700">Verify and continue</button></div></form></section>';
  const finish=value=>{overlay.remove();resolve(value);};
  overlay.addEventListener("click",event=>{if(event.target===overlay)finish(null);});
  overlay.querySelector("[data-mfa-cancel]").addEventListener("click",()=>finish(null));
  overlay.querySelector("form").addEventListener("submit",event=>{event.preventDefault();const value=String(new FormData(event.currentTarget).get("code")||"").trim();if(value)finish(value);});
  document.body.appendChild(overlay);
  const input=overlay.querySelector("input");input.focus();
 });
}
async function request(path,options={},retry=false){
 const headers={"Accept":"application/json",...(options.body?{"Content-Type":"application/json"}:{}),...(token()?{"Authorization":"Bearer "+token()}:{} )};
 const controller=new AbortController();
 const timeout=window.setTimeout(()=>controller.abort(),12000);
 let response,payload;
 try{
  response=await fetch(API+path,{method:options.method||"GET",headers,...(options.body?{body:JSON.stringify(options.body)}:{}),cache:"no-store",signal:controller.signal});
  payload=await response.json().catch(()=>({ok:false,message:"Invalid server response."}));
 }catch(error){
  if(error?.name==="AbortError")throw new Error("Super Admin service timed out after 12 seconds. Check your connection and retry.");
  throw new Error(error?.message||"Super Admin service is unreachable.");
 }finally{window.clearTimeout(timeout);}
 if(response.status===428&&payload.code==="MFA_STEP_UP_REQUIRED"&&!retry){
  const challenge=await request("/auth/mfa/step-up/start",{method:"POST",body:{}});
  const code=await requestOwnerMfaCode();
  if(!code)throw new Error("MFA verification cancelled. No change was made.");
  await request("/auth/mfa/step-up/verify",{method:"POST",body:{challengeToken:challenge.challengeToken,code}});
  return request(path,options,true);
 }
 if(!response.ok||payload.ok===false)throw new Error(payload.message||"Request failed ("+response.status+").");
 return payload;
}
function money(value){return "$"+Number(value||0).toFixed(4);}
function shell(){
 return '<section class="glass panel eventhub-ai-panel" style="margin:22px 0;padding:22px;border:1px solid rgba(124,92,255,.35)">'+
 '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap"><div><div class="eyebrow">EVENTHUB · OWNER INTELLIGENCE</div><h2 style="margin:6px 0">Super Admin AI</h2><p class="muted" style="margin:0">Enterprise operational intelligence · '+MODEL_LABEL+'</p></div><span class="badge" id="eh-ai-state">Connecting…</span></div>'+
 '<nav class="toolbar" aria-label="Super Admin AI navigation" style="margin:18px 0;gap:8px;flex-wrap:wrap">'+
 [['overview','Overview'],['assistant','AI Assistant'],['security','Security'],['database','Database'],['analytics','Analytics'],['deployments','Deployments'],['backups','Backups'],['access','Access audit'],['approvals','Approval Centre'],['settings','AI Settings']].map(([key,label])=>'<button type="button" class="btn btn-small '+(state.tab===key?'btn-primary':'btn-ghost')+'" data-ai-tab="'+key+'">'+label+'</button>').join("")+'</nav>'+
 '<div id="eh-ai-content"><p class="muted" role="status" aria-live="polite">Loading owner-only AI services…</p></div>'+
 '<p class="tiny muted" style="margin:16px 0 0">AI suggestions are advisory. Approval does not execute a production action. EventHub core services and deterministic monitoring remain independent of AI.</p></section>';
}
function overview(){
 const s=state.status||{},u=s.usage||{},p=state.platformOverview||{},facts=p.platform?.facts||{};
 const readiness=s.ready?"Ready":s.emergencyShutdown?"Emergency shutdown active":!s.bindingAvailable?"AI binding unavailable":!s.enabled?"AI disabled":"Unavailable";
 return '<div class="stats">'+
 [['AI service',readiness,'Cloudflare Workers AI','✦'],['Daily Neurons',Number(u.todayNeurons||0).toLocaleString()+' / '+Number(s.dailyNeuronLimit||7000).toLocaleString(),'EventHub guard · free-first','◷'],['Free headroom',Math.max(0,Number(s.dailyNeuronLimit||7000)-Number(u.todayNeurons||0)-Number(u.reservedNeurons||0)).toLocaleString()+' Neurons','Pending reservations included','◫'],['Retention',String(s.retentionDays||90)+' days','Conversation and audit lifecycle','⌁']].map(([l,v,d,i])=>'<article class="stat glass"><div class="stat-label">'+l+'</div><div class="stat-value" style="font-size:20px">'+esc(v)+'</div><div class="stat-foot">'+esc(d)+'</div></article>').join("")+
 '</div><div class="stats" style="margin-top:14px">'+[['Active accounts',facts.accounts?.n],['Events',facts.events?.n],['Registrations',facts.registrations?.n],['Open alerts',p.alerts?.length]].map(([l,v])=>'<article class="stat glass"><span class="stat-label">'+l+'</span><div class="stat-value" style="font-size:20px">'+(v==null?'—':esc(v))+'</div></article>').join('')+'</div><div class="glass panel" style="margin-top:16px"><h3>Operational evidence</h3><p class="tiny muted">Source: '+esc(p.platform?.source||'not loaded')+' · Observed: '+esc(p.platform?.observedAt||'—')+'</p>'+(p.alerts?.length?p.alerts.map(a=>'<div class="list-item"><div class="list-main"><b>'+esc(a.title)+'</b><span>'+esc(a.message)+'</span></div><span class="badge">'+esc(a.severity)+'</span></div>').join(''):'<p class="muted">No open operational alerts returned.</p>')+'</div>';
}
function assistant(){
 return '<div class="split eh-ai-chat-layout">'+
 '<aside class="glass panel"><div class="panel-head"><h3>History</h3><button class="btn btn-small btn-ghost" data-ai-new>New</button></div>'+
 (state.conversations.length?state.conversations.map(c=>'<button type="button" class="side-link" data-ai-conversation="'+esc(c.id)+'" style="width:100%;text-align:left;'+(state.conversationId===c.id?'border-color:var(--accent);':'')+'"><span class="side-ico">◷</span>'+esc(c.title||"Conversation")+'<span class="tiny">'+Number(c.message_count||0)+' messages</span></button>').join(""):'<p class="muted tiny">No saved conversations yet.</p>')+
 '</aside><div class="glass panel"><div id="eh-ai-messages" style="display:grid;gap:12px;max-height:420px;overflow:auto">'+
 (state.messages.length?state.messages.map(m=>'<article class="list-item" style="display:block"><b>'+ (m.role==="user"?"You":"EventHub AI")+'</b><p style="white-space:pre-wrap;margin:8px 0 0">'+esc(m.content)+'</p><span class="tiny">'+esc(m.created_at||"")+'</span></article>').join(""):'<p class="muted">Ask about platform health, operational risks, security signals or release readiness.</p>')+
 '</div><form id="eh-ai-chat-form" style="margin-top:14px"><label class="field" style="display:block"><span class="tiny">Your message</span><textarea class="textarea" name="message" rows="3" maxlength="4000" placeholder="Review EventHub production health and identify the highest-priority risks…" required></textarea></label><div class="toolbar" style="justify-content:space-between"><span class="tiny muted">Sensitive identifiers are masked before model inference.</span><button class="btn btn-primary" type="submit" '+(state.status?.ready?'':'disabled')+'>Send to AI</button></div></form></div></div>';
}
function approvals(){
 return '<div class="glass panel"><div class="panel-head"><h3>Approval queue</h3><button class="btn btn-small btn-ghost" data-ai-refresh-approvals>Refresh</button></div>'+
 '<form id="eh-ai-proposal-form" class="glass panel" style="margin-bottom:14px"><h3>Submit a proposal for owner review</h3><div class="field"><label>Title</label><input class="input" name="title" maxlength="160" required></div><div class="field"><label>Description</label><textarea class="textarea" name="description" rows="3" maxlength="4000" required></textarea></div><div class="field-row"><div class="field"><label>Type</label><select class="select" name="proposalType"><option value="report">Report</option><option value="code_change">Code change</option><option value="configuration_change">Configuration</option><option value="security_action">Security action</option><option value="other">Other</option></select></div><div class="field"><label>Risk</label><select class="select" name="riskLevel"><option>low</option><option selected>medium</option><option>high</option><option>critical</option></select></div></div><button class="btn btn-primary" type="submit">Submit proposal</button></form>'+
 (state.approvals.length?state.approvals.map(a=>'<article class="list-item" style="display:block"><div class="toolbar" style="justify-content:space-between"><b>'+esc(a.title)+'</b><span class="badge">'+esc(a.status)+' · '+esc(a.risk_level)+'</span></div><p class="muted">'+esc(a.description)+'</p><p class="tiny">Execution: '+esc(a.execution_status)+' · Expires '+esc(a.expires_at)+'</p>'+(a.status==="pending"?'<div class="toolbar"><button class="btn btn-small btn-primary" data-ai-decision="approve" data-id="'+esc(a.id)+'">Approve for review</button><button class="btn btn-small btn-ghost" data-ai-decision="reject" data-id="'+esc(a.id)+'">Reject</button></div>':'')+'</article>').join(""):'<p class="muted">No pending proposals yet.</p>')+
 '<p class="tiny muted">Approval records an owner decision only. Production execution remains disabled until a separately tested, allowlisted executor is released.</p></div>';
}
function settings(){
 const s=state.status||{};
 return '<div class="glass panel"><h3>AI governance controls</h3><p class="muted">AI starts disabled. Enabling or shutting down AI requires a fresh MFA step-up. Emergency shutdown affects AI only.</p>'+
 '<div class="list-item"><div class="list-main"><b>Enable Super Admin AI</b><span>Permit owner-only inference through Cloudflare Workers AI.</span></div><input type="checkbox" data-ai-setting="aiEnabled" '+(s.enabled?'checked':'')+' '+(s.emergencyShutdown?'disabled':'')+'></div>'+
 '<div class="list-item"><div class="list-main"><b>AI-only emergency shutdown</b><span>Stop inference and AI processing; preserve EventHub core services and deterministic monitoring.</span></div><input type="checkbox" data-ai-setting="emergencyShutdown" '+(s.emergencyShutdown?'checked':'')+'></div>'+
 '<div class="stats" style="margin-top:14px">'+
 [['EventHub daily Neuron cap',Number(s.dailyNeuronLimit||7000).toLocaleString()],['Cloudflare free allowance',Number(s.freeAllowanceNeurons||10000).toLocaleString()+' / day'],['Retention',String(s.retentionDays||90)+' days']].map(([a,b])=>'<article class="stat"><span class="stat-label">'+a+'</span><div class="stat-value" style="font-size:18px">'+b+'</div></article>').join("")+
 '</div><p class="tiny muted">Free-first guard: EventHub reserves up to 7,000 Neurons/day for this model, leaving a 3,000-Neuron account-level buffer. This is an application-side estimate, not Cloudflare&#39;s live account-wide meter; other Workers AI consumers on the same Cloudflare account share the allowance. On a Paid account, this guard cannot prevent other applications from consuming the shared free quota.</p></div>';
}
function intelligence(){
 const data=state.intelligence?.data||{};
 return '<div class="glass panel"><div class="panel-head"><h3>'+esc(state.tab.charAt(0).toUpperCase()+state.tab.slice(1))+' intelligence</h3><span class="tiny muted">'+esc(state.intelligence?.observedAt||'Loading')+'</span></div><p class="tiny muted">Read-only production evidence. Each section is returned from EventHub D1; unavailable queries are explicitly marked.</p>'+Object.entries(data).map(([key,value])=>'<section style="margin:14px 0"><h4>'+esc(key.replace(/([A-Z])/g,' $1'))+'</h4>'+(Array.isArray(value)?(value.length?'<div style="overflow:auto"><table class="data-table"><tbody>'+value.map(row=>'<tr>'+Object.entries(row).map(([k,v])=>'<td style="color:#f0edf7 !important;background:rgba(255,255,255,.035);padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.12);white-space:normal;overflow-wrap:anywhere;vertical-align:top"><b style="color:#c9c1dc !important">'+esc(k)+'</b><br>'+esc(typeof v==='object'?JSON.stringify(v):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="muted">No records returned.</p>'):'<p class="notice">'+esc(value.error||'Unavailable')+'</p>')+'</section>').join('')+'</div>';
}
function renderContent(root){
 const target=root.querySelector("#eh-ai-content");if(!target)return;
 const content=state.tab==="assistant"?assistant():state.tab==="approvals"?approvals():state.tab==="settings"?settings():["security","database","analytics","deployments","backups","access"].includes(state.tab)?intelligence():overview();
 target.innerHTML=(state.error?'<div class="notice" role="alert">'+esc(state.error)+' <button type="button" class="btn btn-small btn-ghost" data-ai-retry>Retry</button></div>':"")+content;
}
async function refresh(root){
 state.loading=true;state.error="";
 try{
  const [status,conversations,approvals,platformOverview]=await Promise.all([
   request("/api/super-admin/ai/status"),
   request("/api/super-admin/ai/conversations?limit=30"),
   request("/api/super-admin/ai/approvals"),
   request("/api/super-admin/ai/overview")
  ]);
  const statusData=status?.status;
  if(!statusData||typeof statusData!=="object"||Array.isArray(statusData))throw new Error("Super Admin AI returned an incomplete status response. Please retry.");
  state.status=statusData;state.conversations=conversations.conversations||[];state.approvals=approvals.approvals||[];state.platformOverview=platformOverview;
  if(state.conversationId&&!state.conversations.some(c=>c.id===state.conversationId))state.conversationId="";
  if(state.conversationId){const m=await request("/api/super-admin/ai/conversations/"+state.conversationId+"/messages");state.messages=m.messages||[];}
  else state.messages=[];
  const badge=root.querySelector("#eh-ai-state");if(badge)badge.textContent=state.status.ready?"AI ready":state.status.emergencyShutdown?"AI shutdown":state.status.bindingAvailable?"AI disabled":"AI binding missing";
 }catch(error){state.error=error.message||"AI service unavailable.";}
 finally{state.loading=false;renderContent(root);}
}
async function mount(){
 if(location.hash.replace(/^#/,"").split("?")[0]!=="/admin/control-centre")return;
 const main=document.querySelector(".workspace-main");if(!main||main.querySelector(".eventhub-ai-panel"))return;
 const wrapper=document.createElement("div");wrapper.innerHTML=shell();const root=wrapper.firstElementChild;
 main.prepend(root);
 if(!root.dataset.bound){
  root.dataset.bound="1";
  root.addEventListener("click",async ev=>{
   if(ev.target.closest("[data-ai-retry]")){void refresh(root);return;}
   const tab=ev.target.closest("[data-ai-tab]");if(tab){state.error="";state.tab=tab.dataset.aiTab;renderContent(root);if(state.tab==="approvals")await refresh(root);else if(["security","database","analytics","deployments","backups","access"].includes(state.tab)){try{state.intelligence=await request("/api/super-admin/ai/intelligence?kind="+state.tab);renderContent(root);}catch(e){state.error=e.message;renderContent(root);}}return;}
   if(ev.target.closest("[data-ai-new]")){try{const r=await request("/api/super-admin/ai/conversations",{method:"POST",body:{}});state.conversationId=r.conversation.id;state.messages=[];await refresh(root);state.tab="assistant";renderContent(root);}catch(e){state.error=e.message;renderContent(root);}return;}
   const conv=ev.target.closest("[data-ai-conversation]");if(conv){state.conversationId=conv.dataset.aiConversation;try{const r=await request("/api/super-admin/ai/conversations/"+state.conversationId+"/messages");state.messages=r.messages||[];state.tab="assistant";renderContent(root);}catch(e){state.error=e.message;renderContent(root);}return;}
   if(ev.target.closest("[data-ai-refresh-approvals]")){await refresh(root);return;}
   const decision=ev.target.closest("[data-ai-decision]");if(decision){decision.disabled=true;try{await request("/api/super-admin/ai/approvals/"+decision.dataset.id+"/"+decision.dataset.aiDecision,{method:"POST",body:{reason:"Owner decision recorded in Super Admin AI Approval Centre."}});await refresh(root);}catch(e){state.error=e.message;renderContent(root);}return;}
  });
  root.addEventListener("submit",async ev=>{
   if(ev.target.id==="eh-ai-proposal-form"){ev.preventDefault();const form=ev.target;const data=Object.fromEntries(new FormData(form).entries());try{await request("/api/super-admin/ai/approvals",{method:"POST",body:data});form.reset();await refresh(root);state.tab="approvals";renderContent(root);}catch(e){state.error=e.message;renderContent(root);}return;}
   if(ev.target.id!=="eh-ai-chat-form")return;ev.preventDefault();
   const field=ev.target.elements.message,message=String(field.value||"").trim();if(!message)return;
   const send=ev.target.querySelector('button[type="submit"]');send.disabled=true;send.textContent="Thinking…";
   try{const r=await request("/api/super-admin/ai/chat",{method:"POST",body:{conversationId:state.conversationId||null,message}});state.conversationId=r.conversationId;field.value="";await refresh(root);state.tab="assistant";renderContent(root);}
   catch(e){state.error=e.message;renderContent(root);}
  });
  root.addEventListener("change",async ev=>{
   const control=ev.target.closest("[data-ai-setting]");if(!control)return;
   control.disabled=true;
   try{const key=control.dataset.aiSetting;await request("/api/super-admin/ai/settings",{method:"PATCH",body:{[key]:control.checked}});await refresh(root);}
   catch(e){state.error=e.message;await refresh(root);}
  });
 }
 await refresh(root);
}
let scheduled=false;
const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;void mount();});});
observer.observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener("hashchange",()=>{state.error="";void mount();});
window.addEventListener("load",()=>void mount());
void mount();
