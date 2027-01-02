import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFrontendSource, readFrontendCss } from "../../scripts/frontend-source.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const api = readFileSync(join(root, "web-api/worker.js"), "utf8");
const featureMigration = readFileSync(join(root, "migrations", "0005_eventhub_platform_features.sql"), "utf8");
const roleMigration = readFileSync(join(root, "migrations", "0007_four_role_rbac.sql"), "utf8");
const supportMigration = readFileSync(join(root, "migrations", "0008_support_inbox.sql"), "utf8");
const supportCalendarMigration = readFileSync(join(root, "migrations", "0009_support_business_calendar.sql"), "utf8");
const supportAttachmentMigration = readFileSync(join(root, "migrations", "0012_support_private_attachments.sql"), "utf8");
const auth = readFileSync(join(root, "auth.js"), "utf8");
const frontend = readFrontendSource();
const css = readFrontendCss();
const smokeWorkflow = readFileSync(join(root, "..", ".github", "workflows", "web-api-live-check.yml"), "utf8");

const authWrangler = readFileSync(join(root, "wrangler.toml"), "utf8");
const webApiWrangler = readFileSync(join(root, "wrangler-web-api.toml"), "utf8");
const deployedWebApiWrangler = readFileSync(join(root, "web-api", "wrangler.toml"), "utf8");

test("Guest registration event labels resolve localized event-name objects safely", () => {
  const start = frontend.indexOf("function eventRecordName(event){");
  const end = frontend.indexOf("function registrationEventName", start);
  assert.ok(start >= 0 && end > start);
  const renderer = frontend.slice(start, end);
  const createRenderer = new Function("state", renderer + "; return eventRecordName;");
  const english = createRenderer({ lang: "en" });
  const russian = createRenderer({ lang: "ru" });
  const localized = { en: "Hostel Five Party", ru: "Вечеринка общежития № 5" };
  assert.equal(english({ name: localized }), "Hostel Five Party");
  assert.equal(russian({ name: localized }), "Вечеринка общежития № 5");
  assert.equal(english({ title_en: "Winter Social", name: localized }), "Winter Social");
  assert.equal(english({ name: {} }), "Event");
});

test("Volunteer shifts are removed from the Volunteer and Admin workspaces and APIs", () => {
  assert.ok(!frontend.includes('data-action="respond-shift"'));
  assert.ok(!frontend.includes('data-form="volunteer-shift"'));
  assert.ok(!frontend.includes('apiRequest("/api/volunteer/shifts"'));
  assert.ok(!frontend.includes('apiRequest("/api/admin/shifts"'));
  assert.ok(!frontend.includes('data-route="/volunteer/shifts"'));
  assert.ok(!frontend.includes('data-route="/admin/shifts"'));
  assert.ok(!frontend.includes("volunteerShifts"));
  assert.ok(!frontend.includes("shift.view"));
  assert.ok(!api.includes("/api/volunteer/shifts"));
  assert.ok(!api.includes("/api/admin/shifts"));
  assert.ok(!api.includes("/api/organizer/shifts"));
  assert.ok(!api.includes("eventhub_web_volunteer_shifts"));
  assert.ok(frontend.includes('if(path==="/volunteer/shifts")path="/volunteer";'));
  assert.ok(frontend.includes('if(path==="/admin/shifts")path="/admin";'));
});
test("Worker deployment configs preserve the production auth entrypoint and isolated restore database", () => {
  assert.ok(authWrangler.split("\n").includes('main = "auth.js"'));
  assert.ok(authWrangler.includes('APP_ORIGINS = "https://ksmuhostel5.cc.cd"'));
  assert.ok(webApiWrangler.split("\n").includes('main = "web-api/worker.js"'));
  assert.ok(deployedWebApiWrangler.split("\n").includes('main = "worker.js"'));
  for (const config of [webApiWrangler, deployedWebApiWrangler]) {
    assert.ok(config.includes('binding = "DB_RESTORE_TEST"'));
    assert.ok(config.includes('database_id = "5edd6b2e-158b-4758-97df-b4ea06b76a44"'));
    assert.ok(config.includes('service = "eventhub-vk"'));
    assert.ok(config.includes('binding = "DB"'));
  }
});

test("email verification is required once at signup; normal login uses password without sign-in OTP", () => {
  const signupStart = auth.indexOf('if(path==="/auth/register")');
  const verifyStart = auth.indexOf('if(path==="/auth/verify-email")');
  const loginStart = auth.indexOf('if(path==="/auth/login")');
  const logoutStart = auth.indexOf('if(path==="/auth/logout")');
  assert.ok(signupStart >= 0 && verifyStart > signupStart && loginStart > verifyStart && logoutStart > loginStart);
  const signup = auth.slice(signupStart, verifyStart);
  const verify = auth.slice(verifyStart, loginStart);
  const login = auth.slice(loginStart, logoutStart);
  assert.ok(signup.includes('issueChallenge(env,email,"verify_email",id)'));
  assert.ok(signup.includes("'pending'"));
  assert.ok(verify.includes('verifyChallenge(env,email,"verify_email",code)'));
  assert.ok(verify.includes("status='active'"));
  assert.ok(login.includes("passwordVerify(password,account.password_hash)"));
  assert.ok(login.includes("createSession(env,account.id"));
  assert.ok(!auth.includes("/auth/otp/request"));
  assert.ok(!auth.includes("/auth/otp/verify"));
  assert.ok(!api.includes('"otp/request"'));
  assert.ok(!api.includes('"otp/verify"'));
  assert.ok(frontend.includes('data-form="login"'));
  assert.ok(!frontend.includes('data-form="login-otp"'));
});

test("profile updates require an authenticated account and re-verify changed phone numbers", () => {
  const start = api.indexOf('if(path==="/api/me/profile"&&method==="PATCH")');
  const end = api.indexOf('if(path==="/api/logout"', start);
  assert.ok(start >= 0 && end > start, "profile PATCH route must be registered");
  const handler = api.slice(start, end);
  assert.ok(handler.includes("requireUser(request,env)"));
  assert.ok(handler.includes("full_name=?"));
  assert.ok(handler.includes("phone_verified_at=CASE"));
  assert.ok(handler.includes("phoneChanged"));
});

test("registration writes enforce field schemas, atomic capacity and duplicate protection", () => {
  const start = api.indexOf('if(path==="/api/register"&&method==="POST")');
  const end = api.indexOf("const decisionMatch", start);
  assert.ok(start >= 0 && end > start, "registration endpoint must exist");
  const handler = api.slice(start, end);
  assert.ok(handler.includes("registration_schema"));
  assert.ok(handler.includes("unexpected field"));
  assert.ok(handler.includes("INSERT INTO eventhub_web_registrations"));
  assert.ok(handler.includes("SELECT COUNT(*) FROM eventhub_web_registrations"));
  assert.ok(handler.includes("You already have a registration"));
});

test("participants can cancel only their own future registrations and issued passes are revoked", () => {
  assert.ok(api.includes('const cancelMatch=path.match(/^\\/api\\/me\\/registrations\\/([0-9a-f-]+)\\/cancel$/i)'));
  const start = api.indexOf("const cancelMatch=");
  const end = api.indexOf('if(path==="/api/admin/roles"', start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes("r.account_id=?"));
  assert.ok(handler.includes('["pending","waitlisted","approved"]'));
  assert.ok(handler.includes("pass_code=NULL,qr_token_hash=NULL"));
  assert.ok(handler.includes('sendEventNotification(env,r.id,u.id,"registration_cancelled"'));
});

test("transactional email delivery is signed, idempotent and uses the existing Maileroo sender", () => {
  assert.ok(api.includes("EVENTHUB_INTERNAL_SECRET"));
  assert.ok(api.includes('X-EventHub-Signature'));
  assert.ok(api.includes("eventhub_web_email_notifications"));
  assert.ok(api.includes("status='sent'"));
  assert.ok(api.includes("sendRegistrationEmails"));
  assert.ok(auth.includes("verifyInternalSignature"));
  assert.ok(auth.includes("/auth/internal/notify"));
  assert.ok(auth.includes("MAILEROO_API_KEY"));
  assert.ok(auth.includes("smtp.maileroo.com/api/v2/emails"));
  assert.ok(auth.includes("html:htmlBody"));
  for (const type of ["registration_confirmation","registration_update","registration_cancelled","event_reminder","admin_new_registration"]) {
    assert.ok(auth.includes(type), "missing email template " + type);
  }
});

test("failed Maileroo deliveries retry with bounded exponential-safe backoff", () => {
  assert.ok(api.includes("async function retryFailedNotifications(env)"));
  assert.ok(api.includes("n.status='failed' AND n.attempts<5"));
  assert.ok(api.includes("Date.now()-Date.parse(row.updated_at||\"\")<900000"));
  assert.ok(api.includes("await retryFailedNotifications(env)"));
});

test("scheduled reminder delivery is idempotent and uses event local time", () => {
  assert.ok(api.includes("async function sendEventReminders(env)"));
  assert.ok(api.includes('hours<23||hours>25'));
  assert.ok(api.includes('async scheduled(controller,env)'));
  assert.ok(api.includes('await sendEventReminders(env)'));
});

test("the Cloudflare auth proxy forwards the GitHub Pages origin, not the legacy Vercel origin", () => {
  assert.ok(api.includes('const AUTH_ORIGIN = "https://ksmuhostel5.cc.cd"'));
  assert.ok(!api.includes('const AUTH_ORIGIN = "https://eventhub-russia-preview.vercel.app"'));
});

test("Google and Telegram OAuth starts and callbacks are proxied through the Cloudflare web API", () => {
  assert.ok(frontend.includes("https://api.ksmuhostel5.cc.cd/auth/oauth/google/start"));
  assert.ok(!frontend.includes("eventhub-web-api.ksmu.workers.dev"));
  assert.ok(auth.includes("const OAUTH_REDIRECT_BASE=\"https://api.ksmuhostel5.cc.cd/auth/oauth\""));
  assert.ok(frontend.includes("const EVENTHUB_WEB_API = \"https://api.ksmuhostel5.cc.cd\""));
  assert.ok(frontend.includes("https://api.ksmuhostel5.cc.cd/auth/oauth/telegram/start"));
  assert.ok(!frontend.includes("eventhub-vk.ksmu.workers.dev/auth/oauth/"));
  assert.ok(api.includes("const oauthRedirect="));
  assert.ok(api.includes('const expectedMethod=oauthRedirect?"GET":"POST"'));
  assert.ok(api.includes('const target="https://auth.internal/auth/"+path+url.search'));
  assert.ok(api.includes('responseHeaders.Location=location'));
  assert.ok(frontend.includes('accountRequest("oauth/exchange",{code})'));
  assert.ok(auth.includes("export default {"));
  assert.ok(auth.includes("const response = await handleAccountAuth(request, env)"));
  assert.ok(auth.includes("account_oauth_handoffs"));
  assert.ok(auth.includes("consumed_at IS NULL AND expires_at>? RETURNING account_id"));
  assert.ok(auth.includes('APP_URL+"/?oauth_code="'));
  assert.ok(auth.includes("function oauthFlowId(state)"));
  assert.ok(auth.includes('url?.searchParams.get("flow_id")'));
  assert.ok(auth.includes('flowId?"&oauth_flow="+encodeURIComponent(flowId)'));
  assert.ok(frontend.includes('startUrl.searchParams.set("flow_id",flowId)'));
  assert.ok(frontend.includes('new BroadcastChannel("eventhub-oauth-handoff:"+flowId)'));
  assert.ok(!frontend.includes("OAUTH_PENDING_KEY") && !frontend.includes("eventhub-oauth-code"));

  assert.ok(api.includes('"oauth/exchange"'));
});

test("the participant registration form is account-gated and returns to the requested event after sign-in", () => {
  assert.ok(frontend.includes('sessionStorage.setItem("eventhub-return-to",path)'));
  assert.ok(frontend.includes('function consumeReturnTo()'));
  assert.ok(frontend.includes('apiRequest("/api/register"'));
  assert.ok(frontend.includes('data-route="/me/registrations"'));
});


test("administrator event editing and archival are authenticated and preserve registrations", () => {
  const update = api.indexOf("const adminEventMatch=path.match");
  const archive = api.indexOf("const archiveEventMatch=path.match", update);
  assert.ok(update >= 0 && archive > update);
  const editHandler = api.slice(update, archive);
  assert.ok(editHandler.includes('method==="PATCH"'));
  assert.ok(editHandler.includes("requireAdmin(request,env)"));
  assert.ok(editHandler.includes("UPDATE events SET name=?"));
  assert.ok(editHandler.includes("ON CONFLICT(event_id) DO UPDATE"));
  assert.ok(editHandler.includes("registration_schema"));
  const archiveEnd = api.indexOf('if(path==="/api/admin/announcements"', archive);
  const archiveHandler = api.slice(archive, archiveEnd);
  assert.ok(archiveHandler.includes("status='archived',active=0,registration_open=0,archived_at=?"));
  assert.ok(!archiveHandler.includes("DELETE FROM eventhub_web_registrations"));
});

test("registration approvals enforce capacity and disallow repeated or stale decisions", () => {
  const start = api.indexOf("const decisionMatch=path.match");
  const end = api.indexOf("const cancelMatch=path.match", start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes('["pending","waitlisted"].includes(r.status)'));
  assert.ok(handler.includes("SELECT capacity FROM eventhub_web_event_content"));
  assert.ok(handler.includes("status IN ('pending','approved')"));
});

test("administrator can revoke issued QR passes and exports never include QR token hashes", () => {
  const revoke = api.indexOf("const revokeRegistrationMatch=path.match");
  const roles = api.indexOf("const revokeRoleMatch=path.match", revoke);
  assert.ok(revoke >= 0 && roles > revoke);
  const handler = api.slice(revoke, roles);
  assert.ok(handler.includes("status='cancelled',pass_code=NULL,qr_token_hash=NULL"));
  assert.ok(handler.includes("requireAdmin(request,env)"));
  const exportStart = api.indexOf('if(path==="/api/admin/export/registrations.csv"');
  const exportEnd = api.indexOf("// --- Account session inventory", exportStart);
  const exportHandler = api.slice(exportStart, exportEnd);
  assert.ok(exportHandler.includes("Content-Type"));
  assert.ok(exportHandler.includes("form_data_json"));
  assert.ok(!exportHandler.includes("qr_token_hash"));
});

test("global Admin scope is based on a platform-wide role grant, not any event-scoped Admin grant", () => {
  assert.ok(api.includes('const isAdmin=user=>!!user?.roles?.some(r=>["super_admin","admin"].includes(r.role)&&r.event_id==null)'));
  assert.ok(api.includes('const isSuperAdmin=user=>!!user?.roles?.some(r=>r.role==="super_admin"&&r.event_id==null)'));
});

test("only the Primary Owner can assign or revoke Admin privileges and the last Super Admin is protected", () => {
  const assignStart = api.indexOf('if(path==="/api/admin/roles"&&method==="POST")');
  const assignEnd = api.indexOf('if(path==="/api/admin/announcements"&&method==="POST")', assignStart);
  const assignment = api.slice(assignStart, assignEnd);
  assert.ok(assignment.includes('!["admin","volunteer"].includes(role)'));
  assert.ok(assignment.includes('role==="admin"&&!await isPrimaryOwner(u,env)'));
  assert.ok(!assignment.includes('"organizer"'));
  const revokeStart = api.indexOf("const revokeRoleMatch=path.match");
  const revokeEnd = api.indexOf('if(path==="/api/organizer/registrations"', revokeStart);
  const revoke = api.slice(revokeStart, revokeEnd);
  assert.ok(revoke.includes('["admin","super_admin"].includes(role.role)&&!await isPrimaryOwner(u,env)'));
  assert.ok(revoke.includes("The last active Super Admin cannot be removed"));
  assert.ok(revoke.includes("event_id IS NULL AND (SELECT COUNT(*) FROM eventhub_web_roles WHERE role='super_admin' AND event_id IS NULL AND active=1)>1"));
  assert.ok(revoke.includes("deactivated?.meta?.changes"));
  assert.ok(revoke.includes("stillAssigned"));
});

test("Organizer endpoints cannot authorize Organizer users and legacy invitations cannot be accepted", () => {
  assert.ok(api.includes('The Organizer workspace has been retired'));
  assert.ok(api.includes('inv.role!=="volunteer"'));
  assert.ok(api.includes('!["volunteer"].includes(role)'));
  const registrations = api.slice(api.indexOf('if(path==="/api/organizer/registrations"'),api.indexOf('if(path==="/api/admin/export/registrations.csv"'));
  const exports = api.slice(api.indexOf('if(path==="/api/organizer/export/registrations.csv"'),api.indexOf('if(path==="/api/admin/export/attendance.csv"'));
  assert.ok(registrations.includes("if(!isAdmin(u))return fail"));
  assert.ok(exports.includes("if(!isAdmin(u))return fail"));
  assert.ok(!registrations.includes("role='organizer'"));
  assert.ok(!exports.includes("role='organizer'"));
});

test("Admins and Super Admins can open the QR scanner for any active event", () => {
  assert.ok(frontend.includes('["/admin/scan","▣","scanner"]'));
  assert.ok(frontend.includes('if(path==="/admin/scan")return scannerPage(state.adminScanEvents||[],state.lang==="ru"?"Нет активного события для отметки посещения.":"No active event is available for check-in.");'));
  assert.ok(frontend.includes('if(path==="/volunteer/scan")return scannerPage(scannable,state.lang==="ru"?"Нет активного события с разрешением на QR-сканирование для отметки посещения.":"No active event with QR-scanning permission is available for check-in.");'));
  assert.ok(frontend.includes('adminScan:async()=>{try{const p=await workspaceRequest("/api/admin/events");state.adminScanEvents=p.events||[];saveScanEventsCache("admin",state.adminScanEvents);}'));
  assert.ok(!frontend.includes('"/me/scan"'));
  const eventsStart=api.indexOf('if(path==="/api/volunteer/events"&&method==="GET")');
  const eventsEnd=api.indexOf('if(path==="/api/volunteer/scan"&&method==="POST")',eventsStart);
  assert.ok(eventsStart>=0&&eventsEnd>eventsStart);
  const events=api.slice(eventsStart,eventsEnd);
  assert.ok(events.includes("if(isAdmin(u)){"));
  assert.ok(events.includes("WHERE e.status='active' AND e.active=1 AND e.archived_at IS NULL"));
  assert.ok(events.includes("json_array_length(s.permissions_json)>0"));
});

test("Organizer is absent from new role grants, announcements, and storage authorization", () => {
  assert.ok(!api.includes('["admin","organizer","volunteer"].includes(role)'));
  assert.ok(!api.includes('["participants","volunteers","organizers","all"]'));
  assert.ok(!api.includes('hasRole(user,["organizer","admin","super_admin"]'));
  assert.ok(!api.includes('hasRole(u,["organizer","admin","super_admin"]'));
});

test("admin attendance and announcements have authenticated read APIs", () => {
  assert.ok(api.includes('if(path==="/api/admin/announcements"&&method==="GET")'));
  assert.ok(api.includes('if(path==="/api/admin/attendance"&&method==="GET")'));
  const adminAnnouncements = api.slice(api.indexOf('if(path==="/api/admin/announcements"&&method==="GET")'), api.indexOf('if(path==="/api/admin/attendance"', api.indexOf('if(path==="/api/admin/announcements"&&method==="GET")')));
  assert.ok(adminAnnouncements.includes("requireAdmin(request,env)"));
});

test("production workspaces display account-backed data rather than demo metrics or fake role switcher", () => {
  const latestAdmin = frontend.lastIndexOf("function workspaceAdmin(path)");
  const latestLayout = frontend.lastIndexOf("function workspaceLayout(role,path,content)");
  assert.ok(latestAdmin > 100000 && latestLayout > 100000);
  const adminUi = frontend.slice(latestAdmin);
  assert.ok(adminUi.includes("state.adminSummary"));
  assert.ok(adminUi.includes('data-action="archive-event"'));
  assert.ok(adminUi.includes('data-action="revoke-role"'));
  assert.ok(adminUi.includes('data-action="export-admin"'));
  assert.ok(!adminUi.includes("1,284"));
  assert.ok(!adminUi.includes("Jordan Lee"));
  assert.ok(frontend.includes('apiRequest("/api/register"'));
  assert.ok(frontend.includes('apiRequest("/api/me/passes"'));
  assert.ok(frontend.includes('apiRequest("/api/volunteer/scan"'));
});


test("waitlist promotion is FIFO, capacity-aware and uses one conditional update", () => {
  const start = api.indexOf("async function promoteWaitlist");
  const end = api.indexOf("function eventView", start);
  assert.ok(start >= 0 && end > start);
  const helper = api.slice(start, end);
  assert.ok(helper.includes("ORDER BY created_at ASC,id ASC"));
  assert.ok(helper.includes("status IN ('pending','approved')"));
  assert.ok(helper.includes("RETURNING id"));
  assert.ok(helper.includes("registration_update_pending"));
  const cancel = api.slice(api.indexOf("const cancelMatch="), api.indexOf('if(path==="/api/admin/roles"', api.indexOf("const cancelMatch=")));
  assert.ok(cancel.includes("await promoteWaitlist(env,r.event_id,u.id)"));
  const revoke = api.slice(api.indexOf("const revokeRegistrationMatch="), api.indexOf("const revokeRoleMatch="));
  assert.ok(revoke.includes("await promoteWaitlist(env,r.event_id,u.id)"));
});

test("volunteer scanning enforces enabled event checkpoints and active event status", () => {
  const start = api.indexOf('if(path==="/api/volunteer/scan"');
  const end = api.indexOf('return fail("Route not found.",404)', start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes('["entry","proof","exit"].includes(checkpoint)'));
  assert.ok(handler.includes("entry_enabled,proof_storage_enabled,exit_enabled,status,active,archived_at"));
  assert.ok(handler.includes('eventFlags.status!=="active"'));
  assert.ok(handler.includes("if(!enabled)"));
});

test("manual check-in recognizes H5 pass codes without changing signed QR tokens", () => {
  const start = api.indexOf("const PASS_CODE_PATTERN=");
  const end = api.indexOf("function cors(", start);
  assert.ok(start >= 0 && end > start);
  const normalizePassCode = new Function(api.slice(start, end) + "; return normalizePassCode;")();
  assert.equal(normalizePassCode(" h5-wfxm1ddlqzh7 "), "H5-WFXM1DDLQZH7");
  assert.equal(normalizePassCode("H5-AB_CD-EF1234"), "H5-AB_CD-EF1234");
  assert.equal(normalizePassCode("H5-WFXM1DDLQZH"), "");
  assert.equal(normalizePassCode("eyJyZWdpc3RyYXRpb25JZCI6IjEyMzQ1In0.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"), "");
});

