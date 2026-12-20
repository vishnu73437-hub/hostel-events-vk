import assert from "node:assert/strict";
import { chromium } from "playwright";

const target=process.env.EVENTHUB_TARGET_URL||"http://127.0.0.1:4173";
const routes=[
 ["/admin","Administration"],
 ["/admin/control-centre","Super Admin Control Centre"],
 ["/admin/support","Support"],
 ["/admin/feedback","Feedback"],
 ["/admin/events","Events"],
 ["/admin/registrations","Registrations"],
 ["/admin/tickets","Ticket types"],
 ["/admin/team","Team"],
 ["/admin/media","Event photos"],
 ["/admin/shifts","Volunteer shift planner"],
 ["/admin/analytics","Production analytics"],
 ["/admin/attendance","Attendance"],
 ["/admin/audit","Audit log"],
 ["/admin/communications","Communications"],
 ["/admin/email-templates","Email templates"],
 ["/admin/storage","Storage & encrypted backups"],
 ["/admin/payments","Payment processing"]
];
const participantRoutes=[
 ["/me","Upcoming registrations"],
 ["/me/registrations","My registrations"],
 ["/me/pass","Only approved registrations"],
 ["/me/profile","Update the name and phone number"],
 ["/me/tickets","My tickets"],
 ["/me/tickets/accept","Accept a ticket"],
 ["/me/certificates","My certificates"],
 ["/me/notifications","Personal notifications"],
 ["/me/feedback","Rate events you attended"],
 ["/me/payments","Online payments are not enabled"],
 ["/me/support","My support requests"]
];
const volunteerRoutes=[
 ["/volunteer","Volunteer"],
 ["/volunteer/scan","QR check-in"],
 ["/volunteer/attendance","Server-confirmed check-ins"],
 ["/volunteer/shifts","My shifts"]
];

