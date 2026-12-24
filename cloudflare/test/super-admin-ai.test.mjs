import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFile } from "node:fs/promises";
const moduleSource=await readFile(new URL("../web-api/super-admin-ai.js",import.meta.url),"utf8");
const workerSource=await readFile(new URL("../web-api/worker.js",import.meta.url),"utf8");
const authSource=await readFile(new URL("../auth.js",import.meta.url),"utf8");
const monitorSource=await readFile(new URL("../monitor/worker.js",import.meta.url),"utf8");
const uiSource=await readFile(new URL("../../assets/super-admin-ai.js",import.meta.url),"utf8");
const migration=await readFile(new URL("../migrations/0023_super_admin_ai.sql",import.meta.url),"utf8");
const neuronMigration=await readFile(new URL("../migrations/0024_super_admin_ai_free_neurons.sql",import.meta.url),"utf8");
test("Super Admin AI is owner-only and requires the immutable Primary Owner plus enabled TOTP",()=>{
 assert.match(moduleSource,/eventhub_primary_owner WHERE singleton=1/);
 assert.match(moduleSource,/enabled_at/);
 assert.match(moduleSource,/eventhub_web_roles WHERE account_id=\? AND role='super_admin'/);
});
test("AI settings default disabled and emergency shutdown cannot be bypassed",()=>{
 assert.match(migration,/ai_enabled INTEGER NOT NULL DEFAULT 0/);
 assert.match(moduleSource,/config\.emergency_shutdown/);
 assert.match(moduleSource,/AI cannot be enabled while the AI emergency shutdown is active/);
});
test("AI chat uses Cloudflare Workers AI only and never executes model tool calls",()=>{
 assert.match(moduleSource,/@cf\/zai-org\/glm-4\.7-flash/);
 assert.match(moduleSource,/env\.AI\.run\(MODEL/);
 assert.match(moduleSource,/You have no tools and cannot change production/);
 assert.doesNotMatch(moduleSource,/function_call|tool_calls/);
});
test("Approval decisions require fresh MFA and never execute production actions",()=>{
 assert.match(moduleSource,/if\(!stepUp\(user\)\)/);
 assert.match(moduleSource,/execution_status='not_executed'/);
 assert.match(moduleSource,/no production action was executed/);
});
test("AI history is owner-scoped and 90-day retention is enforced",()=>{
 assert.match(moduleSource,/owner_account_id=\?/);
 assert.match(migration,/retention_days INTEGER NOT NULL DEFAULT 90 CHECK\(retention_days=90\)/);
 assert.match(moduleSource,/pruneSuperAdminAiData/);
});
test("AI audit records are append-only and individually hashed",()=>{
 assert.match(migration,/eventhub_ai_audit_no_update/);
 assert.doesNotMatch(migration,/eventhub_ai_audit_no_delete/);
 assert.match(moduleSource,/DELETE FROM eventhub_ai_audit WHERE created_at/);
 assert.match(moduleSource,/recordHash=await digest/);
});
test("AI prompts mask common personal and credential patterns",()=>{
 assert.match(moduleSource,/redactForModel/);
 assert.match(moduleSource,/redacted-secret/);
});
test("AI requests never run when spending limits have been reached",()=>{
 assert.match(moduleSource,/dailyBudgetUsd/);
 assert.match(moduleSource,/spend\.todayUsd>=Number\(config\.daily_budget_usd\)/);
});

test("Super Admin AI frontend provides dashboard, chat, approval and settings views with escaped model output", async () => {
 const ui = await readFile(new URL("../../assets/super-admin-ai.js", import.meta.url), "utf8");
 for (const label of ["overview", "assistant", "approvals", "settings"]) assert.ok(uiSource.includes(label));
 assert.ok(ui.includes('esc(m.content)'));
 assert.ok(ui.includes('sessionStorage.getItem("eventhub-access-token")'));
 assert.ok(ui.includes('/api/super-admin/ai/chat'));
});

test("Approval conversation references are constrained to the authenticated owner",()=>{ assert.match(moduleSource,/SELECT id FROM eventhub_ai_conversations WHERE id=\? AND owner_account_id=\?/); });

test("Super Admin AI migration executes on SQLite and enforces default-off settings plus audit immutability", () => {
 const db = new DatabaseSync(":memory:");
 db.exec("CREATE TABLE accounts(id TEXT PRIMARY KEY); INSERT INTO accounts(id) VALUES('owner');");
 db.exec(migration);
 const settings = db.prepare("SELECT ai_enabled,emergency_shutdown,retention_days,daily_budget_usd,monthly_budget_usd FROM eventhub_ai_settings WHERE singleton=1").get();
 assert.deepEqual({...settings}, {ai_enabled:0,emergency_shutdown:0,retention_days:90,daily_budget_usd:5,monthly_budget_usd:50});
 db.prepare("INSERT INTO eventhub_ai_audit(id,actor_account_id,action,entity_type,details_json,record_hash,created_at) VALUES(?,?,?,?,?,?,?)").run("audit-1","owner","test","test","{}","hash","2026-01-01T00:00:00.000Z");
 assert.throws(() => db.prepare("UPDATE eventhub_ai_audit SET action='tampered' WHERE id='audit-1'").run(), /append-only/);
 assert.equal(db.prepare("SELECT COUNT(*) AS n FROM eventhub_ai_audit").get().n,1);
 db.close();
});

test("Critical platform monitor alerts create deduplicated PWA inbox and email outbox notifications",()=>{
 assert.match(monitorSource,/eventhub_web_inbox/);
 assert.match(monitorSource,/eventhub_ai_alert_email_outbox/);
 assert.match(monitorSource,/INSERT OR IGNORE/);
 assert.match(migration,/CREATE TABLE IF NOT EXISTS eventhub_ai_alert_email_outbox/);
});
test("Owner alert emails reuse signed internal Auth notification delivery",()=>{
 assert.match(workerSource,/processAiAlertEmailOutbox/);
 assert.match(workerSource,/X-EventHub-Signature/);
 assert.match(authSource,/"ai_alert"/);
 assert.match(authSource,/aiAlertEmail\(payload\)/);
});

test("GLM-4.7-Flash runs with thinking disabled so the API returns final answer content",()=>{
 assert.match(moduleSource,/chat_template_kwargs:\{enable_thinking:false\}/);
});

test("AI emergency shutdown can disable an already-enabled AI service",()=>{ assert.match(moduleSource,/let enabled=body\.aiEnabled/); assert.match(moduleSource,/if\(shutdown===1\)enabled=0/); });

test("Approval decisions await a conditional state transition before audit",()=>{
 assert.ok(moduleSource.includes("const changed=await env.DB.prepare(\"UPDATE eventhub_ai_approvals"));
 assert.match(moduleSource,/changed\?\.meta\?\.changes/);
 assert.match(moduleSource,/already decided/);
});
test("Read-only intelligence endpoints are owner-scoped and expose only allowlisted modules",()=>{
 for(const kind of ["security","database","analytics","deployments","backups","access"])assert.ok(moduleSource.includes(kind+":"));
 assert.ok(moduleSource.includes("/api/super-admin/ai/intelligence"));
 assert.ok(moduleSource.includes("/api/super-admin/ai/overview"));
});
test("AI dashboard renders intelligence workspaces and loads evidence",()=>{
 for(const tab of ["security","database","analytics","deployments","backups","access"])assert.ok(uiSource.includes("['"+tab+"'"));
 assert.ok(uiSource.includes("function intelligence()"));
 assert.ok(uiSource.includes("/api/super-admin/ai/overview"));
});

test("AI model context contains bounded operational, security and alert evidence without user records",()=>{
 assert.match(moduleSource,/output\.signals=\{openAlerts:alerts\.results\|\|\[\],recentOperations:runs\.results\|\|\[\],recentSecurityEvents:security\.results\|\|\[\]\}/);
 assert.match(moduleSource,/LIMIT 8/);
 assert.doesNotMatch(moduleSource,/SELECT .*email.*FROM eventhub_web_registrations/);
});

test("Workers AI free-first guard reserves Neurons atomically before inference and fails closed at the EventHub daily cap",()=>{
 assert.match(moduleSource,/daily_neuron_limit/);
 assert.match(moduleSource,/eventhub_ai_neuron_reservations/);
 assert.match(moduleSource,/FREE_NEURON_BUDGET_EXHAUSTED/);
 assert.match(moduleSource,/5500\/1000000\+maxOutputTokens\*36400\/1000000/);
 assert.match(moduleSource,/max_tokens:maxOutputTokens/);
 assert.match(moduleSource,/status='released'/);
 assert.match(moduleSource,/neuron_usage/);
});

test("Free-Neuron migration sets a 7,000-Neuron EventHub cap and supports reservation accounting",()=>{
 const db=new DatabaseSync(":memory:");
 db.exec("CREATE TABLE accounts(id TEXT PRIMARY KEY); INSERT INTO accounts(id) VALUES('owner');");
 db.exec(migration);
 db.exec(neuronMigration);
 const settings=db.prepare("SELECT daily_neuron_limit FROM eventhub_ai_settings WHERE singleton=1").get();
 assert.equal(settings.daily_neuron_limit,7000);
 assert.ok(db.prepare("SELECT name FROM pragma_table_info('eventhub_ai_usage') WHERE name='neuron_usage'").get());
 assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='eventhub_ai_neuron_reservations'").get());
 db.close();
});

test("AI settings reads the persisted daily Neuron cap for accurate owner dashboard reporting",()=>{assert.match(moduleSource,/daily_neuron_limit,retention_days/);});

test("Sensitive AI settings use an in-app MFA dialog that works without browser prompt support",()=>{assert.match(uiSource,/function requestOwnerMfaCode\(\)/);assert.match(uiSource,/role=\"dialog\"/);assert.match(uiSource,/autocomplete=\"one-time-code\"/);assert.doesNotMatch(uiSource,/window\.prompt\(/);});


test("Super Admin AI frontend bounds stalled requests and exposes an in-panel retry action",()=>{
 assert.match(uiSource,/new AbortController\(\)/);
 assert.match(uiSource,/12 seconds/);
 assert.match(uiSource,/data-ai-retry/);
});


test("Super Admin AI validates the status envelope before reading readiness and returns a retryable error",()=>{
 assert.match(uiSource,/const statusData=status\?\.status/);
 assert.match(uiSource,/incomplete status response\. Please retry\./);
 assert.match(uiSource,/typeof statusData!=="object"/);
 assert.match(uiSource,/Array\.isArray\(statusData\)/);
});
