import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const api = readFileSync(join(root, "web-api/worker.js"), "utf8");
const auth = readFileSync(join(root, "auth.js"), "utf8");
const frontend = readFileSync(join(root, "..", "assets", "hostel5.js"), "utf8");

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
  assert.ok(frontend.includes("eventhub-web-api.ksmu.workers.dev/auth/oauth/google/start"));
  assert.ok(frontend.includes("eventhub-web-api.ksmu.workers.dev/auth/oauth/telegram/start"));
  assert.ok(!frontend.includes("eventhub-vk.ksmu.workers.dev/auth/oauth/"));
  assert.ok(api.includes("const oauthRedirect="));
  assert.ok(api.includes('const expectedMethod=oauthRedirect?"GET":"POST"'));
  assert.ok(api.includes('const target="https://auth.internal/auth/"+path+url.search'));
  assert.ok(api.includes('responseHeaders.Location=location'));
  assert.ok(frontend.includes('accountRequest("oauth/exchange",{code})'));
  assert.ok(auth.includes("export default {"));\n  assert.ok(auth.includes("const response = await handleAccountAuth(request, env)"));\n  assert.ok(auth.includes("account_oauth_handoffs"));
  assert.ok(auth.includes("consumed_at IS NULL AND expires_at>? RETURNING account_id"));
  assert.ok(auth.includes('APP_URL+"/?oauth_code="'));
  assert.ok(api.includes('"oauth/exchange"'));
});

test("the participant registration form is account-gated and returns to the requested event after sign-in", () => {
  assert.ok(frontend.includes('sessionStorage.setItem("eventhub-return-to",path)'));
  assert.ok(frontend.includes('function consumeReturnTo()'));
  assert.ok(frontend.includes('apiRequest("/api/register"'));
  assert.ok(frontend.includes('data-route="/me/registrations"'));
});
