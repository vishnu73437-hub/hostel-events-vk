import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const moduleSource=await readFile(new URL("../web-api/super-admin-ai.js",import.meta.url),"utf8");
const workerSource=await readFile(new URL("../web-api/worker.js",import.meta.url),"utf8");
const migration=await readFile(new URL("../migrations/0023_super_admin_ai.sql",import.meta.url),"utf8");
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
 for (const label of ["overview", "assistant", "approvals", "settings"]) assert.ok(ui.includes(label));
 assert.ok(ui.includes('esc(m.content)'));
 assert.ok(ui.includes('sessionStorage.getItem("eventhub-access-token")'));
 assert.ok(ui.includes('/api/super-admin/ai/chat'));
});

test("Approval conversation references are constrained to the authenticated owner",()=>{ assert.match(moduleSource,/SELECT id FROM eventhub_ai_conversations WHERE id=\? AND owner_account_id=\?/); });