const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  sessionStorage.setItem("eventhub-access-token","eventhub-route-smoke-owner-token");
  const originalFetch=window.fetch.bind(window);
  window.fetch=async(input,init)=>{
   const url=new URL(typeof input==="string"?input:input.url,location.href);
   if(url.hostname!=="eventhub-web-api.ksmu.workers.dev")return originalFetch(input,init);
   const p=url.pathname;
   let payload={ok:true};
   if(p==="/api/me")payload={ok:true,account:{id:"route-smoke-owner",email:"owner-route-smoke@example.invalid",full_name:"Route Smoke Owner",status:"active"},roles:[{role:"super_admin",active:1,event_id:null},{role:"participant",active:1,event_id:null},{role:"volunteer",active:1,event_id:12}]};
   else if(p==="/api/public/events"||p==="/api/admin/events")payload={ok:true,events:[]};
   else if(p==="/api/me/registrations")payload={ok:true,registrations:[]};
   else if(p==="/api/me/tickets")payload={ok:true,tickets:[]};
   else if(p==="/api/me/certificates")payload={ok:true,certificates:[]};
   else if(p==="/api/me/inbox")payload={ok:true,notifications:[]};
   else if(p==="/api/me/notification-preferences")payload={ok:true,preferences:{email_enabled:1,inbox_enabled:1,reminders_enabled:1}};
   else if(p==="/api/me/feedback")payload={ok:true,events:[]};
   else if(p==="/api/me/support")payload={ok:true,threads:[]};
   else if(p==="/api/volunteer/events")payload={ok:true,events:[{id:12,title_en:"Route Smoke Event",status:"active",active:1,event_date:"2027-01-20",event_time:"18:00",venue:"Test venue"}]};
   else if(p==="/api/volunteer/shifts")payload={ok:true,shifts:[]};
   else if(p==="/api/volunteer/attendance")payload={ok:true,attendance:[]};
   else if(p==="/api/public/announcements"||p==="/api/admin/announcements"||p==="/api/admin/announcements/targeted")payload={ok:true,announcements:[]};
   else if(p==="/api/admin/summary")payload={ok:true,summary:{events:0,registrations:0,checkedIn:0,volunteers:0}};
   else if(p==="/api/admin/registrations")payload={ok:true,registrations:[]};
   else if(p==="/api/admin/ticket-types")payload={ok:true,ticketTypes:[]};
   else if(p==="/api/admin/roles")payload={ok:true,roles:[]};
   else if(p==="/api/admin/shifts")payload={ok:true,shifts:[]};
   else if(p==="/api/admin/attendance")payload={ok:true,attendance:[]};
   else if(p==="/api/admin/audit")payload={ok:true,audit:[]};
   else if(p==="/api/admin/analytics")payload={ok:true,analytics:{}};
   else if(p==="/api/admin/feedback")payload={ok:true,feedback:[],summaries:[]};
   else if(p==="/api/admin/support")payload={ok:true,threads:[]};
   else if(p==="/api/admin/support/settings")payload={ok:true,settings:null};
   else if(p==="/api/admin/email-templates")payload={ok:true,templates:[]};
   else if(p==="/api/super-admin/overview")payload={ok:true,overview:{accounts:1,assignedUsers:1,openIncidents:0,openAlerts:0}};
   else if(p==="/api/super-admin/users")payload={ok:true,users:[]};
   else if(p==="/api/super-admin/providers")payload={ok:true,providers:[]};
   else if(p==="/api/super-admin/invitations")payload={ok:true,invitations:[],events:[]};
   else if(p==="/api/super-admin/security/events")payload={ok:true,events:[]};
   else if(p==="/api/super-admin/security/incidents")payload={ok:true,incidents:[]};
   else if(p==="/api/super-admin/operations")payload={ok:true,alerts:[],runs:[],backups:[]};
   else if(p==="/api/super-admin/settings")payload={ok:true,settings:[]};
   else if(p==="/api/super-admin/access-reviews")payload={ok:true,reviews:[]};
   else if(p==="/api/super-admin/ai/status")payload={ok:true,status:{model:"@cf/zai-org/glm-4.7-flash",provider:"Cloudflare Workers AI",bindingAvailable:true,enabled:false,emergencyShutdown:false,retentionDays:90,dailyBudgetUsd:5,monthlyBudgetUsd:50,usage:{todayUsd:0,monthUsd:0},ready:false}};
   else if(p==="/api/super-admin/ai/conversations")payload={ok:true,conversations:[]};
   else if(p==="/api/super-admin/ai/approvals")payload={ok:true,approvals:[]};
   else if(p==="/api/super-admin/ai/overview")payload={ok:true,platform:{source:"route-smoke",observedAt:new Date().toISOString(),facts:{accounts:{n:1},events:{n:0},registrations:{n:0}}},alerts:[],runs:[],securityEvents:[]};
   else if(p==="/api/super-admin/ai/intelligence")payload={ok:true,kind:url.searchParams.get("kind"),source:"route-smoke",observedAt:new Date().toISOString(),data:{recentEvents:[]}};
   return new Response(JSON.stringify(payload),{status:200,headers:{"content-type":"application/json"}});
  };
 });
 const page=await context.newPage();
 const errors=[];
 page.on("pageerror",e=>errors.push(String(e.message)));
 await page.goto(target,{waitUntil:"domcontentloaded"});
 for(const [route,expected] of routes){
  await page.evaluate(path=>{location.hash=path;},route);
  await page.waitForFunction(()=>document.querySelector("#app")?.innerText.trim().length>0,null,{timeout:10000});
  await page.waitForTimeout(100);
  const text=await page.locator("#app").innerText();
  assert.ok(!text.includes("This workspace feature is not enabled for production data."),route+" fell through to the disabled workspace");
  assert.ok(!text.includes("This feature is not connected to a production API."),route+" rendered an unconnected placeholder");
  assert.ok(text.toLowerCase().includes(expected.toLowerCase()),route+" did not render expected content: "+text.slice(0,500));
  assert.equal(errors.length,0,route+" caused browser errors: "+errors.join("; "));
 }
 const runRoutes=async(items,role)=>{for(const [route,expected] of items){await page.evaluate(path=>{location.hash=path;},route);await page.waitForFunction(()=>document.querySelector("#app")?.innerText.trim().length>0,null,{timeout:10000});await page.waitForTimeout(100);const text=await page.locator("#app").innerText();assert.ok(!text.includes("This workspace feature is not enabled for production data."),route+" fell through to disabled workspace");assert.ok(!text.includes("This feature is not connected to a production API."),route+" rendered unconnected placeholder");assert.ok(text.toLowerCase().includes(expected.toLowerCase()),route+" missing expected content: "+text.slice(0,500));assert.equal(errors.length,0,route+" caused browser errors: "+errors.join("; "));}};
 await page.evaluate(()=>{location.hash="/admin/control-centre";});
 await page.waitForSelector(".eventhub-ai-panel",{timeout:10000});
 assert.ok((await page.locator(".eventhub-ai-panel").innerText()).includes("Super Admin AI"),"AI panel did not mount in owner Control Centre");
 await page.locator('[data-ai-tab="security"]').click();
 await page.waitForFunction(()=>document.querySelector("#eh-ai-content")?.innerText.includes("Security intelligence"),null,{timeout:10000});
 assert.equal(errors.length,0,"AI workspace caused browser errors: "+errors.join("; "));
 await runRoutes(participantRoutes,"participant");
 await runRoutes(volunteerRoutes,"volunteer");
 console.log(JSON.stringify({status:"passed",adminRoutes:routes.length,participantRoutes:participantRoutes.length,volunteerRoutes:volunteerRoutes.length,totalRoutes:routes.length+participantRoutes.length+volunteerRoutes.length,viewport:"390x844",engine:"Chromium",productionDataMutated:false,errors},null,2));
 await context.close();
}finally{await browser.close();}
