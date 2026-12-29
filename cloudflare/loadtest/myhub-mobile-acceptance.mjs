import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const target=process.env.EVENTHUB_TARGET_URL||"http://127.0.0.1:4173";
const viewports=[
  {name:"320 compact phone",width:320,height:740,mobile:true},
  {name:"360 phone",width:360,height:780,mobile:true},
  {name:"390 phone",width:390,height:844,mobile:true},
  {name:"430 phone",width:430,height:932,mobile:true},
  {name:"768 tablet",width:768,height:1024,mobile:true},
  {name:"1440 desktop",width:1440,height:900,mobile:false}
];

const browser=await chromium.launch({headless:true});
try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{
    sessionStorage.setItem("eventhub-access-token","eventhub-myhub-acceptance-token");
    localStorage.setItem("eventhub-access-token","eventhub-myhub-acceptance-token");
    const roleFixture=sessionStorage.getItem("eventhub-myhub-role-fixture");
    window.__eventhubRoles=roleFixture?JSON.parse(roleFixture):[
      {role:"participant",active:1,event_id:null},
      {role:"volunteer",active:1,event_id:12},
      {role:"admin",active:1,event_id:null},
      {role:"super_admin",active:1,event_id:null}
    ];
    window.__eventhubFailureCounts={"/api/me/support":1,"/api/me/feedback":1,"/api/admin/feedback":1};
    window.__eventhubCalls={};
    const originalFetch=window.fetch.bind(window);
    window.fetch=async(input,init)=>{
      const url=new URL(typeof input==="string"?input:input.url,location.href);
      if(url.hostname!=="api.ksmuhostel5.cc.cd")return originalFetch(input,init);
      const path=url.pathname;
      window.__eventhubCalls[path]=(window.__eventhubCalls[path]||0)+1;
      let payload={ok:true};
      if(path==="/api/me"){
        payload={ok:true,account:{id:"myhub-preview-account",email:"myhub-preview@example.invalid",full_name:"My Hub Preview",status:"active"},roles:window.__eventhubRoles};
      }else if(path==="/api/public/config"){
        payload={ok:true,turnstileSiteKey:""};
      }else if(path==="/api/public/events"||path==="/api/admin/events"){
        payload={ok:true,events:[]};
      }else if(path==="/api/public/announcements"||path==="/api/admin/announcements"||path==="/api/admin/announcements/targeted"){
        payload={ok:true,announcements:[]};
      }else if(path==="/api/me/registrations"){
        payload={ok:true,registrations:[{
          id:"registration-preview-001",event_id:12,event_name:"Campus community evening",
          title_en:"Campus community evening",title_ru:"Вечер сообщества",
          event_date:"2027-01-20",event_time:"18:00",timezone:"Europe/Moscow",
          full_name:"Preview Participant",status:"approved",created_at:"2026-12-20T12:00:00.000Z"
        }]};
      }else if(path==="/api/me/passes"){
        payload={ok:true,passes:[]};
      }else if(path==="/api/me/support"){
        if(window.__eventhubFailureCounts[path]>0){
          window.__eventhubFailureCounts[path]--;
          return new Response(JSON.stringify({ok:false,message:"Simulated support history failure."}),{status:503,headers:{"content-type":"application/json"}});
        }
        payload={ok:true,threads:[]};
      }else if(path==="/api/me/feedback"){
        if(window.__eventhubFailureCounts[path]>0){
          window.__eventhubFailureCounts[path]--;
          return new Response(JSON.stringify({ok:false,message:"Simulated feedback request failure."}),{status:503,headers:{"content-type":"application/json"}});
        }
        payload={ok:true,events:[]};
      }else if(path==="/api/me/inbox"){
        payload={ok:true,notifications:[]};
      }else if(path==="/api/me/notification-preferences"){
        payload={ok:true,preferences:{email_enabled:1,inbox_enabled:1,reminders_enabled:1}};
      }else if(path==="/api/volunteer/events"){
        payload={ok:true,events:[{id:12,title_en:"Campus community evening",status:"active",active:1,scanner_enabled:1,event_date:"2027-01-20",event_time:"18:00",venue:"Test venue"}]};
      }else if(path==="/api/volunteer/attendance"){
        payload={ok:true,attendance:[]};
      }else if(path==="/api/admin/summary"){
        payload={ok:true,summary:{events:0,registrations:1,checkedIn:0,volunteers:1}};
      }else if(path==="/api/admin/registrations"){
        payload={ok:true,registrations:[]};
      }else if(path==="/api/admin/ticket-types"){
        payload={ok:true,ticketTypes:[]};
      }else if(path==="/api/admin/roles"){
        payload={ok:true,roles:[]};
      }else if(path==="/api/admin/attendance"){
        payload={ok:true,attendance:[]};
      }else if(path==="/api/admin/audit"){
        payload={ok:true,audit:[]};
      }else if(path==="/api/admin/analytics"){
        payload={ok:true,analytics:{}};
      }else if(path==="/api/admin/feedback"){
        if(window.__eventhubFailureCounts[path]>0){
          window.__eventhubFailureCounts[path]--;
          return new Response(JSON.stringify({ok:false,message:"Simulated admin feedback request failure."}),{status:503,headers:{"content-type":"application/json"}});
        }
        payload={ok:true,feedback:[{
          id:"feedback-preview-001",event_id:12,event_name:"Campus community evening",event_date:"2027-01-20",
          rating:5,comment:"A useful and welcoming event.",suggestion:"Keep the sessions.",visibility:"public",anonymous:0,
          status:"pending",participant_name:"Preview Participant",participant_email:"myhub-preview@example.invalid"
        }],summaries:[{event_id:12,responses:1,average_rating:5}]};
      }else if(path==="/api/admin/feedback/moderate"){
        payload={ok:true,feedbackId:"feedback-preview-001",status:"published"};
      }else if(path==="/api/admin/support"){
        payload={ok:true,threads:[]};
      }else if(path==="/api/admin/support/settings"){
        payload={ok:true,settings:null};
      }else if(path==="/api/admin/email-templates"){
        payload={ok:true,templates:[]};
      }else if(path==="/api/super-admin/overview"){
        payload={ok:true,overview:{accounts:1,assignedUsers:1,openIncidents:0,openAlerts:0}};
      }else if(path==="/api/super-admin/users"){
        payload={ok:true,users:[]};
      }else if(path==="/api/super-admin/providers"){
        payload={ok:true,providers:[]};
      }else if(path==="/api/super-admin/invitations"){
        payload={ok:true,invitations:[],events:[]};
      }else if(path==="/api/super-admin/security/events"||path==="/api/super-admin/security/incidents"){
        payload={ok:true,events:[],incidents:[]};
      }else if(path==="/api/super-admin/operations"){
        payload={ok:true,alerts:[],runs:[],backups:[]};
      }else if(path==="/api/super-admin/settings"){
        payload={ok:true,settings:[]};
      }else if(path==="/api/super-admin/access-reviews"){
        payload={ok:true,reviews:[]};
      }
      return new Response(JSON.stringify(payload),{status:200,headers:{"content-type":"application/json"}});
    };
  });

  const page=await context.newPage();
  const errors=[];
  const accessibility=[];
  const auditAccessibility=async label=>{
    const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    accessibility.push({label,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  };
  page.on("pageerror",error=>errors.push(String(error.message)));
  await page.goto(target+"#/me/registrations",{waitUntil:"domcontentloaded"});
  await page.waitForSelector("#app .registrations-mobile",{timeout:15000});
  await page.waitForFunction(()=>window.__eventhubCalls?.["/api/me"]>0,null,{timeout:10000});
  await page.waitForTimeout(150);
  await auditAccessibility("participant registrations");

  // The account control is the single source of sign-out; the old second
  // workspace-heading sign-out must not return.
  assert.equal(await page.locator('[data-action="logout"]').count(),1,"expected one secure sign-out action");
  assert.equal(await page.locator('[data-route^="/organizer"]').count(),0,"retired Organizer route leaked into navigation");
  assert.equal(await page.locator('[data-workspace-group="admin"]').count(),1,"multi-role account should see Administrator group");
  assert.equal(await page.locator('[data-workspace-group="volunteer"]').count(),1,"multi-role account should see Volunteer group");
  await page.evaluate(()=>document.querySelector(".account-menu-trigger")?.click());
  await page.waitForFunction(()=>document.querySelector(".account-menu-panel")?.textContent?.includes("Super Admin"),null,{timeout:5000});
  assert.ok((await page.locator(".account-menu-panel").textContent()).includes("Super Admin"),"server-provided owner role missing from account identity");

  // Mobile account surface must be above the app and fixed navigation, fully
  // cover the viewport, and use an opaque surface rather than ghosting content.
  const accountSurface=await page.locator(".account-menu-panel").evaluate(panel=>{
    const rect=panel.getBoundingClientRect();
    const header=document.querySelector("#site-header");
    const bottomNav=document.querySelector("#mobile-bottom");
    const colorChannels=(getComputedStyle(panel).backgroundColor.match(/[\d.]+/g)||[]).map(Number);
    const bottomHit=document.elementFromPoint(innerWidth/2,innerHeight-30);
    return {
      position:getComputedStyle(panel).position,
      top:Math.round(rect.top),left:Math.round(rect.left),
      width:Math.round(rect.width),height:Math.round(rect.height),
      viewportWidth:innerWidth,viewportHeight:innerHeight,
      backgroundAlpha:colorChannels.length>=4?colorChannels[3]:1,
      headerZIndex:Number.parseInt(getComputedStyle(header).zIndex,10)||0,
      bottomNavZIndex:Number.parseInt(getComputedStyle(bottomNav).zIndex,10)||0,
      capturesBottomHit:panel.contains(bottomHit)
    };
  });
  assert.equal(accountSurface.position,"fixed","mobile account panel is not viewport-fixed");
  assert.equal(accountSurface.top,0,"mobile account panel is displaced vertically");
  assert.equal(accountSurface.left,0,"mobile account panel is displaced horizontally");
  assert.ok(Math.abs(accountSurface.width-accountSurface.viewportWidth)<=2,"mobile account panel does not span viewport width");
  assert.ok(Math.abs(accountSurface.height-accountSurface.viewportHeight)<=2,"mobile account panel does not span viewport height");
  assert.ok(accountSurface.backgroundAlpha>=0.95,"mobile account panel is too translucent and allows page content to ghost through");
  assert.ok(accountSurface.headerZIndex>accountSurface.bottomNavZIndex,"mobile account panel is trapped below the bottom navigation stacking context");
  assert.equal(accountSurface.capturesBottomHit,true,"bottom navigation intercepts taps while the account surface is open");
  await page.locator('[data-action="close-account-menu"]').click();
  await page.waitForFunction(()=>!document.querySelector(".account-menu")?.open,null,{timeout:5000});

  const viewportResults=[];
  for(const viewport of viewports){
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    await page.evaluate(()=>window.dispatchEvent(new Event("resize")));
    await page.waitForTimeout(80);
    const metrics=await page.evaluate(()=>{
      const mobileNav=document.querySelector("#mobile-bottom");
      const navHeight=mobileNav?Math.ceil(mobileNav.getBoundingClientRect().height):0;
      const cssHeight=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--eventhub-mobile-nav-height"))||0;
      const mobileCards=document.querySelector(".registrations-mobile");
      const desktopTable=document.querySelector(".registrations-desktop");
      return {
        width:innerWidth,documentWidth:document.documentElement.scrollWidth,
        mobileCardsVisible:!!mobileCards&&getComputedStyle(mobileCards).display!=="none",
        desktopTableVisible:!!desktopTable&&getComputedStyle(desktopTable).display!=="none",
        navHeight,cssHeight
      };
    });
    assert.ok(metrics.documentWidth<=metrics.width+2,viewport.name+": horizontal page overflow "+metrics.documentWidth+" > "+metrics.width);
    assert.equal(metrics.mobileCardsVisible,viewport.width<=700,viewport.name+": registration cards visibility incorrect");
    assert.equal(metrics.desktopTableVisible,viewport.width>700,viewport.name+": desktop table visibility incorrect");
    if(viewport.width<=820){
      assert.ok(metrics.navHeight>0,viewport.name+": mobile navigation missing");
      assert.ok(Math.abs(metrics.cssHeight-metrics.navHeight)<=2,viewport.name+": bottom navigation clearance is not tied to rendered height");
    }
    viewportResults.push({...viewport,status:"passed",navHeight:metrics.navHeight});
  }

  // Route-aware role navigation: Administrator opens on an Admin route and
  // the active link is brought into the horizontal scroll viewport.
  await page.evaluate(()=>{location.hash="/admin/events";});
  await page.waitForFunction(()=>document.querySelector("#app .workspace-nav-group[data-workspace-group='admin'] .side-link.active"),null,{timeout:10000});
  await page.waitForTimeout(120);
  const adminNav=await page.locator(".workspace-nav-group[data-workspace-group='admin']").evaluate(el=>{
    const group=el,links=group.querySelector(".workspace-nav-links"),active=group.querySelector(".side-link.active");
    const a=active.getBoundingClientRect(),n=links.getBoundingClientRect();
    return {open:group.open,activeVisible:a.left>=n.left-1&&a.right<=n.right+1,activeCurrent:active.getAttribute("aria-current")};
  });
  assert.equal(adminNav.open,true,"active Administrator group did not expand");
  assert.equal(adminNav.activeCurrent,"page","active destination lacks aria-current");
  assert.equal(adminNav.activeVisible,true,"active Administrator destination is clipped");

  // EN/RU controls retain a full accessible name, even when the visible label
  // is compact on narrow phones. Return to a phone viewport after the desktop
  // end of the viewport matrix before checking the mobile registration card.
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{location.hash="/me/registrations";});
  await page.waitForSelector("#app .registrations-mobile");
  await page.evaluate(()=>document.querySelector('[data-action="language"]')?.click());
  await page.waitForFunction(()=>document.documentElement.lang==="ru",null,{timeout:5000});
  assert.ok(await page.locator('.side-link[aria-label]').count()>0,"localized sidebar links lost accessible names");
  assert.ok(await page.locator('.side-link[aria-label]').first().getAttribute("aria-label"),"full accessible label missing");
  await page.evaluate(()=>document.querySelector('[data-action="language"]')?.click());
  await page.waitForFunction(()=>document.documentElement.lang==="en",null,{timeout:5000});

  // Support failure must not be presented as a genuine empty list. Retrying
  // the same account-scoped request should reach a true empty state.
  await page.evaluate(()=>{location.hash="/me/support";});
  await page.getByText("Support requests could not be loaded.").waitFor({timeout:10000});
  assert.ok(!(await page.locator("#app").innerText()).includes("No support requests yet."),"failed support fetch was misreported as empty");
  await page.evaluate(()=>document.querySelector('[data-action="retry-support"]')?.click());
  await page.getByText("No support requests yet.").waitFor({timeout:10000});
  assert.equal(await page.evaluate(()=>window.__eventhubCalls["/api/me/support"]),2,"support retry did not issue one new request");

  // Feedback uses the same bounded loading/error/retry discipline.
  await page.evaluate(()=>{location.hash="/me/feedback";});
  await page.getByText("This section could not be loaded").waitFor({timeout:10000});
  assert.ok(!(await page.locator("#app").innerText()).includes("No completed event with a verified check-in"),"failed feedback fetch was misreported as empty");
  await page.evaluate(()=>document.querySelector('[data-action="retry-workspace"]')?.click());
  await page.getByText("No completed event with a verified check-in is ready for feedback yet.").waitFor({timeout:10000});
  assert.equal(await page.evaluate(()=>window.__eventhubCalls["/api/me/feedback"]),2,"feedback retry did not issue one new request");

  // Admin Feedback must distinguish a failed API request from a real empty result,
  // expose a retry, and render the returned moderation queue after the retry.
  await page.evaluate(()=>{location.hash="/admin/feedback";});
  await page.getByText("This section could not be loaded").waitFor({timeout:10000});
  assert.ok(!(await page.locator("#app").innerText()).includes("No feedback to moderate yet."),"failed Admin Feedback fetch was misreported as empty");
  await page.evaluate(()=>document.querySelector('[data-action="retry-workspace"]')?.click());
  await page.getByText("A useful and welcoming event.").waitFor({timeout:10000});
  await auditAccessibility("admin feedback moderation");
  assert.equal(await page.evaluate(()=>window.__eventhubCalls["/api/admin/feedback"]),2,"Admin Feedback retry did not issue one new request");
  assert.ok((await page.locator("#app").innerText()).includes("5/5"),"Admin Feedback rating was not rendered");
  assert.ok((await page.locator("#app").innerText()).includes("Preview Participant"),"non-anonymous participant identity was not rendered");
  assert.equal(await page.locator('[data-action="feedback-moderate"][data-status="published"]').count(),1,"public pending feedback must expose one Publish action");
  assert.equal(await page.locator('[data-action="feedback-moderate"][data-status="hidden"]').count(),0,"pending feedback must not expose Hide");
  await page.evaluate(()=>document.querySelector('[data-action="feedback-moderate"][data-status="published"]')?.click());
  await page.waitForFunction(()=>window.__eventhubCalls["/api/admin/feedback/moderate"]===1,null,{timeout:5000});

  // A base participant account with no Volunteer/Admin grants must not see either protected group.
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
    sessionStorage.setItem("eventhub-myhub-role-fixture",JSON.stringify([{role:"participant",active:1,event_id:null}]));
    location.hash="/me/registrations";
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.waitForSelector("#app .registrations-mobile",{state:"attached"});
  await page.waitForTimeout(120);
  assert.equal(await page.locator('[data-workspace-group="volunteer"]').count(),0,"Volunteer navigation exposed to participant-only account");
  assert.equal(await page.locator('[data-workspace-group="admin"]').count(),0,"Administrator navigation exposed to participant-only account");
  assert.equal(await page.locator('[data-route^="/organizer"]').count(),0,"Organizer route reappeared");
  await page.evaluate(()=>document.querySelector(".account-menu-trigger")?.click());
  await page.waitForFunction(()=>document.querySelector(".account-menu-panel")?.textContent?.includes("Participant"),null,{timeout:5000});
  assert.ok((await page.locator(".account-menu-panel").textContent()).includes("Participant"),"internal participant identity must not imply Guest authorization");

  // Approximate 200% browser zoom with a 195 CSS-pixel viewport at the
  // same physical mobile layout; verify that controls remain reachable.
  await page.setViewportSize({width:195,height:422});
  await page.evaluate(()=>{
    document.querySelectorAll("details[open]").forEach(item=>{item.open=false;});
  });
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"200% text-scale viewport introduced horizontal overflow");
  // Begin sequential keyboard navigation from the document start. Do not
  // assume the logo itself participates in tab order (it can be programmatically
  // focusable while intentionally skipped by keyboard navigation).
  await page.evaluate(()=>{
    document.body.setAttribute("tabindex","-1");
    document.body.focus();
  });
  await page.keyboard.press("Tab");
  assert.ok(await page.evaluate(()=>{
    const link=document.activeElement;
    if(!link?.classList.contains("skip-link")||link.getAttribute("href")!=="#app")return false;
    const rect=link.getBoundingClientRect(),style=getComputedStyle(link);
    return rect.width>0&&rect.height>0&&rect.top>=0&&style.visibility!=="hidden"&&style.display!=="none";
  }),"Keyboard users must reach a visible skip-to-main-content link first");
  let keyboardFocusVisible=false;
  for(let tab=0;tab<12;tab++){
    await page.keyboard.press("Tab");
    keyboardFocusVisible=await page.evaluate(()=>{
      const el=document.activeElement,rect=el?.getBoundingClientRect();
      if(!el||el===document.body||el===document.documentElement||!rect||rect.width<=0||rect.height<=0)return false;
      const style=getComputedStyle(el);
      return style.visibility!=="hidden"&&style.display!=="none";
    });
    if(keyboardFocusVisible)break;
  }
  assert.ok(keyboardFocusVisible,"Sequential Tab navigation did not reach a visible interactive control at the 200% viewport");

  // Public homepage is audited independently without an authenticated session.
  const publicContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await publicContext.addInitScript(()=>{
    const originalFetch=window.fetch.bind(window);
    window.fetch=async(input,init)=>{
      const url=new URL(typeof input==="string"?input:input.url,location.href);
      if(url.hostname!=="api.ksmuhost5.cc.cd")return originalFetch(input,init);
      const payload=url.pathname==="/api/public/config"?{ok:true,turnstileSiteKey:""}:
        url.pathname==="/api/public/events"?{ok:true,events:[]}:
        url.pathname==="/api/public/announcements"?{ok:true,announcements:[]}:
        {ok:true,events:[],announcements:[],items:[]};
      return new Response(JSON.stringify(payload),{status:200,headers:{"content-type":"application/json"}});
    };
  });
  const publicPage=await publicContext.newPage();
  await publicPage.goto(target+"/",{waitUntil:"domcontentloaded"});
  await publicPage.locator(".hero-building-image").waitFor({state:"visible",timeout:15000});
  const publicAxe=await new AxeBuilder({page:publicPage}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
  accessibility.push({label:"public homepage",violations:publicAxe.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  await publicContext.close();

  const violations=accessibility.flatMap(a=>a.violations.map(v=>({...v,route:a.label})));
  assert.equal(violations.length,0,"axe WCAG violations: "+JSON.stringify(violations));
  assert.equal(errors.length,0,"unhandled browser errors: "+errors.join("; "));
  console.log(JSON.stringify({status:"passed",engine:"Chromium",viewports:viewportResults,accessibility,checks:[
    "single account-menu sign-out","mobile account overlay coverage, opacity and stacking","retired Organizer route absent","server-role-based workspace visibility",
    "mobile registration cards and desktop table","dynamic bottom navigation clearance","active workspace auto-expansion/scroll",
    "EN/RU accessible navigation names","support error vs empty + retry","participant feedback error vs empty + retry","Admin Feedback error vs empty + retry + moderation action","200% text-scale viewport, visible skip link and keyboard focus","public homepage WCAG axe audit"
  ],productionDataMutated:false,browserErrors:errors},null,2));
  await context.close();
}finally{
  await browser.close();
}