test("manual check-in verifies H5 pass codes against the approved registration and selected event", () => {
  const scanStart = api.indexOf('if(path==="/api/volunteer/scan"&&method==="POST")');
  const scanEnd = api.indexOf("const emailTemplateRoute", scanStart);
  assert.ok(scanStart >= 0 && scanEnd > scanStart);
  const scan = api.slice(scanStart, scanEnd);
  assert.ok(scan.includes("raw.length<15"));
  assert.ok(scan.includes("normalizePassCode(raw)"));
  assert.ok(scan.includes("WHERE pass_code=? AND event_id=?"));
  assert.ok(scan.includes('r.status!=="approved"'));
  assert.ok(scan.includes("verifyPass(raw,env)"));
  assert.ok(scan.includes("WHERE id=? AND event_id=? AND qr_token_hash=?"));
  const syncStart = api.indexOf('if(path==="/api/volunteer/scan/sync"&&method==="POST")');
  const syncEnd = api.indexOf('if(path==="/api/storage/uploads"&&method==="POST")', syncStart);
  assert.ok(syncStart >= 0 && syncEnd > syncStart);
  const sync = api.slice(syncStart, syncEnd);
  assert.ok(sync.includes("normalizePassCode(raw)"));
  assert.ok(sync.includes("WHERE pass_code=? AND event_id=?"));
  assert.ok(sync.includes("pass.pass_code!==passCode"));
  assert.ok(sync.includes("verifyPass(raw,env)"));
  assert.ok(frontend.includes('minlength="15"'));
  assert.ok(frontend.includes("QR pass token or H5 pass code"));
});

test("pass tokens bind to the current pass code so a reissued pass invalidates the old QR", async () => {
  const start = api.indexOf("const b64url =");
  const end = api.indexOf("const PASS_CODE_PATTERN=", start);
  assert.ok(start >= 0 && end > start);
  const helpers = new Function("const encoder=new TextEncoder();" + api.slice(start, end) + "; return {passToken,verifyPass,digest};")();
  const env = { PASS_SIGNING_SECRET: "test-signing-secret" };
  const legacy = await helpers.passToken("reg-1", 4, env);
  assert.equal((await helpers.verifyPass(legacy, env)).v, 1);
  const oldPass = "H5-AAAAAAAAAAAA", newPass = "H5-BBBBBBBBBBBB";
  const oldToken = await helpers.passToken("reg-1", 4, env, oldPass);
  const newToken = await helpers.passToken("reg-1", 4, env, newPass);
  assert.notEqual(oldToken, newToken);
  assert.notEqual(await helpers.digest(oldToken), await helpers.digest(newToken));
  const payload = await helpers.verifyPass(newToken, env);
  assert.equal(payload.v, 2);
  assert.equal(payload.passCode, newPass);
  assert.equal(await helpers.verifyPass(newToken, { PASS_SIGNING_SECRET: "wrong" }), null);
});

test("Admins and Super Admins can reissue an approved pass and invalidate the old pass", () => {
  const start = api.indexOf("const reissueRegistrationMatch=");
  const end = api.indexOf("const revokeRegistrationMatch=", start);
  assert.ok(start >= 0 && end > start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes("path.match(/^\\/api\\/admin\\/registrations\\/([0-9a-f-]+)\\/reissue-pass$/i)"));
  assert.ok(handler.includes("requireAdmin(request,env)"));
  assert.ok(handler.includes('r.status!=="approved"'));
  assert.ok(handler.includes('const pass="H5-"+token(9).toUpperCase()'));
  assert.ok(handler.includes("passToken(r.id,r.event_id,env,pass)"));
  assert.ok(handler.includes("pass_code=?,qr_token_hash=?,updated_at=? WHERE id=? AND status='approved'"));
  assert.ok(!handler.includes("status='cancelled'"));
  assert.ok(handler.includes('audit(env,u.id,"registration_pass_reissued","registration",r.id'));
  assert.ok(api.includes('const pass="H5-"+token(9).toUpperCase(),qr=await passToken(r.id,r.event_id,env,pass),hash=await digest(qr);'));
  const passRoute = api.slice(api.indexOf("const passMatch=path.match"), api.indexOf('if(path==="/api/me/registrations"'));
  assert.ok(passRoute.includes("legacyToken=await passToken(r.id,r.event_id,env),currentToken=await passToken(r.id,r.event_id,env,r.pass_code)"));
  assert.ok(passRoute.includes("(await digest(legacyToken))===r.qr_token_hash?legacyToken:currentToken"));
  assert.ok(frontend.includes('data-action="reissue-pass"'));
  assert.ok(frontend.includes('if(action==="reissue-pass")'));
  assert.ok(frontend.includes('apiRequest("/api/admin/registrations/"+encodeURIComponent(id)+"/reissue-pass"'));
});

test("Admins and Super Admins can reset attendance for one registration and checkpoint", () => {
  const start = api.indexOf('if(path==="/api/admin/attendance/reset"&&method==="POST")');
  const end = api.indexOf("const reissueRegistrationMatch=", start);
  assert.ok(start >= 0 && end > start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes("requireAdmin(request,env)"));
  assert.ok(handler.includes('/^[0-9a-f-]{36}$/i.test(registrationId)'));
  assert.ok(handler.includes('["entry","proof","exit"].includes(checkpoint)'));
  assert.ok(handler.includes("DELETE FROM eventhub_web_attendance WHERE registration_id=? AND event_id=? AND checkpoint=?"));
  assert.ok(handler.includes("DELETE FROM eventhub_web_offline_scan_batches WHERE registration_id=? AND event_id=? AND checkpoint=?"));
  assert.ok(handler.includes('audit(env,u.id,"attendance_reset","registration",r.id'));
  assert.ok(handler.includes("deletedAttendance") && handler.includes("deletedOfflineScans"));
  const listStart = api.indexOf('if(path==="/api/admin/attendance"&&method==="GET")');
  const list = api.slice(listStart, start);
  assert.ok(list.includes("a.registration_id"));
  assert.ok(frontend.includes('data-action="reset-attendance"'));
  assert.ok(frontend.includes(">Reset everything</button>"));
  assert.ok(frontend.includes('if(action==="reset-attendance")'));
  assert.ok(frontend.includes('apiRequest("/api/admin/attendance/reset",{method:"POST",body:{registrationId,checkpoint,reason}}'));
});

test("Attendance dashboard, audit filters, help desk, reset-all and pass notifications are wired", () => {
  const attendanceStart = api.indexOf('if(path==="/api/admin/attendance"&&method==="GET")');
  const attendanceEnd = api.indexOf('if(path==="/api/admin/attendance/reset"', attendanceStart);
  const attendance = api.slice(attendanceStart, attendanceEnd);
  assert.ok(attendance.includes("if(checkpoint){conditions.push(\"a.checkpoint=?\")"));
  assert.ok(attendance.includes("if(q){const needle="));
  assert.ok(attendance.includes("summary={eventId,registered:"));
  assert.ok(attendance.includes("env.DB.prepare(\"SELECT COUNT(*) AS n FROM eventhub_web_registrations WHERE event_id=? AND status='approved'\")"));
  const auditStart = api.indexOf('if(path==="/api/admin/audit"&&method==="GET")');
  const audit = api.slice(auditStart, attendanceStart);
  assert.ok(audit.includes('url.searchParams.get("q")'));
  assert.ok(audit.includes('url.searchParams.get("action")'));
  assert.ok(audit.includes("LIMIT 1000"));
  const resetAllStart = api.indexOf('const resetAllAttendanceMatch=');
  const resetAll = api.slice(resetAllStart, api.indexOf('const reissueRegistrationMatch=', resetAllStart));
  assert.ok(resetAll.includes("requireAdmin(request,env)"));
  assert.ok(resetAll.includes("attendance_reset_all"));
  assert.ok(resetAll.includes("DELETE FROM eventhub_web_attendance WHERE registration_id=? AND event_id=?"));
  assert.ok(resetAll.includes("DELETE FROM eventhub_web_offline_scan_batches WHERE registration_id=? AND event_id=?"));
  assert.ok(resetAll.includes("reason"));
  const lookupStart = api.indexOf('if(path==="/api/admin/registrations/lookup"&&method==="GET")');
  const lookup = api.slice(lookupStart, resetAllStart);
  assert.ok(lookup.includes("requireAdmin(request,env)"));
  assert.ok(lookup.includes("a.phone"));
  assert.ok(lookup.includes("r.pass_code"));
  assert.ok(lookup.includes("checkpoints:"));
  const reissueStart = api.indexOf('const reissueRegistrationMatch=');
  const reissue = api.slice(reissueStart, api.indexOf('const revokeRegistrationMatch=', reissueStart));
  assert.ok(reissue.includes('sendEventNotification(env,r.id,r.account_id,"registration_pass_reissued"'));
  assert.ok(reissue.includes("...(reason?{reason}:{})"));
  const revoke = api.slice(api.indexOf('const revokeRegistrationMatch='), api.indexOf('const revokeRoleMatch=', api.indexOf('const revokeRegistrationMatch=')));
  assert.ok(revoke.includes('const b=await request.json().catch(()=>null),reason='));
  assert.ok(api.includes('registration_pass_reissued'));
  assert.ok(auth.includes('registration_pass_reissued'));
  assert.ok(auth.includes('Pass reissued'));
  assert.ok(frontend.includes('data-form="admin-attendance-filter"'));
  assert.ok(frontend.includes('data-form="admin-help-desk"'));
  assert.ok(frontend.includes('if(kind==="admin-help-desk")'));
  assert.ok(frontend.includes('data-action="print-attendance"'));
  assert.ok(frontend.includes('data-form="admin-audit-filter"'));
  assert.ok(frontend.includes('if(kind==="admin-audit-filter")'));
  assert.ok(frontend.includes('data-action="export-audit"'));
  assert.ok(frontend.includes('data-action="reset-all-attendance"'));
  assert.ok(frontend.includes('function requestReason(message)'));
  assert.ok(frontend.includes('Upcoming event reminder'));
  assert.ok(frontend.includes('startAttendanceAutoRefresh()'));
});

test("Door mode, offline rejected scans, cached scanner events and PWA update support exist", () => {
  const door = readFileSync(join(root, "..", "assets", "hostel5-door.js"), "utf8");
  const boot = readFileSync(join(root, "..", "assets", "hostel5-boot.js"), "utf8");
  const sw = readFileSync(join(root, "..", "service-worker.js"), "utf8");
  assert.ok(door.includes("addRecentScan"));
  assert.ok(door.includes("requestWakeLock"));
  assert.ok(door.includes("printTable"));
  assert.ok(frontend.includes('data-action="toggle-door-mode"'));
  assert.ok(frontend.includes('class="scan-result'));
  assert.ok(frontend.includes('role="status" aria-live="assertive"'));
  assert.ok(frontend.includes("scanner-layout'+(state.doorMode?' door-mode':'')+'"));
  assert.ok(frontend.includes("saveScanEventsCache(\"volunteer\",state.volunteerEvents)"));
  assert.ok(frontend.includes("loadScanEventsCache(\"admin\")"));
  assert.ok(frontend.includes("Needs attention"));
  assert.ok(frontend.includes('data-action="retry-rejected-scan"'));
  assert.ok(frontend.includes('data-action="remove-rejected-scan"'));
  assert.ok(frontend.includes('navigator.serviceWorker.addEventListener("message"'));
  assert.ok(frontend.includes('playScanTone'));
  assert.ok(boot.includes("eventhub-update-banner"));
  assert.ok(boot.includes("A new EventHub version is available."));
  assert.ok(sw.includes('event.tag !== "eventhub-scan-sync"'));
  assert.ok(sw.includes("eventhub-sync-scans"));
  assert.ok(sw.includes("/assets/hostel5-door.js"));
});

test("Public forms support rate limiting, optional Turnstile and support attachment warnings", () => {
  const migration = readFileSync(join(root, "migrations", "0025_web_rate_limits.sql"), "utf8");
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_rate_limits"));
  assert.ok(api.includes("async function enforceRateLimit"));
  assert.ok(api.includes("async function verifyTurnstile"));
  assert.ok(api.includes('if(path==="/api/public/config"&&method==="GET")'));
  assert.ok(api.includes('enforceRateLimit(env,request,"register",20,60)'));
  assert.ok(api.includes('enforceRateLimit(env,request,"support",10,60)'));
  assert.ok(api.includes("verifyTurnstile(request,env,body)"));
  assert.ok(api.includes("verifyTurnstile(request,env,b)"));
  assert.ok(frontend.includes("function loadTurnstileScript"));
  assert.ok(frontend.includes("turnstileWidget()"));
  assert.ok(frontend.includes("turnstileToken()"));
  assert.ok(frontend.includes("NOT VIRUS-SCANNED"));
  assert.ok(frontend.includes("antivirus"));
});

test("CSV downloads neutralize spreadsheet formulas in participant-supplied values", () => {
  const exports = api.slice(api.indexOf('if(path==="/api/organizer/export/registrations.csv"'), api.indexOf('return fail("Route not found.",404)'));
  assert.equal((exports.match(/const cell=value=>/g)||[]).length,3);
  assert.ok(exports.includes("safe=/^["));
  assert.ok(exports.includes("safe.replace(/\"/g"));
  assert.ok(exports.includes("Content-Type"));
});

test("role assignment reactivates existing unique grants and validates event scope", () => {
  const start = api.indexOf('if(path==="/api/admin/roles"&&method==="POST")');
  const end = api.indexOf('if(path==="/api/admin/announcements"&&method==="POST")', start);
  const handler = api.slice(start,end);
  assert.ok(handler.includes("SELECT id,active FROM eventhub_web_roles"));
  assert.ok(handler.includes("UPDATE eventhub_web_roles SET active=1"));
  assert.ok(handler.includes("eventhub_web_staff"));
  assert.ok(handler.includes("archived_at IS NULL"));
});


test("email and ISO date validation use actual whitespace and digit character classes", () => {
  assert.ok(api.includes("!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)"));
  assert.ok(api.includes("!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(time)"));
  assert.ok(api.includes("/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(value))"));
  assert.ok(api.includes("/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)"));
});
test("guest pass download, event calendar export and admin registration filters are connected", () => {
  assert.ok(frontend.includes('data-action="download-pass"'));
  assert.ok(frontend.includes('data-action="add-calendar"'));
  assert.ok(frontend.includes("text/calendar;charset=utf-8"));
  assert.ok(frontend.includes('data-form="admin-registration-filter"'));
  assert.ok(frontend.includes("state.adminRegistrationQuery"));
});


test("administrator audit history is authenticated and excludes secret-bearing fields", () => {
  const start = api.indexOf('if(path==="/api/admin/audit"&&method==="GET")');
  const end = api.indexOf('if(path==="/api/admin/attendance"&&method==="GET")', start);
  assert.ok(start >= 0 && end > start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes("requireAdmin(request,env)"));
  assert.ok(handler.includes("eventhub_web_audit"));
  assert.ok(handler.includes("details_json"));
  assert.ok(!handler.includes("password_hash"));
  assert.ok(!handler.includes("qr_token_hash"));
});

test("administrator attendance CSV export is authenticated and contains no QR tokens", () => {
  const start = api.indexOf('if(path==="/api/admin/export/attendance.csv"&&method==="GET")');
  const end = api.indexOf('if(path==="/api/admin/export/registrations.csv"&&method==="GET")', start);
  assert.ok(start >= 0 && end > start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes("requireAdmin(request,env)"));
  assert.ok(handler.includes("Content-Type"));
  assert.ok(handler.includes("eventhub_web_attendance"));
  assert.ok(handler.includes("const safe=/^[\\t =+\\-@]/.test(raw)"));
  assert.ok(!handler.includes("qr_token_hash"));
});

test("audit and attendance export are connected to the active administrator workspace", () => {
  const sidebar = frontend.lastIndexOf("function roleSidebar(role,path)");
  const loader = frontend.lastIndexOf("function loadWorkspaceData(path)");
  const admin = frontend.lastIndexOf("function workspaceAdmin(path)");
  assert.ok(frontend.slice(sidebar).includes('["/admin/audit","◷","auditLog"]'));
  assert.ok(frontend.slice(loader).includes('path==="/admin/audit"?"adminAudit"'));
  assert.ok(frontend.slice(loader).includes('workspaceRequest("/api/admin/audit"'));
  assert.ok(frontend.slice(admin).includes('if(path==="/admin/audit")'));
  assert.ok(frontend.slice(admin).includes('data-action="export-attendance"'));
  assert.ok(frontend.includes('apiRequest("/api/admin/export/attendance.csv"') || frontend.includes('"/api/admin/export/attendance.csv"'));
});

test("volunteer event switching refreshes checkpoint options and blocks empty/invalid scan submissions", () => {
  const helperStart = frontend.lastIndexOf("function syncVolunteerCheckpointOptions(eventId)");
  const scanStart = frontend.lastIndexOf("async function submitScannedPass(raw)");
  const scanEnd = frontend.indexOf("function header(){", scanStart);
  const changeStart = frontend.indexOf('window.addEventListener("change",ev=>{');
  assert.ok(helperStart >= 0 && scanStart > helperStart && scanEnd > scanStart && changeStart >= 0);
  const helper = frontend.slice(helperStart, scanStart);
  const scan = frontend.slice(scanStart, scanEnd);
  const change = frontend.slice(changeStart);
  for (const checkpoint of ["entry_enabled", "proof_storage_enabled", "exit_enabled"]) assert.ok(helper.includes(checkpoint));
  assert.ok(helper.includes("select.disabled=choices.length===0"));
  assert.ok(scan.includes('["entry","proof","exit"].includes(checkpoint)'));
  assert.ok(scan.includes("Select an assigned event before scanning."));
  assert.ok(scan.includes("This event has no enabled checkpoint available for scanning."));
  assert.ok(change.includes("syncVolunteerCheckpointOptions(ev.target.value)"));
});

test("participant cancellation click handler uses the actual clicked control", () => {
  const start = frontend.indexOf('if(action==="cancel-registration"){');
  const end = frontend.indexOf('if(action==="request-recovery")', start);
  assert.ok(start >= 0 && end > start);
  const handler = frontend.slice(start, end);
  assert.ok(handler.includes('actionEl.dataset.id'));
  assert.ok(handler.includes('actionEl.disabled=true'));
  assert.ok(!handler.includes('b.dataset.id'));
  assert.ok(!handler.includes('b.disabled'));
});

test("signed-in public header exposes the production logout action", () => {
  const start = frontend.lastIndexOf("function header(){");
  const end = frontend.indexOf("\n}", start);
  assert.ok(start >= 0 && end > start);
  const header = frontend.slice(start, end);
  assert.ok(header.includes('data-action="logout"'));
  assert.ok(header.includes('class="account-menu"'));
  assert.ok(header.includes('data-action="logout"'));
});

test("public event catalogue combines text search with category filters", () => {
  const filterStart = frontend.lastIndexOf("function filteredPublicEvents()");
  const rendererStart = frontend.lastIndexOf("function renderEventsPage()");
  const inputStart = frontend.indexOf('document.addEventListener("input",ev=>');
  assert.ok(filterStart >= 0 && rendererStart > filterStart && inputStart > rendererStart);
  const filter = frontend.slice(filterStart, rendererStart);
  const renderer = frontend.slice(rendererStart, frontend.indexOf("function announcementCard", rendererStart));
  const input = frontend.slice(inputStart, frontend.indexOf('document.addEventListener("change",ev=>', inputStart));
  assert.ok(filter.includes("matchesQuery&&matchesCategory&&matchesDate&&matchesAvailability"));
  assert.ok(filter.includes('dateMode==="upcoming"'));
  assert.ok(filter.includes('availability==="open"'));
  assert.ok(filter.includes('category==="all"'));
  assert.ok(renderer.includes('data-action="filter-category"'));
  assert.ok(renderer.includes('id="event-date-filter"'));
  assert.ok(renderer.includes('id="event-availability-filter"'));
  assert.ok(renderer.includes('aria-pressed='));
  assert.ok(input.includes("filteredPublicEvents()"));
  assert.ok(input.includes('event-date-filter') || frontend.includes('event-date-filter"){state.eventDateFilter'));
});

test("platform extension routes are backed by authorization, idempotency and unique-vote constraints", () => {
  for (const route of ["/api/admin/sessions","/api/admin/ticket-types","/api/admin/staff/invitations","/api/staff/invitations/accept","/api/me/inbox","/api/me/notification-preferences","/api/events/discussions","/api/events/polls/vote","/api/events/surveys/respond","/api/admin/certificates/issue","/api/volunteer/scan/sync"]) assert.ok(api.includes(route));
  assert.ok(api.includes("eventhub_web_offline_scan_batches"));
  assert.ok(api.includes("client_scan_id"));
  assert.ok(api.includes("hasRole(u,[\"admin\",\"super_admin\"],eventId)"));
  assert.ok(featureMigration.includes("UNIQUE(poll_id,account_id)"));
});

test("account session inventory only exposes and revokes sessions belonging to the current account", () => {
  const start = api.indexOf('if(path==="/api/me/sessions"&&method==="GET")');
  const end = api.indexOf("// --- Event platform extensions", start);
  assert.ok(start >= 0 && end > start);
  const block = api.slice(start, end);
  assert.ok(block.includes("WHERE account_id=?"));
  assert.ok(block.includes("s.id===u.session_id"));
  assert.ok(block.includes('path.match(/^\\/api\\/me\\/sessions\\/'));
  assert.ok(block.includes("id<>?"));
});
test("registration email notifications create inbox entries and respect preferences", () => {
  const start = api.indexOf("async function sendEventNotification(");
  const end = api.indexOf("async function sendRegistrationEmails", start);
  const block = api.slice(start, end);
  assert.ok(block.includes("eventhub_web_inbox"));
  assert.ok(block.includes("eventhub_web_notification_preferences"));
  assert.ok(block.includes("preferences?.email_enabled===0"));
});

