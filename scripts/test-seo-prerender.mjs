import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const output = await mkdtemp(path.join(os.tmpdir(), "eventhub-seo-"));
const fixture = { ok: true, events: [
  { id:42,status:"active",active:1,title_en:"Winter Social",title_ru:"Зимний вечер",description_en:"A public student gathering.",description_ru:"Публичная встреча студентов.",event_date:"2027-01-20",event_time:"18:30",timezone:"Europe/Moscow",venue:"KSMU Hostel 5",registration_open:true,cover_image_url:"/api/public/event-media/99",media:[{url:"/api/public/event-media/99",is_cover:true}],registration_schema:[{name:"must-not-be-rendered"}] },
  { id:44,status:"active",active:1,title_en:"Winter Mixer",title_ru:"Зимняя встреча",description_en:"A completed student gathering.",description_ru:"Завершённая встреча студентов.",event_date:"2026-12-29",event_time:"18:00",timezone:"Europe/Moscow",venue:"KSMU Hostel 5",registration_open:true },
  { id:43,status:"archived",active:0,title_en:"Private Draft",description_en:"This must not appear in the public output." }
]};
const server = createServer((request,response)=>{
  response.setHeader("Content-Type","application/json; charset=utf-8");
  if(request.url==="/api/public/events"){response.end(JSON.stringify(fixture));return;}
  if(request.url==="/api/public/announcements"){response.end(JSON.stringify({ok:true,announcements:[{active:1,title_en:"Welcome",title_ru:"Добро пожаловать",body_en:"Community news",body_ru:"Новости сообщества"}]}));return;}
  response.statusCode=404;response.end("{}");
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
try {
  const address=server.address(); await mkdir(output,{recursive:true});
  await writeFile(path.join(output,"index.html"),await readFile(path.join(root,"index.html"),"utf8"),"utf8");
  const run=await new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[path.join(root,"scripts/prerender-public-site.mjs"),"--output",output],{
      env:{...process.env,EVENTHUB_API_BASE_URL:"http://127.0.0.1:"+address.port,EVENTHUB_SITE_ORIGIN:"https://example.test",EVENTHUB_SEO_OUTPUT_DIR:output}
    });
    let stdout="",stderr="";
    child.stdout.setEncoding("utf8");child.stderr.setEncoding("utf8");
    child.stdout.on("data",chunk=>stdout+=chunk);child.stderr.on("data",chunk=>stderr+=chunk);
    child.on("error",reject);child.on("close",status=>resolve({status,stdout,stderr}));
  });
  assert.equal(run.status,0,run.stderr||run.stdout);
  const home=await readFile(path.join(output,"index.html"),"utf8");
  const ruHome=await readFile(path.join(output,"ru/index.html"),"utf8");
  const event=await readFile(path.join(output,"events/42-winter-social/index.html"),"utf8");
  const ruEvent=await readFile(path.join(output,"ru/events/42-winter-social/index.html"),"utf8");
  const sitemap=await readFile(path.join(output,"sitemap.xml"),"utf8");
  const calendar=await readFile(path.join(output,"calendar/index.html"),"utf8");
  const eventsPage=await readFile(path.join(output,"events/index.html"),"utf8");
  const pastEvent=await readFile(path.join(output,"events/44-winter-mixer/index.html"),"utf8");
  const social=await readFile(path.join(output,"assets/seo/events/event-42.png"));
  assert.match(home,/KSMU Hostel 5 Events &amp; Student Community/);
  assert.match(home,/Good things happen when we come together\./);
  assert.doesNotMatch(home,/Winter Mixer/);
  assert.doesNotMatch(calendar,/Winter Mixer/);
  assert.match(eventsPage,/Winter Mixer/);
  assert.match(eventsPage,/Completed/);
  assert.match(pastEvent,/"eventStatus":"https:\/\/schema.org\/EventCompleted"/);
  assert.doesNotMatch(pastEvent,/Continue to registration/);
  assert.match(home,/href="\/events\//);
  assert.match(home,/<noscript>[\s\S]*Winter Social[\s\S]*<\/noscript>/);
  assert.match(home,/hreflang="ru"/);
  assert.match(ruHome,/<html lang="ru">/);
  assert.match(ruHome,/События и студенческое сообщество/);
  assert.match(ruHome,/Лучшее случается, когда мы вместе/);
  assert.match(event,/<title>Winter Social — KSMU Hostel 5 \| EventHub<\/title>/);
  assert.match(event,/"@type":"Event"/);
  assert.match(event,/"eventStatus":"https:\/\/schema.org\/EventScheduled"/);
  assert.match(event,/"startDate":"2027-01-20T18:30:00\+03:00"/);
  assert.match(event,/<link rel="canonical" href="https:\/\/example.test\/events\/42-winter-social\/">/);
  assert.match(ruEvent,/Зимний вечер/);
  assert.match(event,/api\/public\/event-media\/99/);
  assert.doesNotMatch(event,/must-not-be-rendered|Private Draft|This must not appear/);
  assert.match(sitemap,/https:\/\/example.test\/events\/42-winter-social\//);
  assert.match(sitemap,/hreflang="ru"/);
  assert.match(sitemap,/<loc>https:\/\/example\.test\/ru\/events\/42-winter-social\/<\/loc>/);
  assert.match(sitemap,/<loc>https:\/\/example\.test\/ru\/events\/44-winter-mixer\/<\/loc>/);
  assert.equal((sitemap.match(/<url>/g)||[]).length,18);
  assert.equal(social.readUInt32BE(16),1200);
  assert.equal(social.readUInt32BE(20),630);
  console.log("SEO prerender tests passed.");
} finally {
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections?.();});
  await rm(output,{recursive:true,force:true});
}
