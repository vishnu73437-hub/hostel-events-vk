import { readFile, mkdir, writeFile } from "node:fs/promises";

const source = await readFile(new URL("../cloudflare/login.js", import.meta.url), "utf8");
const match = source.match(/^export const LOGIN_HTML = String\.raw\x60([\s\S]*)\x60;\s*$/m);
if (!match) throw new Error("Could not extract the maintained EventHub login page.");

let html = match[1];
const banner = '<aside class="pages-preview-notice" role="status"><strong>EventHub · Russia accessibility preview</strong><span>Visual preview only. Account creation, login, email codes and provider sign-in are disabled here; production services remain on the existing Cloudflare Worker.</span></aside>';
html = html.replace("</style>", ".pages-preview-notice{position:relative;z-index:2;display:flex;flex-direction:column;gap:5px;width:min(760px,calc(100% - 32px));margin:14px auto 0;padding:12px 15px;border:1px solid #52ddf066;border-radius:13px;background:#10172beF;color:#eafaff;font:12px/1.5 Inter,system-ui,sans-serif}.pages-preview-notice strong{color:#52ddf0;font-size:13px}.pages-preview-notice span{color:#c1c9dc}@media(max-width:850px){.pages-preview-notice{margin:8px auto 0}}\n</style>");
html = html.replace("<body>", "<body>" + banner);
const liveApi = 'async function api(path,payload){const r=await fetch(path,{method:"POST",credentials:"same-origin",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});let d={};try{d=await r.json()}catch{}if(!r.ok||!d.ok)throw new Error(d.message||t("generic"));return d}';
const previewApi = 'async function api(path,payload){throw new Error("This is a static accessibility preview. Sign-in and registration are not connected.");}';
if (!html.includes(liveApi)) throw new Error("Could not safely disable API calls in the preview build.");
html = html.replace(liveApi, previewApi);
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", html);
await writeFile("dist/404.html", html);
await writeFile("dist/README.txt", "EventHub GitHub Pages accessibility preview. Visual-only build; authentication and API actions are intentionally disabled. Production remains on Cloudflare Workers + D1. Do not configure a custom domain or DNS for this test.");
console.log("Built static EventHub login preview.");