test("participant workspace registrations, passes, inbox and sessions render real API data rather than sample identities", () => {
  const start = frontend.indexOf("function workspaceParticipant(path){");
  const end = frontend.indexOf("\nfunction workspaceVolunteer(path){", start);
  const block = frontend.slice(start, end);
  assert.ok(block.includes("state.registrations"));
  assert.ok(block.includes("state.passes"));
  assert.ok(block.includes("state.inbox"));
  assert.ok(block.includes("state.sessions"));
  assert.ok(!block.includes("Alex Morgan"));
  assert.ok(!block.includes("23 Jan 2027"));
  assert.ok(!block.includes("fake-action"));
});

test("participant inbox and session controls call authenticated server routes", () => {
  assert.ok(frontend.includes('data-action="mark-notification-read"'));
  assert.ok(frontend.includes('data-action="revoke-session"'));
  assert.ok(frontend.includes('data-action="revoke-other-sessions"'));
  assert.ok(frontend.includes('"/api/me/inbox/read"'));
  assert.ok(frontend.includes('"/api/me/sessions/revoke-others"'));
  const guestLoader=frontend.slice(frontend.lastIndexOf("function loadWorkspaceData(path)"),frontend.lastIndexOf("function renderWorkspace(path,role)"));
  assert.ok(guestLoader.includes('key=(path.startsWith("/me/support")?"guestSupport:":"guest:")+path;'));
  assert.ok(guestLoader.includes('state.adminScanEvents=p.events||[]'));
});

