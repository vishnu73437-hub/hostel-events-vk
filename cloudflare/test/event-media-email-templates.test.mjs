import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFrontendSource } from "../../scripts/frontend-source.mjs";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const api=readFileSync(join(root,"web-api/worker.js"),"utf8");
const auth=readFileSync(join(root,"auth.js"),"utf8");
const frontend=readFrontendSource();
const migration=readFileSync(join(root,"migrations","0015_event_media_and_email_templates.sql"),"utf8");

test("event media migration is additive and enforces one cover and unique object attachment",()=>{
 assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_event_media"));
 assert.ok(migration.includes("object_id TEXT NOT NULL UNIQUE"));
 assert.ok(migration.includes("WHERE is_cover=1"));
 assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_email_templates"));
 assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_email_template_audit"));
 assert.ok(!/DROP\\s+TABLE|DELETE\\s+FROM|ALTER\\s+TABLE\\s+.*DROP/i.test(migration));
});

test("event media APIs enforce event scope, verified image signatures and published-only public reads",()=>{
 assert.ok(api.includes("const publicEventMediaMatch=path.match"));
 assert.ok(api.includes("e.status='active' AND e.active=1 AND e.archived_at IS NULL"));
 assert.ok(api.includes("const adminEventMediaMatch=path.match"));
 assert.ok(api.includes('hasRole(u,["admin","super_admin"],eventId)'));
 assert.ok(api.includes("An event can contain at most 20 photos."));
 assert.ok(api.includes("The uploaded bytes do not match a supported image format."));
 assert.ok(api.includes("const jpeg=b.length>=3"));
 assert.ok(api.includes("png=b.length>=8"));
 assert.ok(api.includes('webp=b.length>=12'));
 assert.ok(api.includes("event_media_attached"));
 assert.ok(api.includes("event_media_deleted"));
 assert.ok(api.includes("eventhub_web_event_media"));
 assert.ok(api.includes('return new Response(null,{status:302,headers:{"Location":getUrl,"Cache-Control":"no-store"'));
 assert.ok(api.includes('const adminGetUrl=await createB2PresignedUrl(env,{method:"GET",key:row.object_key,expiresIn:900})'));
 assert.ok(api.includes('return new Response(stored.body,{status:200,headers:{"Content-Type":row.content_type'));
 assert.ok(api.includes('direct:true,url:putUrl,completeUrl:"/api/storage/objects/"+objectId+"/complete"'));
 assert.ok(api.includes('if(storageCompleteMatch&&method==="POST")'+'{'));
});

test("event media manager supports upload, metadata editing, cover selection and public gallery rendering",()=>{
 assert.ok(frontend.includes('data-form="event-media-upload"'));
 assert.ok(frontend.includes('data-form="event-media-edit"'));
 assert.ok(frontend.includes('data-action="event-media-delete"'));
 assert.ok(frontend.includes('const uploadTarget=String(intent.upload?.url||""),direct=/^https:\\/\\//i.test(uploadTarget);'));
 assert.ok(frontend.includes('if(direct)await apiRequest(String(intent.upload.completeUrl||""),{method:"POST",body:{}});'));
 assert.ok(frontend.includes('name="is_cover"'));
 assert.ok(frontend.includes("createImageBitmap(file)"));
 assert.ok(frontend.includes("canvas.toBlob(resolve,\"image/webp\",0.86)"));
 assert.ok(frontend.includes("function renderEventDetail(id){"));
 assert.ok(frontend.includes("const gallery=Array.isArray(e.media)?e.media:[]"));
 assert.ok(frontend.includes('"/admin/media"'));
 const loaderStart=frontend.indexOf("function loadWorkspaceData(path){");
 const loaderEnd=frontend.indexOf("function header(){",loaderStart);
 const loader=frontend.slice(loaderStart,loaderEnd);
 assert.ok(loader.includes('path==="/admin/media"?"adminMedia"'));
 assert.ok(loader.includes('path==="/admin/email-templates"?"emailTemplates"'));
});

test("email templates are bilingual, versioned, plain-text-only and safely rendered by the Maileroo auth Worker",()=>{
 assert.ok(api.includes("const emailTemplateRoute=path.match"));
 assert.ok(api.includes("Only the Primary Owner can create global templates."));
 assert.ok(api.includes("Only the Primary Owner can send template tests."));
 assert.ok(api.includes("email_verified_at"));
 assert.ok(api.includes('type:"template_preview"'));
 assert.ok(api.includes("allowedPlaceholders"));
 assert.ok(api.includes("Published templates are immutable."));
 assert.ok(api.includes("email_template_published"));
 assert.ok(auth.includes("async function managedEventNotificationEmail(env,type,payload)"));
 assert.ok(auth.includes("escapeEmailHtml(heading)"));
 assert.ok(auth.includes("escapeEmailHtml(body)"));
 assert.ok(auth.includes("scope_event_id IS NULL OR scope_event_id=?"));
 assert.ok(auth.includes("MAILEROO_API_KEY"));
 assert.ok(frontend.includes('data-form="email-template"'));
 assert.ok(frontend.includes('data-action="email-template-publish"'));
 assert.ok(frontend.includes('data-action="email-template-test"'));
 assert.ok(frontend.includes('"/admin/email-templates"'));
});