test("guest workspace cache keys follow the active My Hub tab and My passes uses one request with refresh", () => {
  const loaderStart=frontend.lastIndexOf("function loadWorkspaceData(path)");
  const guestLoader=frontend.slice(loaderStart,frontend.lastIndexOf("function renderWorkspace(path,role)"));
  const renderStart=frontend.indexOf("function renderWorkspace(path,role){");
  const renderBlock=frontend.slice(renderStart,frontend.indexOf("function renderGuestSupport(path){",renderStart));
  assert.ok(guestLoader.includes('key=(path.startsWith("/me/support")?"guestSupport:":"guest:")+path;'));
  assert.ok(renderBlock.includes('role==="guest"?(path.startsWith("/me/support")?"guestSupport:":"guest:")+path:'));
  assert.ok(guestLoader.includes('workspaceRequest("/api/me/passes")'));
  assert.ok(guestLoader.includes('state.passesError=error.message||"The pass request failed."'));
  assert.ok(!guestLoader.includes('Promise.allSettled(approved.map(reg=>apiRequest("/api/me/pass/"'));
  assert.ok(frontend.includes('data-action="refresh-passes"'));
  assert.ok(frontend.includes('document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshPasses();});'));
  assert.ok(frontend.includes('window.addEventListener("focus",()=>{if(document.visibilityState!=="hidden")refreshPasses();});'));
  assert.ok(frontend.includes('data-action="retry-passes"'));
  assert.ok(frontend.includes('if(action==="retry-passes"){ev.preventDefault();refreshWorkspaceCache();render();return;}'));
  assert.equal((frontend.match(/if\(action==="download-pass"\)\{/g)||[]).length,1);
  assert.ok(frontend.includes('KSMU-Hostel-5-pass-'));
  assert.ok(frontend.includes('This pass has no QR token.'));
});

test("My passes upgrades cover direct links, full-screen QR, validity, actions, templates and bilingual copy", () => {
  const migration=readFileSync(join(root,"migrations","0026_pass_templates.sql"),"utf8");
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_pass_templates"));
  assert.ok(migration.includes("background_object_id"));
  assert.ok(migration.includes("logo_object_id"));
  assert.ok(migration.includes("layout TEXT NOT NULL DEFAULT 'cover'"));
  assert.ok(!/DROP\\s+TABLE|DELETE\\s+FROM|ALTER\\s+TABLE\\s+.*DROP/i.test(migration));
  assert.ok(api.includes('if(passMatch&&method==="GET")'));
  assert.ok(api.includes('if(path==="/api/me/passes"&&method==="GET")'));
  assert.ok(api.includes("PASS_ROW_SQL"));
  assert.ok(api.includes("e.status AS event_status"));
  assert.ok(api.includes("e.archived_at AS event_archived_at"));
  assert.ok(api.includes("c.category"));
  assert.ok(api.includes("cover_media_id"));
  assert.ok(api.includes("eventhub_web_attendance"));
  assert.ok(api.includes("checkedInAt"));
  assert.ok(api.includes("validForEntry:eventState===\"active\""));
  assert.ok(api.includes('eventState=archived?"archived":cancelled?"cancelled":"active"'));
  assert.ok(api.includes('const publicPassMediaMatch=path.match'));
  assert.ok(api.includes('purpose IN (\'pass_background\',\'pass_logo\')'));
  assert.ok(api.includes('if(path==="/api/admin/pass-templates"&&method==="GET")'));
  assert.ok(api.includes('if(path==="/api/admin/pass-templates"&&method==="PUT")'));
  assert.ok(api.includes('if(path==="/api/admin/pass-templates"&&method==="DELETE")'));
  assert.ok(api.includes('Only a Super Admin can change the global pass style.'));
  assert.ok(api.includes('Only a Super Admin can reset the global pass style.'));
  assert.ok(api.includes('pass_template_updated'));
  assert.ok(api.includes('pass_template_reset'));
  assert.ok(api.includes('"pass_background","pass_logo"'));
  assert.ok(api.includes('Only a Super Admin can upload global pass style images.'));
  assert.ok(api.includes('notificationType==="registration_pass_reissued"?"/me/pass/"+encodeURIComponent(registrationId)'));
  const passBlock=frontend.slice(frontend.indexOf('if(path==="/me/pass"||path.startsWith("/me/pass/")){'),frontend.indexOf('if(path==="/me/profile")',frontend.indexOf('if(path==="/me/pass"||path.startsWith("/me/pass/")){')));
  assert.ok(passBlock.includes('href="/me/pass"'));
  assert.ok(frontend.includes('if(path==="/me/pass"||path.startsWith("/me/pass/")){'));
  assert.ok(frontend.includes('if(role==="guest"&&path.startsWith("/me/pass/"))return t("myPass");'));
  assert.ok(frontend.includes('data-route="/me/pass/\'+safeText(next.id)+\'"'));
  assert.ok(frontend.includes('data-action="show-qr"'));
  assert.ok(frontend.includes('data-action="close-qr"'));
  assert.ok(frontend.includes('class="pass-qr-overlay"'));
  assert.ok(frontend.includes('navigator.wakeLock.request("screen")'));
  assert.ok(frontend.includes('data-action="copy-pass-code"'));
  assert.ok(frontend.includes('data-action="add-pass-calendar"'));
  assert.ok(frontend.includes('data-action="share-pass"'));
  assert.ok(frontend.includes('data-action="download-pass"'));
  assert.ok(frontend.includes('data-action="refresh-passes"'));
  assert.ok(frontend.includes('Valid for entry'));
  assert.ok(frontend.includes('Действителен для входа'));
  assert.ok(frontend.includes('Expired'));
  assert.ok(frontend.includes('Event cancelled'));
  assert.ok(frontend.includes('Event archived'));
  assert.ok(frontend.includes('Checked in at entry'));
  assert.ok(frontend.includes('template.showVenue'));
  assert.ok(frontend.includes('pass-cat-'));
  assert.ok(frontend.includes('class="glass panel pass-past"'));
  assert.ok(frontend.includes('All your passes have expired or ended.'));
  assert.ok(frontend.includes('Your registration is awaiting review.'));
  assert.ok(frontend.includes('pass-layout-'));
  assert.ok(frontend.includes('Pass not found.'));
  assert.ok(frontend.includes('data-form="pass-template"'));
  assert.ok(frontend.includes('pass-template-preview'));
  assert.ok(frontend.includes('data-action="reset-pass-template"'));
  assert.ok(frontend.includes('data-action="load-pass-template"'));
  assert.ok(frontend.includes('"/admin/pass-templates"'));
  assert.ok(frontend.includes('uploadEventImageObject(eventId,backgroundFile,"pass_background")'));
  assert.ok(frontend.includes('uploadEventImageObject(eventId,logoFile,"pass_logo")'));
  assert.ok(frontend.includes('Live preview'));
  assert.ok(frontend.includes('Reset to default'));
  assert.ok(frontend.includes('function passCountLabel(n,en)'));
  assert.ok(frontend.includes('pass-cat-\'+(allowed.includes(cat)?cat:"other")'));
});

test("offline volunteer scans remain pending locally until server verification", () => {
  const start = frontend.indexOf('const OFFLINE_SCAN_DB="eventhub-offline-scans-v1"');
  const end = frontend.indexOf("function renderCertificate(verificationCode)", start);
  const block = frontend.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.ok(block.includes("indexedDB.open"));
  assert.ok(block.includes("/api/volunteer/scan/sync"));
  assert.ok(block.includes("filter(item=>item.ok)"));
  assert.ok(block.includes("Saved offline on this device. This is not recorded attendance"));
});

test("targeted announcements are administrator-only, audience-scoped and recorded in the inbox", () => {
  const start = api.indexOf('if(path==="/api/admin/announcements/targeted"&&method==="POST")');
  const end = api.indexOf("// --- Discussions, polls and surveys ---", start);
  assert.ok(start >= 0 && end > start);
  const block = api.slice(start, end);
  assert.ok(block.includes("requireAdmin(request,env)"));
  assert.ok(block.includes("eventhub_web_staff"));
  assert.ok(block.includes("eventhub_web_registrations"));
  assert.ok(block.includes("eventhub_web_inbox"));
  assert.ok(block.includes("accounts.length>500"));
  assert.ok(block.includes("more than 500 accounts"));
});
test("participant notification preferences are connected to the active inbox UI", () => {
  assert.ok(frontend.includes('data-form="notification-preferences"'));
  assert.ok(frontend.includes('"/api/me/notification-preferences"'));
  assert.ok(frontend.includes('"/api/me/inbox"'));
});


test("multi-session registration validates live ticket inventory and atomically creates participant-owned tickets", () => {
  const start = api.indexOf('if(path==="/api/register"&&method==="POST")');
  const end = api.indexOf("const decisionMatch", start);
  const handler = api.slice(start, end);
  assert.ok(handler.includes("body?.ticketSelections"));
  assert.ok(handler.includes("eventhub_web_ticket_types"));
  assert.ok(handler.includes("eventhub_web_sessions"));
  assert.ok(handler.includes("sales_start"));
  assert.ok(handler.includes("sales_end"));
  assert.ok(handler.includes("INSERT INTO eventhub_web_registration_tickets"));
  assert.ok(handler.includes("holder_account_id"));
  assert.ok(handler.includes("env.DB.batch(statements)"));
  assert.ok(handler.includes("quantity"));
  assert.ok(handler.includes("Please review your selections."));
});

test("participant ticket list and transfer routes are removed while passes and issued certificates stay", () => {
  assert.ok(!api.includes('/api/me/tickets'));
  assert.ok(!frontend.includes('/api/me/tickets'));
  assert.ok(!frontend.includes('/me/tickets'));
  assert.ok(!frontend.includes('ticket-transfer'));
  assert.ok(!frontend.includes('toggle-ticket-transfer'));
  assert.ok(api.includes('if(passMatch&&method==="GET")'));
  assert.ok(api.includes('if(path==="/api/admin/ticket-types"&&method==="GET")'));
  assert.ok(frontend.includes('/api/admin/ticket-types'));
  assert.ok(frontend.includes('ticketSelections=ticketSelections'));
  const certificatesStart = api.indexOf('if(path==="/api/me/certificates"&&method==="GET")');
  const issueStart = api.indexOf('if(path==="/api/admin/certificates/issue"&&method==="POST")', certificatesStart);
  assert.ok(certificatesStart >= 0 && issueStart > certificatesStart);
  assert.ok(api.slice(certificatesStart, issueStart).includes("WHERE c.account_id=?"));
});

test("public registration UI loads sessions and ticket inventory, and submits ticket selections", () => {
  const catalogStart = frontend.lastIndexOf("function loadRegistrationCatalog(eventId){");
  const catalogEnd = frontend.indexOf("function registrationTicketPrice", catalogStart);
  assert.ok(catalogStart >= 0 && catalogEnd > catalogStart);
  const catalog = frontend.slice(catalogStart, catalogEnd);
  assert.ok(catalog.includes("/api/public/events/"));
  assert.ok(catalog.includes("/sessions"));
  assert.ok(catalog.includes("/tickets"));
  const start = frontend.lastIndexOf("function renderRegistration(id){");
  const end = frontend.indexOf("function renderAuth(kind){", start);
  assert.ok(start >= 0 && end > start);
  const screen = frontend.slice(start, end);
  assert.ok(screen.includes("data-session-select"));
  assert.ok(screen.includes("data-ticket-for"));
  assert.ok(frontend.includes("ticketSelections=ticketSelections"));
  assert.ok(frontend.includes("Choose a ticket for each selected session."));
});

test("staff invitations, shifts and certificate controls call live API routes", () => {
  assert.ok(!frontend.includes('data-form="ticket-transfer"'));
  assert.ok(!frontend.includes('data-form="ticket-transfer-accept"'));
  assert.ok(!frontend.includes('data-action="toggle-ticket-transfer"'));
  assert.ok(frontend.includes('data-form="staff-invitation"'));
  assert.ok(frontend.includes('data-form="staff-invitation-accept"'));
  assert.ok(frontend.includes('apiRequest("/api/admin/staff/invitations"'));
  assert.ok(frontend.includes('apiRequest("/api/staff/invitations/accept"'));
  assert.ok(frontend.includes('"/admin/scan":"scanner"'));
  assert.ok(frontend.includes('apiRequest("/api/admin/certificates/issue"'));
});

test("analytics dashboard and exports use aggregate API data rather than sample metrics", () => {
  assert.ok(frontend.includes('workspaceRequest("/api/admin/analytics")'));
  assert.ok(frontend.includes('data-action="export-analytics"'));
  assert.ok(frontend.includes('data-action="print-analytics"'));
  assert.ok(frontend.includes("state.adminAnalytics"));
  assert.ok(frontend.includes("eventhub-analytics.csv"));
});


test("admin approval rechecks ticket and session capacity before issuing passes", () => {
  const start = api.indexOf("const decisionMatch");
  const end = api.indexOf("const cancelMatch", start);
  assert.ok(start >= 0 && end > start);
  const block = api.slice(start, end);
  assert.ok(block.includes("reservedTickets"));
  assert.ok(block.includes("ticket_capacity"));
  assert.ok(block.includes("session_capacity"));
  assert.ok(block.includes("registration_ticket_id")===false || block.includes("registration_id"));
  assert.ok(block.includes("Update the ticket selection before approving."));
});
test("private B2 storage routes require account auth, event roles and verified object metadata", () => {
  assert.ok(api.includes('if(path==="/api/storage/uploads"&&method==="POST")'));
  assert.ok(api.includes('if(storageMatch&&method==="PUT")'));
  assert.ok(api.includes('if(storageMatch&&method==="GET")'));
  assert.ok(api.includes('if(storageMatch&&method==="DELETE")'));
  assert.ok(api.includes('requireUser(request,env)'));
  assert.ok(api.includes('hasRole(u,["admin","super_admin"],eventId)'));
  assert.ok(api.includes("actualSize!==Number(row.size_bytes)"));
  assert.ok(api.includes("verifiedChecksum!==checksum"));
  assert.ok(api.includes("actualSize!==Number(row.size_bytes)"));
  assert.ok(api.includes("Some B2 S3-compatible configurations reject signed HEAD requests"));
  assert.ok(api.includes("const verifyResponse=await fetch(verifyUrl);verifyStatus=verifyResponse.status;"));
  assert.ok(api.includes("if(actualSize!==Number(row.size_bytes)||verifiedChecksum!==checksum){"));
  assert.ok(api.includes("verifiedChecksum!==checksum"));
  assert.ok(api.includes('status="active"') || api.includes("status='active'"));
  assert.ok(api.includes('"Cache-Control":"private, no-store"'));
  assert.ok(api.includes("B2_APPLICATION_KEY") === false);
});

test("storage uploads are restricted to allowlisted MIME types, purposes and size caps", () => {
  assert.ok(api.includes('new Set(["image/jpeg","image/png","image/webp","application/pdf","text/csv"])'));
  assert.ok(api.includes('new Set(["profile_image","event_image","event_attachment","pass_background","pass_logo"])'));
  assert.ok(api.includes("5*1024*1024"));
  assert.ok(api.includes("10*1024*1024"));
  assert.ok(api.includes("20*1024*1024"));
});

test("backup verification does not assign an undeclared restoreStage variable", () => {
  const start=api.indexOf('if(backupVerifyMatch&&method==="GET"){');
  const end=api.indexOf('if(path==="/api/internal/storage/probe"',start);
  assert.ok(start>=0&&end>start);
  const verify=api.slice(start,end);
  assert.ok(!verify.includes("restoreStage="));
  assert.ok(verify.includes("decryptBackup(env,envelope)"));
  assert.ok(verify.includes("archive.rowCount"));
});

test("encrypted backups and isolated restore are Super Admin-only and verify AES-GCM integrity", () => {
  const createStart=api.indexOf('if(path==="/api/admin/storage/backups"&&method==="POST"){');
  const verifyStart=api.indexOf("const backupVerifyMatch=path.match",createStart);
  const createHandler=api.slice(createStart,verifyStart);
  const verifyEnd=api.indexOf("const backupRestoreMatch=path.match",verifyStart);
  const verifyHandler=api.slice(verifyStart,verifyEnd);
  const restoreHandler=api.slice(verifyEnd,api.indexOf('if(path==="/api/internal/storage/probe"',verifyEnd));
  assert.ok(createHandler.includes("requireSuperAdmin(request,env)"));
  assert.ok(verifyHandler.includes("requireSuperAdmin(request,env)"));
  assert.ok(restoreHandler.includes("requireSuperAdmin(request,env)"));
  assert.ok(api.includes("async function requireSuperAdmin(request,env)"));
  assert.ok(api.includes('if(row.purpose==="backup"&&!isSuperAdmin(user))return false'));
  assert.ok(api.includes("encryptBackup(env,plaintext)"));
  assert.ok(api.includes("decryptBackup(env,envelope)"));
  assert.ok(api.includes("eventhub-d1-backup"));
  assert.ok(api.includes("BACKUP_ENCRYPTION_KEY"));
  assert.ok(api.includes("eventhub_web_storage_objects"));
});
test("scheduled encrypted B2 backups are durable, idempotent and recorded in D1", () => {
  assert.ok(api.includes("async function runScheduledBackup(env,scheduledTime)"));
  assert.ok(api.includes('const date=scheduledDate.toISOString().slice(0,10),stamp=scheduledDate.toISOString(),jobId="daily-"+date'));
  assert.ok(api.includes("INSERT OR IGNORE INTO eventhub_web_backup_jobs"));
  assert.ok(api.includes("status IN ('failed','requested')"));
  assert.ok(api.includes("UPDATE eventhub_web_backup_jobs SET status='completed'"));
  assert.ok(api.includes("UPDATE eventhub_web_backup_jobs SET status='failed'"));
  assert.ok(api.includes("scheduled_encrypted_database_backup_created"));
  assert.ok(api.includes("Number(head.headers.get(\"Content-Length\"))!==bytes.byteLength"));
  assert.ok(api.includes('method:"GET",key,expiresIn:120'));
  assert.ok(api.includes("downloadedPayload!==payload"));
  assert.ok(api.includes("decryptBackup(env,JSON.parse(downloadedPayload))"));
  assert.ok(api.includes("verifiedPlaintext!==plaintext"));
  assert.ok(api.includes("verifiedRows!==totalRows"));
  const scheduledStart=api.indexOf("},async scheduled(controller,env){");
  const scheduled=api.slice(scheduledStart);
  assert.ok(scheduled.includes('runTrackedOperation(env,"daily-encrypted-backup",()=>runScheduledBackup(env,scheduledAt),monitorTick)'));
  assert.ok(scheduled.includes("getUTCHours()===2"));
  assert.ok(scheduled.includes("[15,30,45].includes(scheduledDate.getUTCMinutes())"));
  assert.ok(scheduled.includes("retryFailedNotifications(env)"));
  assert.ok(scheduled.includes("sendEventReminders(env)"));
});

test("temporary B2 connectivity probe is disabled unless its one-time secret is configured", () => {
  assert.ok(api.includes('if(path==="/api/internal/storage/probe"&&method==="GET")'));
  assert.ok(api.includes("B2_HEALTHCHECK_SECRET"));
  assert.ok(api.includes('method:"PUT"'));
  assert.ok(api.includes('method:"HEAD"'));
  assert.ok(api.includes('method:"GET"'));
  assert.ok(api.includes('method:"DELETE"'));
});

test("storage uploads are streamed with a hard size bound and a persisted SHA-256 checksum", () => {
  assert.ok(api.includes("async function readBoundedBody(request,limit)"));
  assert.ok(api.includes("readBoundedBody(request,Number(row.size_bytes))"));
  assert.ok(api.includes('checksum_sha256=?,updated_at=?'));
  assert.ok(api.includes('crypto.subtle.digest("SHA-256",fileBytes)'));
});

test("global database backups cannot be accessed by event-scoped administrators", () => {
  assert.ok(api.includes('const isGlobalAdmin=user=>!!user?.roles?.some(r=>["super_admin","admin"].includes(r.role)&&r.event_id==null)'));
  assert.ok(api.includes("async function requirePlatformAdmin(request,env)"));
  assert.ok(api.includes("if(row.owner_account_id===user.id||isGlobalAdmin(user))return true"));
});

test("Weekly restore rehearsal verifies the newest completed encrypted backup in the isolated D1 only", () => {
  const restoreStart = api.indexOf("async function restoreBackupToIsolatedDatabase");
  const scheduledStart = api.indexOf("async function runScheduledRestoreRehearsal", restoreStart);
  const handleStart = api.indexOf("async function handle(request,env)", scheduledStart);
  assert.ok(restoreStart >= 0 && scheduledStart > restoreStart && handleStart > scheduledStart);
  const restore = api.slice(restoreStart, scheduledStart);
  const scheduled = api.slice(scheduledStart, handleStart);
  assert.ok(restore.includes("env.DB_RESTORE_TEST"));
  assert.ok(restore.includes("BACKUP_ENCRYPTION_KEY"));
  assert.ok(restore.includes("row.size_bytes"));
  assert.ok(restore.includes("row.checksum_sha256"));
  assert.ok(restore.includes("await digest(payload)"));
  assert.ok(restore.includes("PRAGMA foreign_key_check"));
  assert.ok(restore.includes("archive.rowCount"));
  assert.ok(!restore.includes("env.DB.prepare"), "restore writes must stay on the isolated DB binding");
  assert.ok(scheduled.includes("eventhub_web_backup_jobs"));
  assert.ok(scheduled.includes("eventhub_web_storage_objects"));
  assert.ok(scheduled.includes("j.status='completed'"));
  assert.ok(scheduled.includes("o.purpose='backup'"));
  assert.ok(scheduled.includes("12*60*60*1000"));
  assert.ok(scheduled.includes("restoreBackupToIsolatedDatabase(env,row)"));
  assert.ok(scheduled.includes("scheduled_encrypted_database_restore_test_passed"));
  assert.ok(api.includes('scheduledDate.getUTCDay()===0&&scheduledDate.getUTCHours()===3&&scheduledDate.getUTCMinutes()===15'));
  assert.ok(api.includes('"weekly-isolated-restore-rehearsal"'));
  assert.ok(api.includes("Encrypted production backups remain on their existing daily schedule."));
  assert.ok(api.includes('runTrackedOperation(env,"weekly-isolated-restore-rehearsal"'));
});

test("tracked operations close stale running runs before they pile up", () => {
  const start = api.indexOf("async function runTrackedOperation");
  assert.ok(start >= 0);
  const fn = api.slice(start, api.indexOf("export default {", start));
  assert.ok(fn.includes("UPDATE eventhub_ops_runs SET status='failed',completed_at=?,summary=?,details_json=? WHERE automation_key=? AND status='running' AND started_at<?"));
  assert.ok(fn.includes("staleBefore=new Date(Date.parse(started)-60*60*1000).toISOString()"));
  const sweep = fn.indexOf("status='running' AND started_at<?");
  const insert = fn.indexOf("INSERT INTO eventhub_ops_runs(id,automation_key,status,started_at,summary,details_json)");
  assert.ok(sweep >= 0 && insert > sweep, "stale rows must be closed before the new running row is inserted");
});

test("backup restore rehearsal writes only to an isolated D1 binding and verifies row counts", () => {
  assert.ok(api.includes('const backupRestoreMatch=path.match'));
  assert.ok(api.includes('if(!env.DB_RESTORE_TEST)'));
  assert.ok(api.includes("const db=env.DB_RESTORE_TEST"));
  assert.ok(api.includes("restoreTest:true"));
  assert.ok(api.includes("Restore row-count verification failed"));
  assert.ok(api.includes('db.batch(statements.slice(offset,offset+50))'));
  assert.ok(api.includes("restoreStage"));
  assert.ok(api.includes("Isolated restore rehearsal failed during"));
  assert.ok(api.includes("childrenByParent"));
  assert.ok(api.includes("DROP TABLE IF EXISTS"));
  assert.ok(api.includes("archive.schemaObjects"));
});

test("restore rehearsal keeps history tables empty and verifies their rows from the backup manifest", () => {
  const restoreStart = api.indexOf("async function restoreBackupToIsolatedDatabase");
  const scheduledStart = api.indexOf("async function runScheduledRestoreRehearsal", restoreStart);
  assert.ok(restoreStart >= 0 && scheduledStart > restoreStart);
  const restore = api.slice(restoreStart, scheduledStart);
  assert.ok(restore.includes('const historyTables=new Set(["eventhub_ops_runs","eventhub_security_events","account_auth_attempts","eventhub_web_audit"]);'));
  assert.ok(restore.includes("if(historyTables.has(table.name)){historyRows+=records.length;continue;}"));
  assert.ok(restore.includes("if(Number(count?.n)!==(history?0:manifestRows))throw new Error(\"Restore row-count verification failed for \"+table.name);"));
  assert.ok(restore.includes("const manifestRows=verifiedRows+historyRows;"));
  assert.ok(restore.includes("if(restoredRows!==verifiedRows||manifestRows!==Number(archive.rowCount))throw new Error(\"Restored database totals do not match backup manifest\");"));
  // Schema and foreign-key checks must still cover every table.
  assert.ok(restore.indexOf("create table schema") < restore.indexOf("const historyTables=new Set"));
  assert.ok(restore.indexOf("const historyTables=new Set") < restore.indexOf("PRAGMA foreign_key_check"));
  // Rows are counted in the manifest total, not in the copied total.
  assert.ok(restore.includes("restoredRowCount:verifiedRows,historyRowCount:historyRows"));
});

test("B2 provider diagnostic is Super Admin-only and cleans up its temporary object", () => {
  const providerIndex=api.indexOf("provider-check");
  const handler=api.slice(providerIndex,providerIndex+700);
  assert.ok(providerIndex>=0);
  assert.ok(handler.includes("requireSuperAdmin(request,env)"));
  assert.ok(api.includes("headVerified=true"));
  assert.ok(api.includes("downloadVerified=true"));
  assert.ok(api.includes("deleted=true"));
  assert.ok(api.includes("cleanedUp:true"));
});
test("production role routing exposes exactly Guest, Volunteer, Admin and Super Admin", () => {
  assert.ok(frontend.includes('role: "guest"'));
  const routeStart=frontend.lastIndexOf("function renderRoute(path){");
  const renderStart=frontend.indexOf("function render(){",routeStart);
  const route=frontend.slice(routeStart,renderStart);
  assert.ok(route.includes('state.role="guest";return renderWorkspace(path,"guest")'));
  assert.ok(!route.includes('path.startsWith("/organizer")'));
  const sidebarStart=frontend.lastIndexOf("function roleSidebar(role,path){");
  const layoutStart=frontend.indexOf("function workspaceLayout(role,path,content){",sidebarStart);
  const sidebar=frontend.slice(sidebarStart,layoutStart);
  assert.ok(sidebar.includes("const personal=["));
  assert.ok(sidebar.includes("const volunteer=["));
  assert.ok(sidebar.includes("const admin=["));
  assert.ok(!sidebar.includes("organizer:["));
  const adminStart=frontend.lastIndexOf("function workspaceAdmin(path){");
  const eventStart=frontend.indexOf("function renderEventDetail(id){",adminStart);
  const admin=frontend.slice(adminStart,eventStart);
  assert.ok(admin.includes('const canManageAdminRoles=hasWebRole("super_admin")'));
  const staffStart=admin.indexOf('data-form="staff-invitation"');
  const staffEnd=admin.indexOf('</form>',staffStart);
  const staffForm=admin.slice(staffStart,staffEnd);
  assert.ok(!/<select[^>]*name="event_id"[^>]*required/.test(staffForm), "Platform-wide Admin grant must not require an event");
  assert.ok(!admin.includes('value="organizer"'));
  assert.ok(!admin.includes('value="organizers"'));
  assert.ok(frontend.includes('if(role==="organizer")return false'));
});

test("encrypted storage and backup controls are visible only to Super Admin", () => {
  const sidebarStart=frontend.lastIndexOf("function roleSidebar(role,path){");
  const sidebarEnd=frontend.indexOf("function workspaceLayout(role,path,content){",sidebarStart);
  const sidebar=frontend.slice(sidebarStart,sidebarEnd);
  assert.ok(sidebar.includes('if(hasWebRole("super_admin"))admin.push(["/admin/storage"'));
  const adminStart=frontend.lastIndexOf("function workspaceAdmin(path){");
  const storageStart=frontend.indexOf('if(path==="/admin/storage"){',adminStart);
  const storageEnd=frontend.indexOf('if(path==="/admin")',storageStart);
  const storage=frontend.slice(storageStart,storageEnd);
  assert.ok(storage.includes('if(!hasWebRole("super_admin"))return emptyPanel("Super Admin permission required.")'));
  assert.ok(storage.includes("Super Admin only"));
});

test("only platform-wide Admin and Super Admin grants expose the Admin workspace", () => {
  const roleStart=frontend.indexOf("function hasWebRole(role){");
  const roleEnd=frontend.indexOf("\nfunction ",roleStart+1);
  const roleCheck=frontend.slice(roleStart,roleEnd);
  assert.ok(roleStart>=0 && roleEnd>roleStart);
  assert.ok(roleCheck.includes('if(role==="admin")return globalGrant&&(item.role==="admin"||item.role==="super_admin")'));
  assert.ok(roleCheck.includes('if(role==="super_admin")return item.role==="super_admin"&&globalGrant'));
});

test("four-role migration archives legacy Organizer records before restricting active role tables", () => {
  assert.ok(roleMigration.includes("eventhub_web_legacy_organizer_role_grants"));
  assert.ok(roleMigration.includes("eventhub_web_legacy_organizer_staff"));
  assert.ok(roleMigration.includes("eventhub_web_legacy_organizer_invitations"));
  assert.ok(roleMigration.includes("FROM eventhub_web_roles"));
  assert.ok(roleMigration.includes("FROM eventhub_web_staff"));
  assert.ok(roleMigration.includes("FROM eventhub_web_staff_invitations"));
  assert.ok(roleMigration.includes("WHERE role = 'organizer'"));
  assert.ok(roleMigration.includes("CHECK(role IN ('super_admin','admin','volunteer'))"));
  assert.ok(roleMigration.includes("CHECK(role IN ('volunteer'))"));
  assert.ok(roleMigration.includes("WHERE role IN ('super_admin','admin','volunteer')"));
  assert.ok(roleMigration.includes("WHERE role='volunteer'"));
});

test("Super Admin-only backup and recovery controls are not exposed through storage access", () => {
  const storageStart=api.indexOf("async function storageAccess(user,row){");
  const storageEnd=api.indexOf("async function storageObject(env,objectId)",storageStart);
  const storage=api.slice(storageStart,storageEnd);
  assert.ok(storage.includes('row.purpose==="backup"&&!isSuperAdmin(user)'));
  const restoreStart=api.indexOf('const backupRestoreMatch=path.match');
  const restoreEnd=api.indexOf('if(path==="/api/internal/storage/probe"',restoreStart);
  const restore=api.slice(restoreStart,restoreEnd);
  assert.ok(restore.includes("requireSuperAdmin(request,env)"));
});

test("event categories are restricted to the six approved Hostel 5 categories", () => {
  const createStart=api.indexOf('if(path==="/api/admin/events"&&method==="POST")');
  const publishStart=api.indexOf('const publishMatch=path.match',createStart);
  const create=createStart>=0&&publishStart>createStart?api.slice(createStart,publishStart):"";
  const patchStart=api.indexOf('const adminEventMatch=path.match');
  const archiveStart=api.indexOf('const archiveEventMatch=path.match',patchStart);
  const patch=patchStart>=0&&archiveStart>patchStart?api.slice(patchStart,archiveStart):"";
  const allowed='["social","sports","cultural","workshops","academic","other"]';
  assert.ok(create.includes(allowed));
  assert.ok(create.includes('b.category??"other"'));
  assert.ok(create.includes("supported event categories"));
  assert.ok(patch.includes(allowed));
  assert.ok(patch.includes('b.category!==undefined'));
  assert.ok(patch.includes(':"other"'));
});

test("draft event publication requires an audited submission and distinct Super Admin approval", () => {
  const submitStart = api.indexOf("const submitApprovalMatch=path.match");
  const approvalStart = api.indexOf("const eventApprovalMatch=path.match", submitStart);
  const publishStart = api.indexOf("const publishMatch=path.match", approvalStart);
  const registrationsStart = api.indexOf('if(path==="/api/admin/registrations"&&method==="GET")', publishStart);
  assert.ok(submitStart >= 0 && approvalStart > submitStart && publishStart > approvalStart && registrationsStart > publishStart);
  const submit = api.slice(submitStart, approvalStart);
  const approval = api.slice(approvalStart, publishStart);
  const publish = api.slice(publishStart, registrationsStart);
  assert.ok(submit.includes("requireAdmin(request,env)"));
  assert.ok(submit.includes('"event_submitted_for_approval"'));
  assert.ok(approval.includes("requireAdmin(request,env)"));
  assert.ok(approval.includes("if(!isSuperAdmin(u))"));
  assert.ok(approval.includes('"event_approved"'));
  assert.ok(approval.includes('"event_rejected"'));
  assert.ok(approval.includes("reason.length<5"));
  assert.ok(approval.includes('latest?.action!=="event_submitted_for_approval"'));
  assert.ok(publish.includes('approval?.action!=="event_approved"'));
  assert.ok(publish.includes("Super Admin approval is required before an event can be published."));
  assert.ok(api.includes("approval_status:approvalStatus"));
  assert.ok(frontend.includes('data-action="submit-event-approval"'));
  assert.ok(frontend.includes('data-action="approve-event"'));
  assert.ok(frontend.includes('data-action="reject-event"'));
  assert.ok(frontend.includes('"/approval"'));
});



test("Support Inbox migration is additive, owner-scoped and preserves notification history", () => {
  for (const table of ["eventhub_support_threads","eventhub_support_messages","eventhub_support_assignment_history","eventhub_support_alerts","eventhub_support_settings"]) {
    assert.ok(supportMigration.includes("CREATE TABLE IF NOT EXISTS "+table));
  }
  assert.ok(supportMigration.includes("REFERENCES accounts(id) ON DELETE RESTRICT"));
  assert.ok(supportMigration.includes("CHECK(internal_only IN (0,1))"));
  assert.ok(supportMigration.includes("CHECK(guest_rating IS NULL OR guest_rating BETWEEN 1 AND 5)"));
  assert.ok(supportMigration.includes("normal_sla_hours INTEGER NOT NULL DEFAULT 24"));
  assert.ok(supportMigration.includes("important_sla_hours INTEGER NOT NULL DEFAULT 8"));
  assert.ok(supportMigration.includes("urgent_sla_hours INTEGER NOT NULL DEFAULT 1"));
  assert.ok(!/\\bDROP\\s+TABLE\\b/i.test(supportMigration));
  assert.ok(!/\\bDELETE\\s+FROM\\b/i.test(supportMigration));
  assert.ok(!supportMigration.includes("eventhub_web_inbox"));
});

test("Guest Support Inbox creation, detail and replies are account-owned", () => {
  const listStart=api.indexOf('if(path==="/api/me/support"&&method==="GET")');
  const createStart=api.indexOf('if(path==="/api/me/support"&&method==="POST")',listStart);
  const detailStart=api.indexOf("const guestSupportThreadMatch=path.match",createStart);
  const replyStart=api.indexOf("const guestSupportReplyMatch=path.match",detailStart);
  const ratingStart=api.indexOf("const guestSupportRatingMatch=path.match",replyStart);
  const preferencesStart=api.indexOf('if(path==="/api/me/notification-preferences"',ratingStart);
  assert.ok(listStart>=0 && createStart>listStart && detailStart>createStart && replyStart>detailStart && ratingStart>replyStart && preferencesStart>ratingStart);
  const list=api.slice(listStart,createStart);
  const create=api.slice(createStart,detailStart);
  const detail=api.slice(detailStart,replyStart);
  const reply=api.slice(replyStart,ratingStart);
  const rating=api.slice(ratingStart,preferencesStart);
  for(const handler of [list,create,detail,reply,rating])assert.ok(handler.includes("requireUser(request,env)"));
  assert.ok(list.includes("WHERE account_id=?"));
  assert.ok(detail.includes("WHERE id=? AND account_id=?"));
  assert.ok(detail.includes("m.internal_only=0"));
  assert.ok(reply.includes("WHERE id=? AND account_id=?"));
  assert.ok(rating.includes("WHERE id=? AND account_id=?"));
  assert.ok(rating.includes("RETURNING id"));
  assert.ok(create.includes(">=5"));
  assert.ok(create.includes(">=5")) || assert.ok(create.includes(">=5"));
  assert.ok(create.includes("429"));
});

test("Admin Support Inbox protects assignments, internal notes and SLA state", () => {
  const listStart=api.indexOf('if(path==="/api/admin/support"&&method==="GET")');
  const threadStart=api.indexOf("const adminSupportThreadMatch=path.match",listStart);
  const assignStart=api.indexOf("const adminSupportAssignMatch=path.match",threadStart);
  const replyStart=api.indexOf("const adminSupportReplyMatch=path.match",assignStart);
  const statusStart=api.indexOf("const adminSupportStatusMatch=path.match",replyStart);
  const auditStart=api.indexOf('if(path==="/api/admin/audit"&&method==="GET")',statusStart);
  assert.ok(listStart>=0 && threadStart>listStart && assignStart>threadStart && replyStart>assignStart && statusStart>replyStart && auditStart>statusStart);
  const list=api.slice(listStart,threadStart);
  const thread=api.slice(threadStart,assignStart);
  const assign=api.slice(assignStart,replyStart);
  const reply=api.slice(replyStart,statusStart);
  const status=api.slice(statusStart,auditStart);
  for(const handler of [list,thread,assign,reply,status])assert.ok(handler.includes("requireAdmin(request,env)"));
  assert.ok(thread.includes("m.internal_only"));
  assert.ok(assign.includes("isSuperAdmin(u)"));
  assert.ok(assign.includes("eventhub_support_assignment_history"));
  assert.ok(reply.includes("internalOnly"));
  assert.ok(reply.includes("sla_paused_at"));
  assert.ok(status.includes("sla_remaining_ms"));
  assert.ok(status.includes("waiting_guest"));
  assert.ok(api.includes("requireSuperAdmin(request,env)"));
  assert.ok(api.includes("processSupportSlaAlerts(env)"));
});

test("Support Inbox is wired to Guest and Admin routes and real API form handlers", () => {
  assert.ok(frontend.includes('data-route="/me/support"'));
  assert.ok(frontend.includes('data-route="/admin/support"'));
  for(const form of ["support-create","support-reply","support-rating","admin-support-reply","admin-support-assign","admin-support-status","admin-support-settings"]) {
    assert.ok(frontend.includes('data-form="'+form+'"'));
    assert.ok(frontend.includes('kind==="'+form+'"'));
  }
  assert.ok(frontend.includes('workspaceRequest("/api/me/support"'));
  assert.ok(frontend.includes('workspaceRequest("/api/admin/support"'));
  assert.ok(frontend.includes('internalOnly:fd.has("internalOnly")'));
});



test("Support business calendar migration adds configurable hours, closures and due-soon history", () => {
  assert.ok(supportCalendarMigration.includes("ALTER TABLE eventhub_support_settings"));
  assert.ok(supportCalendarMigration.includes("business_hours_json"));
  assert.ok(supportCalendarMigration.includes("closures_json"));
  assert.ok(supportCalendarMigration.includes("CREATE TABLE IF NOT EXISTS eventhub_support_prealerts"));
  assert.ok(supportCalendarMigration.includes("UNIQUE(thread_id,due_at)"));
  assert.ok(!/\bDROP\s+TABLE\b/i.test(supportCalendarMigration));
  assert.ok(!/\bDELETE\s+FROM\b/i.test(supportCalendarMigration));
});

test("Support response deadlines use configured timezone, weekday hours and closure dates", () => {
  assert.ok(api.includes("function supportZonedParts(timestamp,timeZone)"));
  assert.ok(api.includes("function supportLocalDateTimeToUtc"));
  assert.ok(api.includes("function supportBusinessDeadline(startMs,hours,settings)"));
  assert.ok(api.includes("function supportBusinessMillisecondsBetween(startMs,endMs,settings)"));
  assert.ok(api.includes("business_hours_json,closures_json"));
  assert.ok(api.includes("supportBusinessDeadline(Date.now(),hours,settings)"));
  assert.ok(api.includes("supportBusinessMillisecondsBetween(Date.now(),Date.parse(thread.sla_due_at),slaSettings)"));
  assert.ok(api.includes("business_hours_json=?,closures_json=?"));
});

test("Support SLA pause is limited to genuine Guest wait and is audited on pause and resume", () => {
  const statusStart=api.indexOf("const adminSupportStatusMatch=path.match");
  const auditStart=api.indexOf('if(path==="/api/admin/audit"&&method==="GET")',statusStart);
  const status=api.slice(statusStart,auditStart);
  assert.ok(status.includes('last?.sender_kind!=="admin"'));
  assert.ok(status.includes("Number(last?.internal_only)!==0"));
  assert.ok(status.includes("support_sla_paused"));
  assert.ok(status.includes("support_sla_resumed"));
  const replyStart=api.indexOf("const adminSupportReplyMatch=path.match");
  const statusEnd=api.indexOf("const adminSupportStatusMatch=path.match",replyStart);
  const reply=api.slice(replyStart,statusEnd);
  assert.ok(reply.includes("support_sla_paused"));
  const guestReplyStart=api.indexOf("const guestSupportReplyMatch=path.match");
  const ratingStart=api.indexOf("const guestSupportRatingMatch=path.match",guestReplyStart);
  const guestReply=api.slice(guestReplyStart,ratingStart);
  assert.ok(guestReply.includes("support_sla_resumed"));
});

test("Support scheduler sends deduplicated due-soon and overdue priority escalations", () => {
  assert.ok(api.includes("eventhub_support_prealerts"));
  assert.ok(api.includes("support_sla_due_soon"));
  assert.ok(api.includes("Urgent support response due within 30 minutes"));
  assert.ok(api.includes("Important support response due within 2 hours"));
  assert.ok(api.includes('thread.priority==="urgent"||thread.priority==="important"'));
  assert.ok(api.includes("eventhub_support_alerts"));
  assert.ok(api.includes("support_unassigned_alert"));
});

test("Super Admin Support settings UI submits weekday hours and closure dates", () => {
  assert.ok(frontend.includes('name="business_hours_json"'));
  assert.ok(frontend.includes('name="closures_json"'));
  assert.ok(frontend.includes('business_hours_json:JSON.stringify(businessHours)'));
  assert.ok(frontend.includes('closures_json:JSON.stringify(closures)'));
});



test("Every new registration requires a valid configured ticket selection", () => {
  const start=api.indexOf('if(path==="/api/register"&&method==="POST")');
  const next=api.indexOf('if(path==="/api/admin/events"&&method==="GET")',start);
  assert.ok(start>=0&&next>start);
  const register=api.slice(start,next);
  const choices=register.indexOf("const rawSelections=Array.isArray(body?.ticketSelections)");
  const required=register.indexOf("if(!rawSelections.length)return fail(");
  const insert=register.indexOf("INSERT INTO eventhub_web_registration_tickets");
  assert.ok(choices>=0&&required>choices&&insert>required);
  assert.ok(register.includes("ticket inventory yet"));
  assert.ok(register.includes("Choose a ticket for every selected session."));
  assert.ok(register.includes("registration_created"));
});

test("Registration UI blocks submission when ticket inventory is not configured", () => {
  assert.ok(frontend.includes("Registration is paused until an authorized event administrator adds a ticket type."));
  assert.ok(frontend.includes('name="ticketTypeId" required'));
  assert.ok(frontend.includes('catalog.loading||catalog.error||!catalog.tickets.length'));
});



test("Support email outbox is durable, deduplicated and uses the signed Maileroo auth bridge", () => {
  const supportStart=api.indexOf("async function queueSupportEmail");
  const supportEnd=api.indexOf("async function processSupportSlaAlerts",supportStart);
  const helpers=api.slice(supportStart,supportEnd);
  assert.ok(helpers.includes("eventhub_support_email_deliveries"));
  assert.ok(helpers.includes("INSERT OR IGNORE"));
  assert.ok(helpers.includes("account.email_enabled===0"));
  assert.ok(helpers.includes("status='sending'"));
  assert.ok(helpers.includes("X-EventHub-Signature"));
  assert.ok(helpers.includes("/auth/internal/notify"));
  assert.ok(helpers.includes("support_notification"));
  assert.ok(helpers.includes("Math.min(6*60*60*1000"));
  assert.ok(api.includes("processSupportEmailOutbox(env,100)"));
  assert.ok(api.includes("processSupportEmailOutbox(env,20)"));
});

test("Support email is sent only for public Guest/Admin messages, never private notes", () => {
  const guestCreateStart=api.indexOf('if(path==="/api/me/support"&&method==="POST")');
  const guestCreateEnd=api.indexOf("const guestSupportThreadMatch=path.match",guestCreateStart);
  const guestCreate=api.slice(guestCreateStart,guestCreateEnd);
  assert.ok(guestCreate.includes('notificationType:"request_received"'));
  assert.ok(guestCreate.includes('notificationType:"new_request"'));
  const guestReplyStart=api.indexOf("const guestSupportReplyMatch=path.match");
  const guestReplyEnd=api.indexOf("const guestSupportRatingMatch=path.match",guestReplyStart);
  assert.ok(api.slice(guestReplyStart,guestReplyEnd).includes('notificationType:"guest_reply"'));
  const adminReplyStart=api.indexOf("const adminSupportReplyMatch=path.match");
  const adminReplyEnd=api.indexOf("const adminSupportStatusMatch=path.match",adminReplyStart);
  const adminReply=api.slice(adminReplyStart,adminReplyEnd);
  assert.ok(adminReply.includes("if(!internalOnly)"));
  assert.ok(adminReply.includes('notificationType:"admin_reply"'));
  assert.ok(!adminReply.includes("queueSupportEmail(env,{threadId:thread.id,messageId,recipientAccountId:thread.account_id") || adminReply.indexOf("if(!internalOnly)")<adminReply.indexOf('notificationType:"admin_reply"'));
});

test("Auth Worker renders bilingual escaped Support Maileroo notifications on the signed route", () => {
  assert.ok(auth.includes("function supportNotificationEmail(payload)"));
  assert.ok(auth.includes("escapeEmailHtml(message)"));
  assert.ok(auth.includes("https://ksmuhostel5.cc.cd/#"));
  assert.ok(auth.includes('"support_notification"'));
  assert.ok(auth.includes('type==="support_notification"?supportNotificationEmail(payload):type==="targeted_announcement"?targetedAnnouncementEmail(payload):eventNotificationEmail(type,payload)'));
  assert.ok(auth.includes("await sendMail(env,to,mail.subject,mail.plain,mail.html)"));
  assert.ok(!auth.includes("https://resend.com") && !auth.includes("api.resend.com"));
});

test("Support Maileroo outbox schema keeps delivery state separate from registration emails", () => {
  const mailMigration=readFileSync(join(root,"migrations","0011_support_maileroo_outbox.sql"),"utf8");
  assert.ok(mailMigration.includes("CREATE TABLE IF NOT EXISTS eventhub_support_email_deliveries"));
  assert.ok(mailMigration.includes("dedupe_key TEXT NOT NULL UNIQUE"));
  assert.ok(mailMigration.includes("status TEXT NOT NULL DEFAULT 'pending'"));
  assert.ok(mailMigration.includes("next_attempt_at TEXT NOT NULL"));
  assert.ok(!/\\bDROP\\s+TABLE\\b/i.test(mailMigration));
  assert.ok(!/\\bDELETE\\s+FROM\\b/i.test(mailMigration));
});



test("Support Maileroo outbox uses idempotent recipient-aware signed delivery and scheduled retries", () => {
  assert.ok(api.includes("async function queueSupportEmail(env"));
  assert.ok(api.includes("async function processSupportEmailOutbox(env"));
  assert.ok(api.includes("eventhub_support_email_deliveries"));
  assert.ok(api.includes("account.email_enabled===0"));
  assert.ok(api.includes("INSERT OR IGNORE"));
  assert.ok(api.includes("X-EventHub-Signature"));
  assert.ok(api.includes("/auth/internal/notify"));
  assert.ok(api.includes("support_notification"));
  assert.ok(api.includes("Math.min(6*60*60*1000"));
  assert.ok(api.includes("processSupportEmailOutbox(env,100)"));
});

test("Support email notifications exclude private Admin notes and cover public Support messages", () => {
  const createStart=api.indexOf('if(path==="/api/me/support"&&method==="POST")');
  const createEnd=api.indexOf("const guestSupportThreadMatch=path.match",createStart);
  const create=api.slice(createStart,createEnd);
  assert.ok(create.includes('notificationType:"request_received"'));
  assert.ok(create.includes('notificationType:"new_request"'));
  const guestReplyStart=api.indexOf("const guestSupportReplyMatch=path.match");
  const guestReplyEnd=api.indexOf("const guestSupportRatingMatch=path.match",guestReplyStart);
  assert.ok(api.slice(guestReplyStart,guestReplyEnd).includes('notificationType:"guest_reply"'));
  const adminReplyStart=api.indexOf("const adminSupportReplyMatch=path.match");
  const adminReplyEnd=api.indexOf("const adminSupportStatusMatch=path.match",adminReplyStart);
  const adminReply=api.slice(adminReplyStart,adminReplyEnd);
  assert.ok(adminReply.includes('if(!internalOnly){'));
  assert.ok(adminReply.includes('notificationType:"admin_reply"'));
  assert.ok(adminReply.indexOf('if(!internalOnly){')<adminReply.indexOf('notificationType:"admin_reply"'));
  assert.ok(!adminReply.includes("queueSupportEmail(env,{threadId:thread.id,messageId,recipientAccountId:thread.account_id") || adminReply.includes('if(!internalOnly){'));
});

test("Auth Worker renders escaped bilingual Support Maileroo notifications through the signed internal route", () => {
  const authSource=readFileSync(join(root,"auth.js"),"utf8");
  assert.ok(authSource.includes("function escapeEmailHtml(value)"));
  assert.ok(authSource.includes("function supportNotificationEmail(payload)"));
  assert.ok(authSource.includes("escapeEmailHtml(message)"));
  assert.ok(authSource.includes("https://ksmuhostel5.cc.cd/#"));
  assert.ok(authSource.includes('"support_notification"'));
  assert.ok(authSource.includes('type==="support_notification"?supportNotificationEmail(payload):type==="targeted_announcement"?targetedAnnouncementEmail(payload):eventNotificationEmail(type,payload)'));
  assert.ok(authSource.includes("await sendMail(env,to,mail.subject,mail.plain,mail.html)"));
});



test("Support attachment metadata migration is private, bounded and additive", () => {
  assert.ok(supportAttachmentMigration.includes("CREATE TABLE IF NOT EXISTS eventhub_support_attachments"));
  assert.ok(supportAttachmentMigration.includes("REFERENCES eventhub_support_threads(id)"));
  assert.ok(supportAttachmentMigration.includes("REFERENCES accounts(id) ON DELETE RESTRICT"));
  assert.ok(supportAttachmentMigration.includes("size_bytes BETWEEN 1 AND 10485760"));
  assert.ok(supportAttachmentMigration.includes("sha256 TEXT NOT NULL CHECK(length(sha256)=64)"));
  assert.ok(supportAttachmentMigration.includes("internal_only INTEGER NOT NULL DEFAULT 0 CHECK(internal_only IN (0,1))"));
  assert.ok(supportAttachmentMigration.includes("scan_status TEXT NOT NULL DEFAULT 'not_scanned'"));
  assert.ok(!/\bDROP\s+TABLE\b/i.test(supportAttachmentMigration));
  assert.ok(!/\bDELETE\s+FROM\b/i.test(supportAttachmentMigration));
});

test("Support uploads enforce private B2 storage, byte signatures, size and safe filenames", () => {
  const start=api.indexOf("const SUPPORT_ATTACHMENT_MAX_BYTES");
  const end=api.indexOf("async function processSupportSlaAlerts",start);
  const helpers=api.slice(start,end);
  assert.ok(helpers.includes("10*1024*1024"));
  assert.ok(helpers.includes("SUPPORT_ATTACHMENT_MAX_COUNT=20"));
  for (const mime of ["application/pdf","image/jpeg","image/png","image/webp","text/plain"]) assert.ok(helpers.includes('"'+mime+'"'));
  assert.ok(helpers.includes("supportAttachmentBytesMatch"));
  assert.ok(helpers.includes("new TextDecoder(\"utf-8\",{fatal:true})"));
  assert.ok(helpers.includes("safeObjectKey(\"support/\"+thread.id"));
  assert.ok(helpers.includes('method:"PUT"'));
  assert.ok(helpers.includes("method:\"GET\""));
  assert.ok(helpers.includes("createB2PresignedUrl"));
  assert.ok(helpers.includes("X-Content-Type-Options"));
  assert.ok(helpers.includes("Content-Disposition"));
  assert.ok(helpers.includes("scanStatus:\"not_scanned\""));
  assert.ok(helpers.includes("support_attachment_uploaded"));
});

test("Guest and Admin Support attachment APIs enforce ownership and internal-only privacy", () => {
  const guestUploadStart=api.indexOf("const guestSupportAttachmentUpload=path.match");
  const guestUploadEnd=api.indexOf('if(path==="/api/me/notification-preferences"',guestUploadStart);
  const guestRoutes=api.slice(guestUploadStart,guestUploadEnd);
  assert.ok(guestRoutes.includes("requireUser(request,env)"));
  assert.ok(guestRoutes.includes("WHERE id=? AND account_id=?"));
  assert.ok(guestRoutes.includes("internalAccess=false") || guestRoutes.includes("row,false"));
  assert.ok(guestRoutes.includes("uploadSupportAttachment(request,env,thread,u,false)"));
  assert.ok(guestRoutes.includes("internal_only=0") || api.slice(api.indexOf("const guestSupportThreadMatch"),guestUploadStart).includes("internal_only=0"));

  const adminUploadStart=api.indexOf("const adminSupportAttachmentUpload=path.match");
  const adminUploadEnd=api.indexOf('if(path==="/api/admin/audit"',adminUploadStart);
  const adminRoutes=api.slice(adminUploadStart,adminUploadEnd);
  assert.ok(adminRoutes.includes("requireAdmin(request,env)"));
  assert.ok(adminRoutes.includes("request.clone().formData()"));
  assert.ok(adminRoutes.includes('form?.get("internalOnly")==="true"'));
  assert.ok(adminRoutes.includes("uploadSupportAttachment(request,env,thread,u,internalOnly)"));
  assert.ok(adminRoutes.includes("downloadSupportAttachment(request,env,row,true)"));

  const guestDetailStart=api.indexOf("const guestSupportThreadMatch=path.match");
  const guestDetailEnd=api.indexOf("const guestSupportReplyMatch=path.match",guestDetailStart);
  const guestDetail=api.slice(guestDetailStart,guestDetailEnd);
  assert.ok(guestDetail.includes("WHERE thread_id=? AND internal_only=0"));
  const adminDetailStart=api.indexOf("const adminSupportThreadMatch=path.match");
  const adminDetailEnd=api.indexOf("const adminSupportAssignMatch=path.match",adminDetailStart);
  assert.ok(api.slice(adminDetailStart,adminDetailEnd).includes("WHERE x.thread_id=?"));
});

test("Support attachment frontend uses authenticated multipart upload and downloaded blobs", () => {
  assert.ok(frontend.includes("options.body instanceof FormData"));
  assert.ok(frontend.includes("body:isFormData?options.body:JSON.stringify(options.body)"));
  assert.ok(frontend.includes('data-form="support-attachment"'));
  assert.ok(frontend.includes('data-form="admin-support-attachment"'));
  assert.ok(frontend.includes('data-action="support-attachment-download"'));
  assert.ok(frontend.includes("URL.createObjectURL(blob)"));
  assert.ok(frontend.includes("internalOnly"));
  assert.ok(frontend.includes("not antivirus-scanned"));
  assert.ok(frontend.includes("no antivirus scanning is configured"));
  assert.ok(frontend.includes('state.supportAttachments=d.attachments||[]'));
  assert.ok(frontend.includes('state.adminSupportAttachments=d.attachments||[]'));
});



test("Volunteer offline captures are account-owned and only that owner's records are synchronized", () => {
  const queueStart=frontend.indexOf("async function queueOfflineScan(scan)");
  const syncStart=frontend.indexOf("async function flushOfflineScans()",queueStart);
  const onlineStart=frontend.indexOf('window.addEventListener("online"',syncStart);
  assert.ok(queueStart>=0&&syncStart>queueStart&&onlineStart>syncStart);
  const queue=frontend.slice(queueStart,syncStart);
  const sync=frontend.slice(syncStart,onlineStart);
  assert.ok(queue.includes("state.account?.id"));
  assert.ok(queue.includes("put({...scan,accountId})"));
  assert.ok(sync.includes('hasWebRole("volunteer")'));
  assert.ok(sync.includes('scan.accountId||"")===accountId'));
  assert.ok(sync.includes("for(let offset=0;offset<owned.length;offset+=100)"));
  assert.ok(sync.includes("const batch=owned.slice(offset,offset+100)"));
  assert.ok(sync.includes("const payloadScans=batch.map"));
  assert.ok(sync.includes('scannedAt:String(scan.scannedAt||"")'));
  assert.ok(!sync.slice(sync.indexOf("const payloadScans=batch.map"),sync.indexOf('apiRequest("/api/volunteer/scan/sync"')).includes("accountId:"));
  assert.ok(sync.includes("retained locally and not sent"));
  assert.ok(sync.includes('const tx=db.transaction(["scans","rejected"],"readwrite"),scans=tx.objectStore("scans"),rejectedStore=tx.objectStore("rejected")'));
  assert.ok(sync.includes("scans.delete(scanId)"));
  assert.ok(sync.includes('record.accountId||"")===accountId'));
  assert.ok(frontend.includes("if(navigator.onLine)await flushOfflineScans();"));
});

test("Volunteer dashboard uses live assignment APIs and keeps the QR scanner, not sample statistics", () => {
  const start=frontend.lastIndexOf("function workspaceVolunteer(path){");
  const end=frontend.indexOf("function workspaceOrganizer(path)",start);
  assert.ok(start>=0&&end>start);
  const volunteer=frontend.slice(start,end);
  assert.ok(frontend.includes('workspaceRequest("/api/volunteer/events")'));
  assert.ok(volunteer.includes("state.volunteerEvents||[]"));
  assert.ok(!volunteer.includes("state.volunteerShifts"));
  assert.ok(!volunteer.includes("shifts.length"));
  assert.ok(!volunteer.includes("sampleOnly"));
  assert.ok(!volunteer.includes("23 JAN 2027"));
  assert.ok(volunteer.includes('data-route="/volunteer/scan"'));
  assert.ok(!volunteer.includes('data-route="/volunteer/shifts"'));
  assert.ok(volunteer.includes('id="offline-sync-status"'));
});

test("Guest feedback requires a verified attendance record and supports private/public moderation", () => {
  const migration = readFileSync(join(root, "migrations", "0013_event_feedback_reviews.sql"), "utf8");
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_event_feedback"));
  assert.ok(migration.includes("UNIQUE(event_id,account_id)"));
  assert.ok(migration.includes("CHECK(rating BETWEEN 1 AND 5)"));
  assert.ok(migration.includes("CHECK(visibility IN ('private','public'))"));
  assert.ok(migration.includes("CHECK(status IN ('private','pending','published','hidden','withdrawn'))"));
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_feedback_schedule"));
  assert.ok(migration.includes("UNIQUE(event_id,account_id)"));
  assert.ok(!migration.toUpperCase().includes("DROP TABLE"));
  const surveyStart = api.indexOf('if(path==="/api/events/surveys/respond"&&method==="POST")');
  const surveyEnd = api.indexOf('if(path==="/api/admin/polls"&&method==="POST")', surveyStart);
  const surveyRoute = api.slice(surveyStart, surveyEnd);
  assert.ok(surveyRoute.includes("eventHasEnded(survey)"));
  assert.ok(surveyRoute.includes("FROM eventhub_web_attendance"));
  assert.ok(surveyRoute.includes("r.account_id=?"));
  const guestStart = api.indexOf('if(path==="/api/me/feedback"&&method==="GET")');
  const guestEnd = api.indexOf('if(path==="/api/admin/feedback"&&method==="GET")', guestStart);
  const guestRoutes = api.slice(guestStart, guestEnd);
  assert.ok(guestRoutes.includes("requireUser(request,env)"));
  assert.ok(guestRoutes.includes("eventhub_web_attendance"));
  assert.ok(guestRoutes.includes("eventHasEnded(attendee)"));
  assert.ok(guestRoutes.includes("visibility,anonymous,status"));
  const editRoute=api.indexOf('if(myFeedbackMatch&&method==="PUT")');
  const withdrawRoute=api.indexOf('if(myFeedbackMatch&&method==="DELETE")');
  assert.ok(editRoute>0&&withdrawRoute>editRoute);
  assert.ok(api.slice(editRoute,withdrawRoute).includes("f.account_id=?"));
  assert.ok(api.slice(withdrawRoute,api.indexOf('if(path==="/api/admin/feedback"')).includes("status='withdrawn'"));
  assert.ok(api.includes("event_feedback_updated"));
  assert.ok(api.includes("event_feedback_withdrawn"));
  const adminStart = api.indexOf('if(path==="/api/admin/feedback"&&method==="GET")');
  const adminEnd = api.indexOf('const publicFeedbackMatch=', adminStart);
  const adminRoutes = api.slice(adminStart, adminEnd);
  assert.ok(adminRoutes.includes("requireAdmin(request,env)"));
  assert.ok(adminRoutes.includes("CASE WHEN f.anonymous=1 THEN NULL ELSE a.email END"));
  assert.ok(adminRoutes.includes("Private feedback cannot be published"));
  assert.ok(adminRoutes.includes('audit(env,u.id,"event_feedback_moderated"'));
  const publicStart = api.indexOf('const publicFeedbackMatch=');
  const publicEnd = api.indexOf('// --- Certificates:', publicStart);
  const publicRoute = api.slice(publicStart, publicEnd);
  assert.ok(publicRoute.includes("visibility='public' AND status='published'"));
  assert.ok(!publicRoute.includes("suggestion"));
});

test("Guest feedback screens, Admin moderation and public event reviews use the active production routes", () => {
  const guestStart = frontend.lastIndexOf("function workspaceParticipant(path){");
  const guestEnd = frontend.indexOf("function workspaceVolunteer(path)", guestStart);
  const guest = frontend.slice(guestStart, guestEnd);
  assert.ok(guest.includes('if(path==="/me/feedback"){'));
  assert.ok(guest.includes("eventFeedbackForm(item,en,false)"));
  assert.ok(guest.includes('data-action="feedback-edit"'));
  assert.ok(guest.includes('data-action="feedback-withdraw"'));
  const feedbackFormStart=frontend.indexOf("function eventFeedbackForm(item,en,editing=false){");
  const feedbackFormEnd=frontend.indexOf("function workspaceParticipant(path){",feedbackFormStart);
  const feedbackForm=frontend.slice(feedbackFormStart,feedbackFormEnd);
  assert.ok(feedbackForm.includes('data-form="'));
  assert.ok(feedbackForm.includes('editing?"event-feedback-edit":"event-feedback"'));
  assert.ok(feedbackForm.includes('value="private"'));
  assert.ok(feedbackForm.includes('value="public"'));
  assert.ok(frontend.includes('method:"PUT"'));
  assert.ok(frontend.includes('method:"DELETE"'));
  assert.ok(frontend.includes('workspaceRequest("/api/me/feedback")'));
  const sidebarStart = frontend.lastIndexOf("function roleSidebar(role,path){");
  const sidebarEnd = frontend.indexOf("function workspaceLayout(role,path,content){", sidebarStart);
  const sidebar = frontend.slice(sidebarStart, sidebarEnd);
  assert.ok(sidebar.includes('["/me/feedback","✧","feedback"]'));
  assert.ok(sidebar.includes('["/admin/feedback","✧","feedback"]'));
  assert.ok(sidebar.includes('if(hasWebRole("super_admin"))admin.push(["/admin/storage"'));
  const adminStart = frontend.lastIndexOf("function workspaceAdmin(path){");
  const adminEnd = frontend.indexOf("function renderEventDetail(id){", adminStart);
  const admin = frontend.slice(adminStart, adminEnd);
  assert.ok(admin.includes('if(path==="/admin/feedback"){'));
  assert.ok(admin.includes('data-action="feedback-moderate"'));
  assert.ok(admin.includes("Private — not publishable"));
  assert.ok(frontend.includes('workspaceRequest("/api/admin/feedback")'));
  assert.ok(frontend.includes('apiRequest("/api/admin/feedback/moderate"'));
  assert.ok(frontend.includes('data-form==="event-feedback"') || frontend.includes('kind==="event-feedback"'));
  assert.ok(frontend.includes('publicFeedbackSection(e.id)'));
  const activeEventDetail = frontend.slice(frontend.lastIndexOf("function renderEventDetail(id){"), frontend.indexOf("function loadRegistrationCatalog(eventId){", frontend.lastIndexOf("function renderEventDetail(id){")));
  assert.ok(activeEventDetail.includes("publicFeedbackSection(e.id)"));
});

test("Post-event feedback invitations and one 24-hour reminder are scheduled, deduplicated and retryable", () => {
  const migration = readFileSync(join(root, "migrations", "0013_event_feedback_reviews.sql"), "utf8");
  assert.ok(migration.includes("eventhub_web_feedback_schedule"));
  assert.ok(migration.includes("invite_sent_at"));
  assert.ok(migration.includes("reminder_sent_at"));
  const jobStart = api.indexOf("async function processFeedbackInvitations(env){");
  const jobEnd = api.indexOf("async function promoteWaitlist", jobStart);
  assert.ok(jobStart>=0&&jobEnd>jobStart);
  const job = api.slice(jobStart,jobEnd);
  assert.ok(job.includes("eventhub_web_attendance"));
  assert.ok(job.includes("eventhub_web_event_feedback"));
  assert.ok(job.includes("event_title_ru"));
  assert.ok(job.includes("row.event_title_ru"));
  assert.ok(job.includes("reminders_enabled"));
  assert.ok(job.includes("INSERT OR IGNORE INTO eventhub_web_feedback_schedule"));
  assert.ok(job.includes("nowMs-eventEndMs>=24*60*60*1000"));
  assert.ok(api.includes("function eventEndTimestamp(event)"));
  assert.ok(api.includes("timeZone:zone"));
  assert.ok(job.includes("const eventEndMs=eventEndTimestamp(row)"));
  assert.ok(job.includes("feedback_invite"));
  assert.ok(job.includes("feedback_reminder"));
  const schedule = api.slice(api.lastIndexOf("async scheduled(controller,env){"));
  assert.ok(schedule.includes("processFeedbackInvitations(env)"));
  assert.ok(api.includes('"feedback_invite","feedback_reminder"'));
  const mailStart = auth.indexOf("function eventNotificationEmail(type,payload)");
  const mailEnd = auth.indexOf("function supportNotificationEmail",mailStart);
  const mail = auth.slice(mailStart,mailEnd);
  assert.ok(mail.includes("feedback_invite"));
  assert.ok(mail.includes("feedback_reminder"));
  assert.ok(mail.includes("ksmuhostel5.cc.cd/#/me/feedback"));
  assert.ok(mail.includes("payload.language"));
  assert.ok(auth.includes('"feedback_invite","feedback_reminder"'));
});

test("Feedback eligibility and 24-hour reminders honor the event's configured timezone", () => {
  const start = api.indexOf("function eventEndTimestamp(event){");
  const end = api.indexOf("function eventHasEnded(event){", start);
  assert.ok(start>=0&&end>start);
  const helperSource = api.slice(start,end).trim();
  const eventEndTimestamp = new Function(helperSource+"; return eventEndTimestamp;")();
  assert.equal(eventEndTimestamp({event_date:"2026-01-15",event_time:"12:00",timezone:"Europe/Amsterdam"}),Date.parse("2026-01-15T11:00:00Z"));
  assert.equal(eventEndTimestamp({event_date:"2026-07-15",event_time:"12:00",timezone:"Europe/Amsterdam"}),Date.parse("2026-07-15T10:00:00Z"));
  assert.ok(Number.isNaN(eventEndTimestamp({event_date:"invalid",event_time:"12:00",timezone:"Europe/Amsterdam"})));
  const retryStart = api.indexOf("async function retryFailedNotifications(env){");
  const retryEnd = api.indexOf("async function sendEventReminders(env)",retryStart);
  const retry = api.slice(retryStart,retryEnd);
  assert.ok(retry.includes("recipient.preferred_language AS recipient_language"));
  assert.ok(retry.includes('language:row.recipient_language||"en"'));
});

test("Targeted bilingual announcements create private campaigns and a retryable Maileroo outbox", () => {
  const migration = readFileSync(join(root, "migrations", "0014_targeted_announcement_email_outbox.sql"), "utf8");
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_targeted_announcements"));
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_web_targeted_announcement_email_outbox"));
  assert.ok(migration.includes("UNIQUE(announcement_id,account_id)"));
  assert.ok(migration.includes("CHECK(status IN ('pending','sending','sent','failed','skipped'))"));
  const routeStart = api.indexOf('if(path==="/api/admin/announcements/targeted"&&method==="POST")');
  const routeEnd = api.indexOf('if(path==="/api/admin/announcements/targeted"&&method==="GET")',routeStart);
  const route = api.slice(routeStart,routeEnd);
  assert.ok(route.includes("requireAdmin(request,env)"));
  assert.ok(route.includes("title_en"));
  assert.ok(route.includes("title_ru"));
  assert.ok(route.includes("body_en"));
  assert.ok(route.includes("body_ru"));
  assert.ok(route.includes("eventhub_web_targeted_announcements"));
  assert.ok(route.includes("eventhub_web_inbox"));
  assert.ok(route.includes("eventhub_web_targeted_announcement_email_outbox"));
  assert.ok(route.includes("inbox_enabled"));
  assert.ok(route.includes("email_enabled"));
  assert.ok(route.includes("accounts.length>500"));
  assert.ok(route.includes("more than 500 accounts"));
  const reportStart = api.indexOf('if(path==="/api/admin/announcements/targeted"&&method==="GET")');
  const reportEnd = api.indexOf("// --- Discussions, polls and surveys ---",reportStart);
  const report = api.slice(reportStart,reportEnd);
  assert.ok(report.includes("email_sent"));
  assert.ok(report.includes("email_pending"));
  assert.ok(report.includes("email_failed"));
  const queueStart = api.indexOf("async function processTargetedAnnouncementEmailOutbox(env,limit=100){");
  const queueEnd = api.indexOf("async function processFeedbackInvitations",queueStart);
  const queue = api.slice(queueStart,queueEnd);
  assert.ok(queue.includes("attempts<5"));
  assert.ok(queue.includes("status='sending'"));
  assert.ok(queue.includes("targeted_announcement"));
  assert.ok(queue.includes("sendTargetedAnnouncementEmail"));
  assert.ok(api.includes("processTargetedAnnouncementEmailOutbox(env,100)"));
  const authRouteStart = auth.indexOf("async function handleInternalNotification(request,env){");
  const authRouteEnd = auth.indexOf("async function requestIpHash",authRouteStart);
  const authRoute = auth.slice(authRouteStart,authRouteEnd);
  assert.ok(authRoute.includes('"targeted_announcement"'));
  assert.ok(authRoute.includes("targetedAnnouncementEmail(payload)"));
  const emailStart = auth.indexOf("function targetedAnnouncementEmail(payload){");
  const emailEnd = auth.indexOf("function eventNotificationEmail(type,payload){",emailStart);
  const email = auth.slice(emailStart,emailEnd);
  assert.ok(email.includes("escapeEmailHtml(title)"));
  assert.ok(email.includes("escapeEmailHtml(body)"));
  assert.ok(email.includes('"\\n\\n"'));
  assert.ok(email.includes("payload.language"));
  assert.ok(frontend.includes('name="title_en"'));
  assert.ok(frontend.includes('name="title_ru"'));
  assert.ok(frontend.includes('name="body_en"'));
  assert.ok(frontend.includes('name="body_ru"'));
  assert.ok(frontend.includes('apiRequest("/api/admin/announcements/targeted"'));
  assert.ok(frontend.includes("targetedAnnouncements"));
});

test("Past events are never presented as upcoming or open for registration", () => {
  assert.ok(frontend.includes("function eventTimestamp(event)"));
  assert.ok(frontend.includes("timeZone:zone"));
  assert.ok(frontend.includes("function eventIsPast(event)"));
  assert.ok(frontend.includes("const upcoming=events.filter(event=>!!event.event_date&&!eventIsPast(event));"));
  assert.ok(frontend.includes("const past=eventIsPast(e),status=past?"));
  assert.ok(frontend.includes('availability==="open"&&!past&&event.registration_open===true'));
  assert.ok(frontend.includes("if(eventIsPast(e)||e.registration_open!==true)"));
  assert.ok(frontend.includes("const eventCompleted=eventIsPast(e),canRegister=e.registration_open===true&&!eventCompleted;"));
});

test("Event Community route is connected to published discussions, comments and polls", () => {
  const routeStart = frontend.lastIndexOf("function renderRoute(path){");
  const routeEnd = frontend.indexOf("function render(){", routeStart);
  const route = frontend.slice(routeStart, routeEnd);
  assert.ok(route.includes('path.endsWith("/community")'));
  assert.ok(route.includes("renderCommunity(eventIdFromRoute(path))"));
  const communityStart = frontend.lastIndexOf("function renderCommunity(eventId){");
  const communityEnd = frontend.indexOf("function renderRoute(path){", communityStart);
  const community = frontend.slice(communityStart, communityEnd);
  assert.ok(community.includes('apiRequest("/api/events/discussions?eventId="'));
  assert.ok(community.includes('apiRequest("/api/events/discussion-comments?eventId="'));
  assert.ok(community.includes('apiRequest("/api/events/polls?eventId="'));
  assert.ok(community.includes('apiRequest("/api/events/poll-results?eventId="'));
  assert.ok(community.includes('data-form="community-discussion"'));
  assert.ok(community.includes('data-form="community-comment"'));
  assert.ok(community.includes('data-form="community-poll-vote"'));
  assert.ok(community.includes('data-action="community-retry"'));
  assert.ok(frontend.includes('apiRequest("/api/events/discussions",{method:"POST"'));
  assert.ok(frontend.includes('apiRequest("/api/events/discussion-comments",{method:"POST"'));
  assert.ok(frontend.includes('apiRequest("/api/events/polls/vote",{method:"POST"'));
  const apiPaths = [
    'if(path==="/api/events/discussions"&&method==="GET")',
    'if(path==="/api/events/discussions"&&method==="POST")',
    'if(path==="/api/events/discussion-comments"&&method==="GET")',
    'if(path==="/api/events/discussion-comments"&&method==="POST")',
    'if(path==="/api/events/polls"&&method==="GET")',
    'if(path==="/api/events/polls/vote"&&method==="POST")'
  ];
  for (const routePath of apiPaths) assert.ok(api.includes(routePath), "missing live community endpoint " + routePath);
});

test("Public certificate verification calls the production endpoint instead of rendering a demo placeholder", () => {
  const routeStart = frontend.lastIndexOf("function renderRoute(path){");
  const routeEnd = frontend.indexOf("function render(){", routeStart);
  const route = frontend.slice(routeStart, routeEnd);
  assert.ok(route.includes('renderCertificate(decodeURIComponent(path.split("/")[2]||""))'));
  const certificateStart = frontend.lastIndexOf("function renderCertificate(verificationCode){");
  const certificateEnd = frontend.indexOf("function renderWorkspace(path,role){", certificateStart);
  const certificate = frontend.slice(certificateStart, certificateEnd);
  assert.ok(certificate.includes('apiRequest("/api/public/certificates/"+encodeURIComponent(code))'));
  assert.ok(certificate.includes("lookup.certificate?.valid"));
  assert.ok(certificate.includes("certificate.participant"));
  assert.ok(certificate.includes("certificate.verificationCode||code"));
  assert.ok(certificate.includes('data-action="certificate-retry"'));
  assert.ok(api.includes('const certificateMatch=path.match(/^\\/api\\/public\\/certificates\\/([A-Z0-9_-]+)$/i)'));
});


test("Primary Owner identity and global Super Admin authority are protected", () => {
  const ownerMigration = readFileSync(join(root, "migrations", "0017_primary_owner_protection.sql"), "utf8");
  const uniquenessMigration = readFileSync(join(root, "migrations", "0018_single_primary_super_admin.sql"), "utf8");
  assert.ok(ownerMigration.includes("eventhub_primary_owner"));
  assert.ok(ownerMigration.includes("Primary Owner identity is immutable"));
  assert.ok(ownerMigration.includes("Primary Owner role cannot be deleted"));
  assert.ok(ownerMigration.includes("Primary Owner role cannot be downgraded or deactivated"));
  assert.ok(ownerMigration.includes("Primary Owner account cannot be deleted"));
  assert.ok(ownerMigration.includes("Primary Owner account cannot be suspended or disabled"));
  assert.ok(uniquenessMigration.includes("Exactly one active global Primary Super Admin is permitted"));
  assert.ok(api.includes("async function isPrimaryOwner(user,env)"));
  assert.ok(api.includes("SELECT account_id FROM eventhub_primary_owner WHERE singleton=1"));
  assert.ok(api.includes('if(role==="admin"&&!await isPrimaryOwner(u,env))'));
  assert.ok(api.includes('if(["admin","super_admin"].includes(role.role)&&!await isPrimaryOwner(u,env))'));
  const helperStart = api.indexOf("async function isPrimaryOwner(user,env){");
  const helperEnd = api.indexOf("async function requireSuperAdmin", helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart);
  assert.ok(api.slice(helperStart, helperEnd).includes("rows.length===1&&rows[0].account_id===user.id"));
});

test("Primary Owner MFA is enforced across password, OAuth exchange and Telegram identity sign-in", () => {
  const ownerGate = auth.slice(auth.indexOf("async function ownerMfaGate"), auth.indexOf("async function readMfaChallenge"));
  assert.ok(ownerGate.includes("isPrimaryOwnerAccount"));
  assert.ok(ownerGate.includes("MFA_ENCRYPTION_KEY"));
  assert.ok(ownerGate.includes("mfaRequired:true"));
  assert.ok(ownerGate.includes("mfaSetupRequired:true"));
  const login = auth.slice(auth.indexOf('if(path==="/auth/login")'), auth.indexOf('if(path==="/auth/logout")'));
  const exchange = auth.slice(auth.indexOf('if(path==="/auth/oauth/exchange")'), auth.indexOf('if(path==="/auth/oauth/telegram/email")'));
  const telegram = auth.slice(auth.indexOf("async function createProviderSessionJson"), auth.indexOf("async function oauthCallback"));
  assert.ok(login.includes("ownerMfaGate(account.id,account.email,env)"));
  assert.ok(exchange.includes("ownerMfaGate(account.id,account.email,env)"));
  assert.ok(telegram.includes("ownerMfaGate(accountId,email,env)"));
  for (const route of ['/auth/mfa/enroll/start','/auth/mfa/enroll/confirm','/auth/mfa/verify']) assert.ok(auth.includes(route));
  for (const route of ['"mfa/enroll/start"','"mfa/enroll/confirm"','"mfa/verify"']) assert.ok(api.includes(route), "auth proxy must allow "+route);
  assert.ok(frontend.includes("handleOwnerMfaGate(authResult)"));
  assert.ok(frontend.includes('data-form="mfa-challenge"'));
  assert.ok(frontend.includes('data-form="mfa-enroll-confirm"'));
});

test("Primary Owner privileged actions require a fresh session-bound TOTP or one-time recovery step-up", () => {
  const migration = readFileSync(join(root, "migrations", "0021_owner_mfa_step_up.sql"), "utf8");
  assert.ok(migration.includes("ALTER TABLE account_mfa_challenges ADD COLUMN session_id TEXT"));
  assert.ok(migration.includes("REFERENCES account_sessions(id) ON DELETE CASCADE"));
  assert.ok(migration.includes("ALTER TABLE account_sessions ADD COLUMN mfa_step_up_at INTEGER NOT NULL DEFAULT 0"));

  const createChallenge = auth.slice(auth.indexOf("async function createMfaChallenge"), auth.indexOf("async function ownerMfaGate"));
  assert.ok(createChallenge.includes("sessionId=null"));
  assert.ok(createChallenge.includes("session_id"));
  assert.ok(createChallenge.includes('purpose==="step_up"&&sessionId?300:600'));
  const readChallenge = auth.slice(auth.indexOf("async function readMfaChallenge"), auth.indexOf("function normalizedRecoveryCode"));
  assert.ok(readChallenge.includes("session_id"));
  assert.ok(readChallenge.includes("attempts<5"));

  const start = auth.slice(auth.indexOf("async function mfaStepUpStart"), auth.indexOf("async function accountFromSession"));
  assert.ok(start.includes("accountFromSession(request,env)"));
  assert.ok(start.includes("isPrimaryOwnerAccount(session.id,env)"));
  assert.ok(start.includes('createMfaChallenge(session.id,"step_up",env,session.session_id)'));
  assert.ok(start.includes("expiresIn:300"));

  const verify = auth.slice(auth.indexOf("async function mfaStepUpVerify"), auth.indexOf("async function accountFromSession"));
  assert.ok(verify.includes("challenge.session_id!==session.session_id"));
  assert.ok(verify.includes("verifyTotp(secret,code,factor.last_counter)"));
  assert.ok(verify.includes("account_recovery_codes"));
  assert.ok(verify.includes("UPDATE account_mfa_challenges SET consumed_at=? WHERE token_hash=? AND session_id=?"));
  assert.ok(verify.includes("UPDATE account_sessions SET mfa_step_up_at=?"));
  assert.ok(verify.includes("expires_at>?"));

  assert.ok(auth.includes('if(path==="/auth/mfa/step-up/start")'));
  assert.ok(auth.includes('if(path==="/auth/mfa/step-up/verify")'));
  assert.ok(api.includes('"mfa/step-up/start"'));
  assert.ok(api.includes('"mfa/step-up/verify"'));
  assert.ok(api.includes("headers.Authorization=authorization"));
  assert.ok(api.includes("s.mfa_step_up_at"));
  const freshness = api.slice(api.indexOf("function ownerStepUpRequired"), api.indexOf("async function requireSuperAdmin"));
  assert.ok(freshness.includes("verified<current-300"));
  assert.ok(freshness.includes('code:"MFA_STEP_UP_REQUIRED"'));
  assert.ok(freshness.includes("},428)"));

  const privilegedRoutes = [
    'if(path==="/api/super-admin/invitations"&&method==="POST")',
    'if(invitationRevokeMatch&&method==="POST")',
    'if(path==="/api/super-admin/access-reviews"&&method==="POST")',
    'if(path==="/api/super-admin/security/incidents"&&method==="POST")',
    'if(incidentMatch&&method==="PATCH")',
    'if(alertMatch&&method==="PATCH")',
    'if(path==="/api/super-admin/settings"&&method==="PATCH")',
    'if(userStatusMatch&&method==="PATCH")'
  ];
  for (const route of privilegedRoutes) {
    const start = api.indexOf(route);
    const end = api.indexOf("\n }", start);
    assert.ok(start >= 0 && end > start && api.slice(start,end).includes("ownerStepUpRequired(u)"), "missing fresh MFA guard for "+route);
  }
  for (const route of [
    'if(path==="/api/admin/storage/backups"&&method==="POST")',
    'if(path==="/api/admin/storage/provider-check"&&method==="POST")',
    'if(backupRestoreMatch&&method==="POST")'
  ]) {
    const start = api.indexOf(route);
    const end = api.indexOf("\n  }", start);
    assert.ok(start >= 0 && end > start && api.slice(start,end).includes("ownerStepUpRequired(u)"), "missing fresh MFA guard for "+route);
  }

  assert.ok(frontend.includes('payload.code==="MFA_STEP_UP_REQUIRED"&&!stepUpRetry'));
  assert.ok(frontend.includes("/auth/mfa/step-up/start"));
  assert.ok(frontend.includes("/auth/mfa/step-up/verify"));
  assert.ok(frontend.includes("window.prompt"));
  assert.ok(frontend.includes("return apiRequest(path,options,true)"));
});

test("Super Admin control APIs require Primary Owner MFA and protect owner identity", () => {
  const start = api.indexOf('if(path==="/api/super-admin/overview"');
  const end = api.indexOf('if(path==="/api/admin/summary"', start);
  assert.ok(start >= 0 && end > start);
  const routes = api.slice(start, end);
  for (const route of ["/api/super-admin/users","/api/super-admin/access-reviews","/api/super-admin/security/events","/api/super-admin/security/incidents","/api/super-admin/operations","/api/super-admin/settings"]) assert.ok(routes.includes(route));
  assert.ok(routes.includes("requireSuperAdmin(request,env)"));
  assert.ok(routes.includes("The Primary Owner identity is protected."));
  assert.ok(routes.includes("account_sessions SET revoked_at"));
  assert.ok(api.includes("primaryOwnerMfaEnabled(user,env)"));
});

test("Primary Owner navigation exposes the Control Centre only to global Super Admin", () => {
  const start = frontend.lastIndexOf("function roleSidebar(role,path){");
  const end = frontend.indexOf("function workspaceLayout(role,path,content){", start);
  assert.ok(start >= 0 && end > start);
  const sidebar = frontend.slice(start, end);
  assert.ok(sidebar.includes('if(hasWebRole("super_admin"))admin.unshift(["/admin/control-centre"'));
  assert.ok(sidebar.includes('["/admin/control-centre","⚙","Super Admin Control Centre"]'));
  assert.ok(sidebar.includes("adminItems"));
  assert.ok(!sidebar.includes('if(hasWebRole("admin"))admin.unshift'), "ordinary Admin navigation must not receive the Owner entry");
});

test("Super Admin global search is owner-gated, bounded, parameterized and audited", () => {
  const start = api.indexOf('if(path==="/api/super-admin/search"&&method==="GET")');
  const end = api.indexOf('if(path==="/api/super-admin/invitations"&&method==="GET")', start);
  assert.ok(start >= 0 && end > start);
  const route = api.slice(start, end);
  assert.ok(route.includes("requireSuperAdmin(request,env)"));
  for (const category of ["accounts","events","registrations","incidents"]) assert.ok(route.includes(category));
  assert.ok(route.includes("LIMIT 8"));
  assert.ok(route.includes(".bind(needle"));
  assert.ok(route.includes('replace(/[%_]/g,"")'));
  assert.ok(route.includes('await audit(env,u.id,"super_admin_global_search"'));
  assert.ok(route.includes("await digest(normalized)"));
  assert.ok(!route.includes("form_data_json"), "global search must not expose arbitrary registration form fields");
  assert.ok(frontend.includes('data-form="super-admin-global-search"'));
  assert.ok(frontend.includes("/api/super-admin/search?q="));
  assert.ok(frontend.includes("No matching records found."));
});

test("Primary Owner invitations are emailed, scoped, single-use and verified-email bound", () => {
  const inviteStart = api.indexOf('if(path==="/api/super-admin/invitations"&&method==="GET")');
  const inviteEnd = api.indexOf('if(path==="/api/super-admin/providers"', inviteStart);
  assert.ok(inviteStart >= 0 && inviteEnd > inviteStart);
  const routes = api.slice(inviteStart, inviteEnd);
  assert.ok(routes.includes("requireSuperAdmin(request,env)"));
  assert.ok(routes.includes('["admin","volunteer"].includes(role)'));
  assert.ok(routes.includes("eventhub_admin_invitations"));
  assert.ok(routes.includes("sendAdminInvitationEmail"));
  assert.ok(routes.includes("revoked_at"));
  assert.ok(routes.includes("expires_at"));
  assert.ok(!routes.includes("acceptanceToken"), "raw invitation token must never be returned to the browser");
  assert.ok(routes.includes("admin_invitation_sent"));
  assert.ok(routes.includes("admin_invitation_revoked"));

  const acceptStart = api.indexOf('if(path==="/api/staff/invitations/accept"&&method==="POST")');
  const acceptEnd = api.indexOf('if(path==="/api/me/inbox"&&method==="GET")', acceptStart);
  assert.ok(acceptStart >= 0 && acceptEnd > acceptStart);
  const accept = api.slice(acceptStart, acceptEnd);
  assert.ok(accept.includes("eventhub_admin_invitations"));
  assert.ok(accept.includes("email_verified_at IS NOT NULL"));
  assert.ok(accept.includes('["admin","volunteer"].includes(managed.role)'));
  assert.ok(accept.includes("UPDATE eventhub_admin_invitations SET accepted_by=?,accepted_at=?"));
  assert.ok(accept.includes("eventhub_web_staff(id,event_id,account_id,role,assigned_by,created_at,permissions_json,starts_at,expires_at,updated_at)"));
  assert.ok(accept.includes("await env.DB.batch(statements)"));
  assert.ok(!accept.includes("managed.role===\"super_admin\""));

  assert.ok(auth.includes("function adminInvitationEmail(payload)"));
  assert.ok(auth.includes('"admin_invitation"'));
  assert.ok(frontend.includes('data-form="super-admin-invitation"'));
  assert.ok(frontend.includes('data-form="super-admin-invitation-revoke"'));
  assert.ok(frontend.includes('sessionStorage.setItem("eventhub-return-to",currentRouteWithSearch()||"/invite")'), "invitation token must survive the sign-in redirect");
  const returnStart = frontend.indexOf("function consumeReturnTo(){");
  const returnEnd = frontend.indexOf("function saveSessionToken", returnStart);
  assert.ok(returnStart >= 0 && returnEnd > returnStart);
  const makeConsume = new Function("sessionStorage", frontend.slice(returnStart, returnEnd) + "; return consumeReturnTo;");
  const goodToken = "A".repeat(43);
  const goodStore = { getItem: () => "/invite?token=" + goodToken, removeItem: () => {} };
  const badStore = { getItem: () => "/invite?token=short", removeItem: () => {} };
  assert.equal(makeConsume(goodStore)(), "/invite?token=" + goodToken);
  assert.equal(makeConsume(badStore)(), "/me");
  assert.ok(frontend.includes("/api/super-admin/invitations"));
  assert.ok(frontend.includes("/api/staff/invitations/accept"));
  const migration = readFileSync(join(root, "migrations", "0020_super_admin_governance_operations.sql"), "utf8");
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS eventhub_admin_invitations"));
});

test("Scheduled security monitoring detects aggregate auth abuse and stale encrypted backups without exposing identifiers", () => {
  const start = api.indexOf("async function monitorSecurityAndOperations");
  const end = api.indexOf("async function handle(request,env)", start);
  assert.ok(start >= 0 && end > start);
  const monitor = api.slice(start, end);
  for (const action of ["login","recovery","register"]) assert.ok(monitor.includes('action:"'+action+'"'));
  for (const threshold of ["threshold:20","threshold:8","threshold:30","maximumAgeHours:36"]) assert.ok(monitor.includes(threshold));
  assert.ok(monitor.includes("account_auth_attempts"));
  assert.ok(monitor.includes("Math.floor(Number(row?.n||0)/2)"));
  assert.ok(monitor.includes("backup-freshness-monitor"));
  assert.ok(monitor.includes("eventhub_security_events"));
  assert.ok(monitor.includes("eventhub_ops_alerts"));
  assert.ok(!monitor.includes("subject_hash"), "security monitoring must not expose pseudonymous account or IP identifiers");
  assert.ok(!monitor.includes("ipHash"), "security monitoring must not retain raw or hashed IP values in alerts");
  assert.ok(api.includes('if(monitorTick){'));
  assert.ok(api.includes('runTrackedOperation(env,"security-anomaly-monitor"'));
});

test("Volunteer permissions are event-scoped, time-limited, validated and enforced for each live capability", () => {
  const migration = readFileSync(join(root, "migrations", "0022_event_staff_permissions.sql"), "utf8");
  for (const column of ["permissions_json","starts_at","expires_at","updated_at"]) assert.ok(migration.includes("ADD COLUMN "+column));
  assert.ok(migration.includes("eventhub_web_staff_active_window"));
  assert.ok(migration.includes("eventhub_web_staff_permissions_insert"));
  assert.ok(migration.includes("eventhub_web_staff_permissions_update"));
  for (const permission of ["attendance.view","qr.entry","qr.proof","qr.exit","shift.view"]) assert.ok(migration.includes(permission));
  assert.ok(!api.includes("shift.view"));
  assert.ok(!frontend.includes("shift.view"));
  assert.ok(migration.includes("julianday(NEW.expires_at)<=julianday(NEW.starts_at)"));

  const helperStart = api.indexOf("async function hasVolunteerPermission");
  const helperEnd = api.indexOf("function ownerStepUpRequired", helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart);
  const helpers = api.slice(helperStart, helperEnd);
  assert.ok(helpers.includes('hasRole(user,["admin"],Number(eventId))'));
  assert.ok(helpers.includes("isPrimaryOwner(user,env)"));
  assert.ok(helpers.includes("primaryOwnerMfaEnabled(user,env)"));
  assert.ok(helpers.includes("s.permissions_json"));
  assert.ok(helpers.includes("s.starts_at"));
  assert.ok(helpers.includes("s.expires_at"));
  assert.ok(helpers.includes("permissions.includes(permission)"));
  assert.ok(helpers.includes('hasRole(user,["admin"],Number(eventId))'));

  const getStart = api.indexOf('if(path==="/api/admin/staff/permissions"&&method==="GET")');
  const postStart = api.indexOf('if(path==="/api/admin/staff/permissions"&&method==="POST")', getStart);
  const volunteerAttendance = api.indexOf('if(path==="/api/volunteer/attendance"&&method==="GET")', postStart);
  assert.ok(getStart >= 0 && postStart > getStart && volunteerAttendance > postStart);
  const listing = api.slice(getStart, postStart);
  const update = api.slice(postStart, volunteerAttendance);
  assert.ok(listing.includes("canManageVolunteerEvent(u,eventId,env)"));
  assert.ok(listing.includes("r.active=1"));
  assert.ok(listing.includes("s.permissions_json"));
  assert.ok(update.includes("canManageVolunteerEvent(u,eventId,env)"));
  assert.ok(update.includes("ownerStepUpRequired(u)"));
  assert.ok(update.includes("primaryOwnerMfaEnabled(u,env)"));
  assert.ok(update.includes("new Set(requested).size!==requested.length"));
  assert.ok(update.includes("expiresMs-startsMs>366*86400000"));
  assert.ok(update.includes("reason.length<5"));
  assert.ok(update.includes("volunteer_permissions_changed"));
  assert.ok(update.includes("UPDATE eventhub_web_staff SET permissions_json"));

  const attendanceEnd = api.indexOf('if(path==="/api/me"&&method==="GET")', volunteerAttendance);
  const attendance = api.slice(volunteerAttendance, attendanceEnd);
  assert.ok(attendance.includes('hasVolunteerPermission(u,eventId,"attendance.view",env)'));
  assert.ok(!attendance.includes("ac.email"), "Volunteer attendance view must not expose attendee email addresses");

  const scanStart = api.indexOf('if(path==="/api/volunteer/scan"&&method==="POST")');
  const scanEnd = api.indexOf("const emailTemplateRoute", scanStart);
  const scan = api.slice(scanStart, scanEnd);
  assert.ok(scan.includes('checkpoint==="entry"?"qr.entry":checkpoint==="proof"?"qr.proof":"qr.exit"'));
  assert.ok(scan.includes("hasVolunteerPermission(u,eventId,requiredPermission,env)"));

  const syncStart = api.indexOf('if(path==="/api/volunteer/scan/sync"&&method==="POST")');
  const syncEnd = api.indexOf('if(path==="/api/storage/uploads"&&method==="POST")', syncStart);
  const sync = api.slice(syncStart, syncEnd);
  assert.ok(sync.includes("hasVolunteerPermission(u,eventId,requiredPermission,env)"));
  assert.ok(sync.indexOf("hasVolunteerPermission(u,eventId,requiredPermission,env)")<sync.indexOf("const prior="),"offline replay must re-check current permission before returning an idempotent success");
  assert.ok(sync.includes("checkpoint==="));

  assert.ok(!api.includes('if(path==="/api/volunteer/shifts"&&method==="GET")'));
  assert.ok(!api.includes("eventhub_web_volunteer_shifts"));

  assert.ok(frontend.includes('data-form="volunteer-permissions-load"'));
  assert.ok(frontend.includes('data-form="volunteer-permissions-save"'));
  assert.ok(frontend.includes('kind==="volunteer-permissions-load"'));
  assert.ok(frontend.includes('kind==="volunteer-permissions-save"'));
  assert.ok(frontend.includes('window.confirm("Save these event-scoped Volunteer permissions?'));
  assert.ok(frontend.includes('expiresAt:expires.toISOString()'));
});

test("Every new Volunteer grant path persists a permission allow-list and bounded assignment window", () => {
  const migration = readFileSync(join(root, "migrations", "0022_event_staff_permissions.sql"), "utf8");
  for (const table of ["eventhub_web_staff_invitations","eventhub_admin_invitations"]) {
    assert.ok(migration.includes("ALTER TABLE "+table));
    assert.ok(migration.includes("volunteer_permissions_json"));
    assert.ok(migration.includes("volunteer_starts_at"));
    assert.ok(migration.includes("volunteer_expires_at"));
  }
  for (const trigger of [
    "eventhub_web_staff_invitation_permissions_insert",
    "eventhub_web_staff_invitation_permissions_update",
    "eventhub_admin_invitation_permissions_insert",
    "eventhub_admin_invitation_permissions_update"
  ]) assert.ok(migration.includes(trigger));

  const helperStart = api.indexOf("function normalizeVolunteerAssignment");
  const helperEnd = api.indexOf("async function canManageVolunteerEvent", helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart);
  const helper = api.slice(helperStart, helperEnd);
  assert.ok(helper.includes("VOLUNTEER_PERMISSION_KEYS"));
  assert.ok(helper.includes("input.permissions===undefined?VOLUNTEER_PERMISSION_KEYS:input.permissions"));
  assert.ok(helper.includes("new Set(permissions).size!==permissions.length"));
  assert.ok(helper.includes("current+30*86400000"), "legacy API clients must get a bounded 30-day assignment, not a permanent grant");
  assert.ok(helper.includes("expiresMs-startsMs>366*86400000"));

  const roleStart = api.indexOf('if(path==="/api/admin/roles"&&method==="POST")');
  const roleEnd = api.indexOf('if(path==="/api/admin/roles"&&method==="GET")', roleStart);
  const roleRoute = api.slice(roleStart, roleEnd);
  assert.ok(roleRoute.includes("normalizeVolunteerAssignment(b)"));
  assert.ok(roleRoute.includes("ownerStepUpRequired(u)"));
  assert.ok(roleRoute.includes("primaryOwnerMfaEnabled(u,env)"));
  assert.ok(roleRoute.includes("UPDATE eventhub_web_staff SET permissions_json"));
  assert.ok(roleRoute.includes("permissions_json,starts_at,expires_at,updated_at"));
  assert.ok(roleRoute.includes("volunteerAssignment"));

  const staffStart = api.indexOf('if(path==="/api/admin/staff/invitations"&&method==="POST")');
  const staffEnd = api.indexOf('if(path==="/api/staff/invitations/accept"&&method==="POST")', staffStart);
  const staffRoute = api.slice(staffStart, staffEnd);
  assert.ok(staffRoute.includes("normalizeVolunteerAssignment(b)"));
  assert.ok(staffRoute.includes("volunteer_permissions_json,volunteer_starts_at,volunteer_expires_at"));
  assert.ok(staffRoute.includes("assignmentExpiresAt"));
  assert.ok(staffRoute.includes("sendAdminInvitationEmail"));
  assert.ok(staffRoute.includes("revoked_at"));
  assert.ok(!staffRoute.includes("acceptanceToken"), "raw Volunteer invitation tokens must not be returned after email delivery");
  assert.ok(staffRoute.includes("email could not be delivered")||staffRoute.includes("Invitation email could not be delivered"));



  const acceptStart = api.indexOf('if(path==="/api/staff/invitations/accept"&&method==="POST")');
  const acceptEnd = api.indexOf('if(path==="/api/me/inbox"&&method==="GET")', acceptStart);
  const acceptRoute = api.slice(acceptStart, acceptEnd);
  assert.ok(acceptRoute.includes("email_verified_at"));
  assert.ok(acceptRoute.includes("inv.volunteer_permissions_json"));
  assert.ok(acceptRoute.includes("inv.volunteer_expires_at"));
  assert.ok(acceptRoute.includes("30*86400000"));
  assert.ok(acceptRoute.includes("ON CONFLICT(event_id,account_id,role) DO UPDATE"));
  assert.ok(acceptRoute.includes("managed.volunteer_permissions_json"));
  assert.ok(acceptRoute.includes("managed.volunteer_expires_at"));

  const ownerStart = api.indexOf('if(path==="/api/super-admin/invitations"&&method==="POST")');
  const ownerEnd = api.indexOf("const invitationRevokeMatch", ownerStart);
  const ownerRoute = api.slice(ownerStart, ownerEnd);
  assert.ok(ownerRoute.includes("normalizeVolunteerAssignment(b)"));
  assert.ok(ownerRoute.includes("volunteer_permissions_json,volunteer_starts_at,volunteer_expires_at"));
  assert.ok(ownerRoute.includes("assignmentExpiresAt"));

  const eventsStart = api.indexOf('if(path==="/api/volunteer/events"&&method==="GET")');
  const eventsEnd = api.indexOf('if(path==="/api/volunteer/scan"&&method==="POST")', eventsStart);
  assert.ok(api.slice(eventsStart,eventsEnd).includes("json_array_length(s.permissions_json)>0"));

  assert.ok(frontend.includes('grantPermissionOptions.map(([key,label])=>'));
  assert.ok(frontend.includes(`name="permissions" value="'+key+'" checked`));
  assert.ok(frontend.includes('ownerVolunteerPermissions.map(key=>'));
  assert.ok(frontend.includes(`name="permissions" value="'+key+'" checked`));
  assert.ok(frontend.includes('name="expiresAt"'));
  assert.ok(frontend.includes('fd.getAll("permissions")'));
  assert.ok(frontend.includes('expiresAt:String(fd.get("expiresAt")||"")'));
  assert.ok(frontend.includes('data-form="role-assignment"'));
  assert.ok(frontend.includes('data-form="staff-invitation"'));
  assert.ok(frontend.includes('data-form="super-admin-invitation"'));
});

test("Emergency write lockdown blocks non-owner mutations but preserves sign-in, owner controls and restore tests", () => {
  const handleStart = api.indexOf("async function handle(request,env)");
  const routeStart = api.indexOf('if(path==="/api/super-admin/settings"&&method==="PATCH")', handleStart);
  const handle = api.slice(handleStart, routeStart);
  assert.ok(handle.includes('method!=="GET"&&method!=="HEAD"&&method!=="OPTIONS"'));
  assert.ok(handle.includes('!path.startsWith("/api/super-admin/")'));
  assert.ok(handle.includes('!path.startsWith("/auth/")'));
  assert.ok(handle.includes('/restore-test$/i.test(path)'));
  assert.ok(handle.includes('setting_key=\'emergency_lockdown\''));
  assert.ok(handle.includes("emergency write lockdown"));
  assert.ok(handle.includes(",423)"));
  const settings = api.slice(routeStart, api.indexOf('if(path==="/api/admin/summary"', routeStart));
  assert.ok(settings.includes('emergency_lockdown:"boolean"'));
  assert.ok(settings.includes("emergency_lockdown_enabled"));
  assert.ok(settings.includes("emergency_lockdown_disabled"));
  assert.ok(frontend.includes("'registration_paused','emergency_lockdown'"));
  assert.ok(frontend.includes("window.confirm(value?"));
  assert.ok(frontend.includes("Owner recovery controls"));
});

test("Super Admin provider inventory is owner-gated and exposes readiness without secret values", () => {
  const start = api.indexOf('if(path==="/api/super-admin/providers"');
  const end = api.indexOf('if(path==="/api/super-admin/overview"', start);
  assert.ok(start >= 0 && end > start);
  const route = api.slice(start, end);
  assert.ok(route.includes("requireSuperAdmin(request,env)"));
  for (const key of ["production_d1","restore_d1","auth_worker","b2_storage","backup_encryption","pass_signing","internal_signing","github_repository","github_branch_protection","github_pages","github_worker_ci","github_pages_build","github_browser_tests","github_api_smoke","github_control","cloudflare_account_control"]) {
    assert.ok(route.includes('key:"'+key+'"'), "missing provider inventory entry: "+key);
  }
  for (const secret of ["BACKUP_ENCRYPTION_KEY","PASS_SIGNING_SECRET","EVENTHUB_INTERNAL_SECRET"]) assert.ok(route.includes(secret));
  assert.ok(!route.includes("B2_APPLICATION_KEY"), "B2 credential material must remain encapsulated by the storage adapter");
  assert.ok(route.includes('createB2PresignedUrl(env,{method:"HEAD"'));
  assert.ok(route.includes('fetch(signed,{method:"HEAD"'));
  assert.ok(route.includes('response.headers.get("Content-Length")'));
  assert.ok(route.includes("size_mismatch"));
  assert.ok(route.includes("https://api.github.com/repos/vishnu73437-hub/hostel-events-vk"));
  assert.ok(route.includes('base+"/branches/main"'));
  assert.ok(route.includes('base+"/actions/runs?branch=main&per_page=100"'));
  assert.ok(route.includes("githubBranch?.protected"));
  assert.ok(route.includes('runState(pagesBuild)'));
  assert.ok(route.includes('runState(workerCi)'));
  assert.ok(route.includes("return json({ok:true,checkedAt:now(),providers}"));
  assert.ok(frontend.includes("/api/super-admin/providers"));
  assert.ok(frontend.includes("superAdminProviders"));
});
test("Super Admin governance migration is additive and security event history is append-only", () => {
  const migration = readFileSync(join(root, "migrations", "0020_super_admin_governance_operations.sql"), "utf8");
  for (const table of ["eventhub_admin_invitations","eventhub_access_reviews","eventhub_security_events","eventhub_security_incidents","eventhub_ops_alerts","eventhub_ops_runs","eventhub_platform_settings"]) {
    assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS "+table));
  }
  assert.ok(migration.includes("eventhub_security_events_no_update"));
  assert.ok(migration.includes("eventhub_security_events_no_delete"));
  assert.ok(!migration.includes("DROP TABLE"));
  assert.ok(!migration.includes("DELETE FROM"));
});


test("authenticated account lookup overlaps independent session-touch and role queries", () => {
  const start = api.indexOf("async function account(request,env){");
  const end = api.indexOf("const hasRole=", start);
  assert.ok(start >= 0 && end > start, "account lookup function must exist");
  const block = api.slice(start, end);
  assert.ok(block.includes("await Promise.all(["), "independent D1 operations should run concurrently");
  const touch = block.indexOf("UPDATE account_sessions SET last_seen_at=?");
  const roles = block.indexOf("SELECT role,event_id FROM eventhub_web_roles");
  assert.ok(touch >= 0 && roles >= 0, "both session touch and role lookup must be retained");
  assert.ok(block.indexOf(".run()") < block.indexOf(".all()"), "both operations remain explicit D1 queries");
});


test("public catalogue and announcement reads use D1 replica-capable unconstrained sessions", () => {
  const helperStart = api.indexOf("function publicReadDatabase(env){");
  const helperEnd = api.indexOf("async function publicEvents(env){", helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart, "public read database helper must exist");
  assert.ok(api.slice(helperStart, helperEnd).includes('env.DB.withSession("first-unconstrained")'));
  const eventsStart = helperEnd;
  const eventsEnd = api.indexOf("async function publicAnnouncements(env){", eventsStart);
  const events = api.slice(eventsStart, eventsEnd);
  assert.ok(events.includes("const db=publicReadDatabase(env)"));
  assert.ok(events.includes("db.prepare("));
  assert.ok(!events.includes("env.DB.prepare("));
  const announcementsEnd = api.indexOf("function backupBlobToBase64", eventsEnd);
  const announcements = api.slice(eventsEnd, announcementsEnd);
  assert.ok(announcements.includes("const db=publicReadDatabase(env)"));
  assert.ok(announcements.includes("db.prepare("));
  assert.ok(!announcements.includes("env.DB.prepare("));
});


test("Live API smoke treats the retired Organizer shifts route as absent while real protected routes retain 401/403 checks",()=>{
 for (const route of [
  "check_not_found POST /api/organizer/shifts",
  "check_not_found GET /api/volunteer/shifts",
  "check_not_found POST /api/volunteer/shifts/respond"
 ]) assert.ok(smokeWorkflow.includes(route), route + " must expect the intentionally retired route to return 404");
 assert.ok(!smokeWorkflow.includes("check_unauthorized POST /api/organizer/shifts"));
 assert.ok(!smokeWorkflow.includes("check_unauthorized GET /api/volunteer/shifts"));
 assert.ok(!smokeWorkflow.includes("check_unauthorized POST /api/volunteer/shifts/respond"));
 assert.ok(smokeWorkflow.includes('case "$code" in 401|403)'));
});


test("My Hub data failures never masquerade as empty states and can be retried", () => {
  const loaderStart = frontend.lastIndexOf("function loadWorkspaceData(path)");
  const loaderEnd = frontend.indexOf("function renderSuperAdminControlCentre()", loaderStart);
  const loader = frontend.slice(loaderStart, loaderEnd);
  assert.ok(loader.includes('const needsRegistrations=path==="/me"||path==="/me/registrations"||path==="/me/pass"||path.startsWith("/me/pass/")'));
  assert.ok(loader.includes('if(needsRegistrations){const p=await workspaceRequest("/api/me/registrations")'));
  assert.ok(frontend.includes("function workspaceErrorPanel(key)"));
  assert.ok(frontend.includes('data-action="retry-workspace"'));
  assert.ok(frontend.includes('failed&&!path.startsWith("/me/support")?workspaceErrorPanel(key)'));
  assert.ok(frontend.includes('if(action==="retry-workspace")'));
  assert.ok(frontend.includes('delete state.workspaceErrors[key];state.workspaceLoaded[key]=false;loadWorkspaceData(currentRoute())'));
  assert.ok(frontend.includes('data-action="retry-support"'), "support history retains its dedicated retry action");
});


test("My Hub registrations provide mobile cards without removing the desktop table", () => {
  const start = frontend.lastIndexOf("function workspaceParticipant(path)");
  const end = frontend.indexOf("function workspaceVolunteer(path)", start);
  const participant = frontend.slice(start, end);
  assert.ok(participant.includes("const mobileCards=regs.map"));
  assert.ok(participant.includes("registrations-desktop"));
  assert.ok(participant.includes('class="registrations-mobile"'));
  assert.ok(participant.includes('data-action="cancel-registration"'));
  assert.ok(participant.includes('data-route="/me/pass/'));
  assert.ok(css.includes(".registrations-mobile{display:none}"));
  assert.ok(css.includes("@media(max-width:700px){"));
  assert.ok(css.includes(".registrations-desktop{display:none}"));
  assert.ok(css.includes(".registrations-mobile{display:grid;gap:12px}"));
});


test("Account role identity preserves the non-privileged Participant label for internal participant accounts", () => {
  const start=frontend.lastIndexOf("function accountRoleIdentity(accountEmail)");
  const end=frontend.indexOf("function workspaceScannerShortcut",start);
  const identity=frontend.slice(start,end);
  assert.ok(identity.includes('participant:"Participant"'));
  assert.ok(identity.includes('visibleRoles.push("Participant")'));
  assert.ok(identity.includes("state.roles"));
  assert.ok(identity.includes("hasWebRole"));
});

test("My Hub navigation groups Personal, Volunteer and Administrator destinations without changing routes", () => {
  const start = frontend.lastIndexOf("function roleSidebar(role,path)");
  const end = frontend.indexOf("function accountRoleIdentity(accountEmail)", start);
  const nav = frontend.slice(start, end);
  for (const route of ["/me","/me/registrations","/me/pass","/me/support","/me/feedback","/me/notifications","/me/profile","/volunteer","/volunteer/scan","/volunteer/attendance","/admin","/admin/feedback","/admin/events","/admin/registrations","/admin/tickets","/admin/team","/admin/scan","/admin/attendance","/admin/audit","/admin/control-centre"]) {
    assert.ok(nav.includes('"'+route+'"'), "missing existing workspace destination "+route);
  }
  assert.ok(nav.includes("data-workspace-group=\"'+name+'\""));
  assert.ok(nav.includes('localStorage.getItem("eventhub.workspace."+name)'));
  assert.ok(nav.includes('aria-current="page"'));
  assert.ok(frontend.includes('document.addEventListener("toggle"'));
  assert.ok(frontend.includes("Keep workspace navigation stationary during renders"));
  assert.ok(!frontend.includes('workspaceNav.scrollTo({left:'));
  assert.ok(css.includes(".workspace-nav-links{display:flex;flex-direction:column"));
  assert.ok(css.includes(".workspace .sidebar.workspace-nav{display:flex;flex-direction:column"));
});


test("mobile navigation does not auto-scroll and camera startup is cancelled after route changes", () => {
  assert.ok(frontend.includes("cameraRequestId"));
  assert.ok(frontend.includes("cameraStarting"));
  assert.ok(frontend.includes("stream.getTracks().forEach(track=>track.stop())"));
  assert.ok(frontend.includes("const requestIsCurrent=()=>"));
  assert.ok(frontend.includes("if(!requestIsCurrent()||!state.cameraLoop||!state.cameraStream)return;"));
});


test("Global header consolidates account, role links and sign-out into one responsive account menu", () => {
  const start = frontend.lastIndexOf("function header(){");
  const end = frontend.indexOf('document.addEventListener("click",async ev=>{', start);
  const header = frontend.slice(start, end);
  assert.ok(header.includes('class="account-menu"'));
  assert.ok(header.includes('data-action="logout"'));
  assert.ok(header.includes('data-action="close-account-menu"'));
  assert.ok(header.includes('href="/me/profile"'));
  assert.ok(header.includes('href="/me/sessions"'));
  assert.ok(header.includes('hasWebRole("volunteer")'));
  assert.ok(header.includes('hasWebRole("admin")'));
  assert.ok(!header.includes('roleLinks.join'));
  assert.ok(css.includes(".account-menu-panel{position:absolute"));
  assert.ok(css.includes(".account-menu[open] .account-menu-panel{position:fixed;inset:0"));
  assert.ok(frontend.includes('if(action==="close-account-menu")'));
});


test("Pass expiry uses selected session bounds and end-of-local-day fallback", () => {
  const start = api.indexOf("const PASS_ROW_SQL=");
  const end = api.indexOf("async function authProxy", start);
  const passSource = api.slice(start, end);
  assert.ok(passSource.includes("e.timezone"));
  assert.ok(passSource.includes("eventhub_web_registration_tickets rt"));
  assert.ok(passSource.includes("JOIN eventhub_web_sessions s ON s.id=rt.session_id AND s.status='active'"));
  assert.ok(passSource.includes("ORDER BY julianday(s.starts_at) ASC"));
  assert.ok(passSource.includes("ORDER BY julianday(s.ends_at) DESC"));
  assert.ok(passSource.includes("session_ticket_count"));
  const viewStart=api.indexOf("function passView(",start);
  const viewEnd=api.indexOf("async function authProxy",viewStart);
  const viewSource=api.slice(viewStart,viewEnd);
  assert.ok(viewSource.includes("sessionStartAt:r.session_start_at||null"));
  assert.ok(viewSource.includes("sessionEndAt:r.session_end_at||null"));
  assert.ok(viewSource.includes("sessionUnavailable"));
  const passView=new Function(viewSource+"; return passView;")();
  const unavailable=passView({
    event_status:"active",event_active:1,session_ticket_count:2,active_session_ticket_count:0
  },"qr",null,[]);
  assert.equal(unavailable.sessionUnavailable,true);
  assert.equal(unavailable.validForEntry,false);
  const active=passView({
    event_status:"active",event_active:1,session_ticket_count:2,active_session_ticket_count:1,
    session_start_at:"2026-01-15T12:00:00+03:00",session_end_at:"2026-01-15T15:00:00+03:00"
  },"qr",null,[]);
  assert.equal(active.sessionUnavailable,false);
  assert.equal(active.sessionStartAt,"2026-01-15T12:00:00+03:00");
  assert.equal(active.sessionEndAt,"2026-01-15T15:00:00+03:00");

  const helperStart = frontend.lastIndexOf("function passEventTimestamp(pass,defaultTime){");
  const helperEnd = frontend.indexOf("function passTemplateData(pass){", helperStart);
  const helperSource = frontend.slice(helperStart, helperEnd);
  assert.ok(helperStart >= 0 && helperEnd > helperStart);
  const helpers = new Function(helperSource + "; return {passEventStartTimestamp,passEventEndTimestamp,passStoredTimestamp};")();

  // Legacy no-session registrations: event_time is the start, not the end.
  const winterStart=helpers.passEventStartTimestamp({event_date:"2026-01-15",event_time:"12:00",timezone:"Europe/Amsterdam"});
  const winterFallbackEnd=helpers.passEventEndTimestamp({event_date:"2026-01-15",event_time:"12:00",timezone:"Europe/Amsterdam"});
  const summerStart=helpers.passEventStartTimestamp({event_date:"2026-07-15",event_time:"12:00",timezone:"Europe/Amsterdam"});
  const summerFallbackEnd=helpers.passEventEndTimestamp({event_date:"2026-07-15",event_time:"12:00",timezone:"Europe/Amsterdam"});
  assert.equal(winterStart,Date.parse("2026-01-15T11:00:00Z"));
  assert.equal(winterFallbackEnd,Date.parse("2026-01-15T22:59:00Z"));
  assert.equal(summerStart,Date.parse("2026-07-15T10:00:00Z"));
  assert.equal(summerFallbackEnd,Date.parse("2026-07-15T21:59:00Z"));

  // Explicit UTC offsets are honored; timezone-less session timestamps are
  // interpreted in the event timezone rather than the browser's timezone.
  assert.equal(
    helpers.passEventStartTimestamp({event_date:"2026-01-15",event_time:"12:00",timezone:"Europe/Amsterdam",sessionStartAt:"2026-01-15T15:00:00+03:00"}),
    Date.parse("2026-01-15T12:00:00Z")
  );
  assert.equal(
    helpers.passEventEndTimestamp({event_date:"2026-01-15",timezone:"Europe/Amsterdam",sessionEndAt:"2026-01-15T18:00:00"}),
    Date.parse("2026-01-15T17:00:00Z")
  );
  assert.ok(Number.isNaN(helpers.passEventEndTimestamp({event_date:"invalid",timezone:"Europe/Amsterdam"})));

  const validityStart=frontend.lastIndexOf("function passValidity(pass){");
  const validityEnd=frontend.indexOf("function passQrSource(pass)",validityStart);
  const validitySource=frontend.slice(validityStart,validityEnd);
  assert.ok(validitySource.includes("eventEndAt<=now"));
  assert.ok(validitySource.includes("eventStartAt<=now"));
  assert.ok(validitySource.includes("pass.sessionUnavailable===true"));
  assert.ok(validitySource.includes("activeNow,upcoming"));
});

test("Mobile registration cards expose expandable status and submission details without changing desktop tables", () => {
  const start=frontend.lastIndexOf("const mobileCards=regs.map");
  const end=frontend.indexOf('return pageHead(t("registrations").toUpperCase()',start);
  const block=frontend.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.ok(frontend.includes("registrations-desktop"));
  assert.ok(frontend.includes("registrations-mobile"));
  assert.ok(block.includes('class="registration-card-details"'));
  assert.ok(block.includes('displayDateTime(r.created_at)'));
  assert.ok(block.includes('liveStatus(r.status)'));
});


test("My passes keep cancelled events out of upcoming passes and show separate history", () => {
  const start = frontend.lastIndexOf("function passValidity(pass)");
  const end = frontend.indexOf("function passQrSource(pass)", start);
  const validity = frontend.slice(start, end);
  assert.ok(validity.includes('const cancelled=pass.eventState==="cancelled"'));
  assert.ok(validity.includes('valid:key==="valid"||key==="upcoming"'));
  const participantStart = frontend.lastIndexOf("function workspaceParticipant(path)");
  const participantEnd = frontend.indexOf("function workspaceVolunteer(path)", participantStart);
  const participant = frontend.slice(participantStart, participantEnd);
  assert.ok(participant.includes("passValidity(pass).activeNow"));
  assert.ok(participant.includes("passValidity(pass).upcoming"));
  assert.ok(participant.includes("const cancelled=passes.filter(pass=>passValidity(pass).cancelled)"));
  assert.ok(participant.includes('en?"Cancelled passes":"Отменённые пропуска"'));
  assert.ok(participant.includes('en?"Expired / past passes":"Истёкшие / прошедшие пропуска"'));
});


test("My Hub support conversation distinguishes loading, failure and missing records", () => {
  const start = frontend.lastIndexOf("function renderGuestSupport(path)");
  const end = frontend.indexOf("function workspaceVolunteer(path)", start);
  const support = frontend.slice(start, end);
  assert.ok(support.includes('const supportDetailKey="guestSupport:"+path'));
  assert.ok(support.includes("supportDetailError)return pageHead"));
  assert.ok(support.includes("workspaceErrorPanel(supportDetailKey)"));
  assert.ok(support.includes("state.workspaceLoading?.[supportDetailKey]"));
  assert.ok(support.includes("loadingPanel()"));
  assert.ok(support.includes('data-action="retry-support"'));
});


test("Participant workspace label is distinct from account roles and never implies Guest authorization", () => {
  const start = frontend.lastIndexOf("function workspaceLayout(role,path,content)");
  const end = frontend.indexOf("function loadWorkspaceData(path)", start);
  const layout = frontend.slice(start, end);
  assert.ok(layout.includes('const workspaceLabel=role==="guest"?(state.lang==="ru"?"Личное":"Personal"):t(role)'));
  assert.ok(layout.includes("safeText(workspaceLabel)"));
  const identityStart = frontend.lastIndexOf("function accountRoleIdentity(accountEmail)");
  const identityEnd = frontend.indexOf("function workspaceLayout(role,path,content)", identityStart);
  const identity = frontend.slice(identityStart, identityEnd);
  assert.ok(identity.includes('visibleRoles.push("Super Admin")'));
  assert.ok(identity.includes('visibleRoles.push("Admin")'));
  assert.ok(identity.includes('visibleRoles.push("Volunteer")'));
  assert.ok(identity.includes('visibleRoles.push("Participant")'));
});


test("My Hub live data requests have a bounded timeout and abort the underlying fetch", () => {
  const requestStart = frontend.lastIndexOf("async function apiRequest(path,options={},stepUpRetry=false)");
  const requestEnd = frontend.indexOf("function hasWebRole(role)", requestStart);
  const request = frontend.slice(requestStart, requestEnd);
  assert.ok(request.includes("options.signal?{signal:options.signal}"));
  const workspaceStart = frontend.lastIndexOf("async function workspaceRequest(path,timeoutMs=25000)");
  const workspaceEnd = frontend.indexOf("function refreshWorkspaceCache()", workspaceStart);
  const workspace = frontend.slice(workspaceStart, workspaceEnd);
  assert.ok(workspace.includes("new AbortController()"));
  assert.ok(workspace.includes("Math.min(30000"));
  assert.ok(workspace.includes("controller.abort()"));
  assert.ok(workspace.includes("window.clearTimeout(timer)"));
  const loaderStart = frontend.lastIndexOf("function loadWorkspaceData(path)");
  const loaderEnd = frontend.indexOf("function renderSuperAdminControlCentre()", loaderStart);
  assert.ok(frontend.slice(loaderStart, loaderEnd).includes('workspaceRequest("/api/me/feedback")'));
  assert.ok(frontend.slice(loaderStart, loaderEnd).includes('workspaceRequest("/api/me/support")'));
});


test("QR scanner navigation and floating shortcut require an active scanner-capable workspace", () => {
  const eventsStart = api.indexOf('if(path==="/api/volunteer/events"&&method==="GET")');
  const eventsEnd = api.indexOf('if(path==="/api/volunteer/scan"&&method==="POST")', eventsStart);
  const eventsRoute = api.slice(eventsStart, eventsEnd);
  assert.ok(eventsRoute.includes("1 AS scanner_enabled"));
  assert.ok(eventsRoute.includes("json_each(s.permissions_json)"));
  assert.ok(eventsRoute.includes("'qr.entry','qr.proof','qr.exit'"));
  const navStart = frontend.lastIndexOf("function roleSidebar(role,path)");
  const navEnd = frontend.indexOf("function accountRoleIdentity(accountEmail)", navStart);
  const nav = frontend.slice(navStart, navEnd);
  assert.ok(nav.includes("hasVolunteerScanner"));
  assert.ok(nav.includes('item[0]!=="/volunteer/scan"||hasWebRole("admin")||hasVolunteerScanner'));
  const volunteerStart = frontend.lastIndexOf("function workspaceVolunteer(path)");
  const volunteerEnd = frontend.indexOf("function workspaceOrganizer(path)", volunteerStart);
  const volunteer = frontend.slice(volunteerStart, volunteerEnd);
  assert.ok(volunteer.includes("Number(e.scanner_enabled)===1"));
  assert.ok(volunteer.includes("scannerPage(scannable"));
  const shortcutStart = frontend.lastIndexOf("function workspaceScannerShortcut(role,path)");
  const shortcutEnd = frontend.indexOf("function workspaceLayout(role,path,content)", shortcutStart);
  const shortcut = frontend.slice(shortcutStart, shortcutEnd);
  assert.ok(shortcut.includes('role==="admin"&&path==="/admin"'));
  assert.ok(shortcut.includes('role==="volunteer"&&path==="/volunteer"'));
  assert.ok(shortcut.includes("data-route=\"'+target+'\""));
  assert.ok(css.includes(".scanner-fab{position:fixed"));
  assert.ok(css.includes("bottom:calc(var(--eventhub-mobile-nav-height, 80px) + 16px)"));
});


test("Workspace navigation uses compact English and Russian labels with full accessible names", () => {
  const helperStart = frontend.lastIndexOf("function workspaceNavCompactLabel(key)");
  const navStart = frontend.lastIndexOf("function roleSidebar(role,path)");
  const navEnd = frontend.indexOf("function accountRoleIdentity(accountEmail)", navStart);
  const helper = frontend.slice(helperStart, navStart);
  const nav = frontend.slice(navStart, navEnd);
  for (const key of ["dashboard","registrations","myPass","support","feedback","notifications","profile","volunteerHome","scanner","attendance","adminHome","manageEvents","adminRegistrations","tickets","team","media","analytics","auditLog","communications"]) {
    assert.ok(helper.includes(key+":"), "missing compact label for "+key);
  }
  assert.ok(nav.includes("workspaceNavCompactLabel(item[2])"));
  assert.ok(nav.includes("workspace-nav-label-full"));
  assert.ok(nav.includes("workspace-nav-label-compact"));
  assert.ok(nav.includes('safeText(compact+" — "+full)'));
  assert.ok(nav.includes("title=\"'+safeText(full)+'\""));
  assert.ok(css.includes(".workspace-nav-label-compact{display:none}"));
  assert.ok(css.includes(".workspace-nav-label-full{display:none}"));
});


test("Mobile bottom navigation clearance follows its rendered height and safe-area layout", () => {
  const renderStart = frontend.lastIndexOf("function render(){");
  const renderEnd = frontend.indexOf("function publicStatus(status)", renderStart);
  const render = frontend.slice(renderStart, renderEnd);
  assert.ok(render.includes('getBoundingClientRect().height'));
  assert.ok(render.includes('new ResizeObserver(syncMobileNavHeight)'));
  assert.ok(render.includes('setProperty("--eventhub-mobile-nav-height"'));
  assert.ok(css.includes(".page{padding-bottom:calc(var(--eventhub-mobile-nav-height, 104px) + 18px)}"));
  assert.ok(css.includes(".footer{padding-bottom:calc(var(--eventhub-mobile-nav-height, 104px) + 18px)}"));
});

test("QR generator is lazy-loaded and does not block initial boot", () => {
  const boot=readFileSync(join(root,"..","assets","hostel5-boot.js"),"utf8");
  assert.ok(!boot.startsWith('import qrcode from "./qrcode.mjs"'));
  assert.ok(boot.includes('import("./qrcode.mjs")'));
  assert.ok(boot.includes("window.createHostel5QRReady"));
  const app=frontend;
  assert.ok(app.includes("await window.createHostel5QRReady(pass.qrToken)"));
});

test("Mobile homepage does not preload a below-fold hero photo or run expensive ambient effects", () => {
  const html=readFileSync(join(root,"..","index.html"),"utf8");
  assert.ok(!html.includes('rel="preload" as="image" href="/assets/hostel5-building.webp"'));
  assert.match(html, /\/assets\/hostel5\.css\?v=\d{8}-\d+/);
  assert.match(html, /\/assets\/hostel5\.js\?v=\d{8}-\d+/);
  assert.ok(frontend.includes('loading="lazy" fetchpriority="low" decoding="async"'));
  assert.ok(css.includes('.ambient,body:before{display:none!important}'));
  assert.ok(css.includes('.glass,.topbar,.mobile-bottom,.modal-backdrop{backdrop-filter:none!important'));
  assert.ok(css.includes('.home-events,.home-values,.home-community,.home-cta,.site-footer{content-visibility:auto'));
});

test("Homepage footer heading hierarchy, seasonal contrast and non-blocking font loading are preserved", () => {
  const footerStart=frontend.lastIndexOf("function footer(){");
  const footerEnd=frontend.indexOf("function ",footerStart+20);
  const footer=frontend.slice(footerStart,footerEnd);
  assert.ok(footer.includes('<h3 class="footer-section-title">'));
  assert.ok(!footer.includes("<h4>"));
  assert.ok(css.includes("body.light-mode .mobile-bottom a.active,body.season-winter .mobile-bottom a.active{color:#284f3d}"));
  const html=readFileSync(join(root,"..","index.html"),"utf8");
  assert.ok(html.includes('id="eventhub-google-fonts" rel="stylesheet" media="print"'));
  assert.ok(html.includes('/assets/font-loader.js?v=20261226-1'));
  assert.ok(html.includes('<link rel="preload" as="style"'));
  assert.ok(frontend.includes('loading="lazy" fetchpriority="low" decoding="async"'));
});

test("Below-fold mobile hero photo is lazy-loaded without a high-priority preload", () => {
  const index = readFileSync(join(root, "..", "index.html"), "utf8");
  assert.ok(!index.includes('rel="preload" as="image" href="/assets/hostel5-building.webp"'));
  assert.ok(frontend.includes('src="/assets/hostel5-building.webp"'));
  assert.ok(frontend.includes('loading="lazy" fetchpriority="low" decoding="async"'));
  assert.ok(frontend.includes('width="320" height="320"'));
});

test("Account sign-out has one canonical control across public header and Owner workspace", () => {
  const headerStart = frontend.lastIndexOf("function header(){");
  const headerEnd = frontend.indexOf("\n}", headerStart);
  const header = frontend.slice(headerStart, headerEnd);
  assert.equal((header.match(/data-action="logout"/g)||[]).length,1);
  const ownerStart = frontend.lastIndexOf("function renderSuperAdminControlCentre()");
  const ownerEnd = frontend.indexOf("function workspaceParticipant(path)", ownerStart);
  const owner = frontend.slice(ownerStart, ownerEnd);
  assert.ok(!owner.includes('data-action="logout"'));
  assert.ok(frontend.includes('data-action="close-account-menu"'));
});


test("Public routes render before asynchronous session and catalogue requests", () => {
  const bootStart = frontend.lastIndexOf("async function bootEventHub(){");
  const boot = frontend.slice(bootStart);
  const initialRender = boot.indexOf("if([\"/\",\"/events\",\"/about\",\"/announcements\",\"/help\",\"/terms\",\"/privacy\",\"/contacts\",\"/calendar\",\"/volunteer\"].includes(initialRoute))render();");
  const firstAwait = boot.indexOf("await ");
  assert.ok(initialRender >= 0, "public-route early render is missing");
  assert.ok(firstAwait > initialRender, "public route waits for a network/session promise before first paint");
  assert.ok(boot.includes("const initialCachedSession=readSessionCache()"), "cached account should be available for the initial header");
  assert.ok(boot.includes("const cachedSession=readSessionCache()"), "session cache must still be refreshed after OAuth restoration");
});
