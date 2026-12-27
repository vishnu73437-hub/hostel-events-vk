import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const source=await readFile(new URL("../monitor/worker.js",import.meta.url),"utf8");
const config=await readFile(new URL("../monitor/wrangler.toml",import.meta.url),"utf8");
const authConfig=await readFile(new URL("../wrangler.toml",import.meta.url),"utf8");
const apiConfig=await readFile(new URL("../web-api/wrangler.toml",import.meta.url),"utf8");
const apiWorker=await readFile(new URL("../web-api/worker.js",import.meta.url),"utf8");
const retirementMigration=await readFile(new URL("../migrations/0033_retire_super_admin_ai.sql",import.meta.url),"utf8");
test("Independent monitor runs every fifteen minutes using D1 and the Web API service binding",()=>{
 assert.match(config,/crons = \["\*\/15 \* \* \* \*"\]/);
 assert.match(config,/database_name = "eventhub-db"/);
 assert.match(config,/binding = "WEB_API"[\s\S]*service = "eventhub-web-api"/);
 assert.match(source,/env\.WEB_API\?\.fetch/);
 assert.doesNotMatch(source,/env\.AI|Workers AI|\.run\(MODEL/);
 assert.doesNotMatch(authConfig,/^\[ai\]/m);
});
test("Monitor checks frontend, Web API, D1, backup freshness and security monitor heartbeat",()=>{
 for(const term of ["SITE_URL","API_HEALTH_URL","SELECT 1 AS ok","eventhub_web_backup_jobs","security-anomaly-monitor"])assert.ok(source.includes(term));
});
test("Health alerts are deduplicated and resolved on recovery",()=>{
 assert.match(source,/status IN \('open','acknowledged'\)/);
 assert.match(source,/UPDATE eventhub_ops_alerts SET status='resolved'/);
 assert.match(source,/independent-monitor:web-api/);
});
test("Monitor logs healthy runs hourly and keeps retention bounded without pruning old rows",()=>{
 assert.match(source,/independent-core-health-monitor/);
 assert.match(source,/export const RUN_RETENTION_MS = 7\*86400000/);
 assert.match(source,/export const OTHER_RUN_RETENTION_MS = 90\*86400000/);
 assert.match(source,/RETENTION_POLICY_START/);
 assert.match(source,/getUTCMinutes\(\)===0/);
 assert.match(source,/getUTCMinutes\(\)!==0/);
 	assert.match(source,/LIMIT \?/);
});

test("Hourly cleanup prunes growing tables with retention days and the policy start guard",()=>{
 for(const table of ["eventhub_web_audit","account_auth_attempts","account_sessions","eventhub_web_storage_objects","eventhub_web_backup_jobs","eventhub_ops_alerts","eventhub_ops_alert_email_outbox","eventhub_web_email_notifications","eventhub_support_email_deliveries","eventhub_support_prealerts","eventhub_ai_audit","eventhub_ai_conversations","eventhub_ai_usage","eventhub_ai_neuron_reservations","account_challenges","eventhub_web_rate_limits"]){
  assert.ok(source.includes(table),table);
 }
 assert.match(source,/export const TABLE_CLEANUP_RETENTION_DAYS/);
 assert.match(source,/created_at>=\? AND \(expires_at<\? OR consumed_at<\?\)/);
 assert.match(source,/status IN \('sent','skipped','failed'\)/);
 assert.match(source,/status='resolved' AND COALESCE\(resolved_at,updated_at\)<\?/);
 assert.match(source,/DELETE FROM "\+table\+" WHERE "\+key\+" IN \(SELECT "\+key\+" FROM "\+table\+" WHERE "\+where\+" LIMIT \?\)/);
 assert.ok(source.includes("...tableCleanupRules(started)"));
 assert.match(source,/account_auth_attempts","id","created_at<\? AND created_at>=\?",\[cutoffSec\(30\),startSec\]/);
});

test("Hourly monitor records cleanup results and alerts when a cleanup rule fails",()=>{
 assert.match(source,/return \{ran:false,removed:0,failures:\[\]\}/);
 assert.match(source,/failures\.push\(\{table,error:message\}\)/);
 assert.match(source,/const cleanup=await cleanupOldRuns\(env,started\)/);
 assert.match(source,/checks\.cleanup=cleanup\.ran\?/);
 assert.match(source,/source:"independent-monitor:cleanup"/);
 assert.match(source,/One or more table cleanup rules failed\. Affected tables may keep growing\./);
 assert.match(source,/await resolveAlert\(env,"independent-monitor:cleanup",stamp\)/);
 assert.match(source,/failedTables:cleanup\.failures\.map\(f=>f\.table\)/);
});

test("Active alert notifications are retried idempotently and recovery resolves acknowledged alerts",()=>{
 assert.match(source,/await notifyOwner\(env,active\.id/);
 assert.match(source,/INSERT OR IGNORE/);
 assert.match(source,/status IN \('open','acknowledged'\)"/);
});

test("Owner alert email outbox is dispatched every minute by the existing Web API Cron",()=>{
 assert.match(apiConfig,/crons = \["\* \* \* \* \*"\]/);
 assert.match(apiWorker,/processOwnerAlertEmailOutbox\(env,25\)/);
 assert.match(source,/eventhub_ops_alert_email_outbox/);
 assert.match(apiWorker,/eventhub_ops_alert_email_outbox/);
 assert.doesNotMatch(source,/eventhub_ai_alert_email_outbox|ai-platform-alert/);
 assert.doesNotMatch(apiWorker,/processAiAlertEmailOutbox|eventhub_ai_alert_email_outbox/);
 assert.ok(retirementMigration.includes("ALTER TABLE eventhub_ai_alert_email_outbox") && retirementMigration.includes("RENAME TO eventhub_ops_alert_email_outbox"));
 assert.match(retirementMigration,/DROP INDEX IF EXISTS idx_eventhub_ai_alert_email_outbox_due/);
});

test("Independent monitor closes stale tracked operations and raises a deduplicated warning",()=>{
 assert.match(source,/started-2\*60\*60\*1000/);
 assert.match(source,/status='running' AND started_at<\?/);
 assert.match(source,/UPDATE eventhub_ops_runs SET status='failed',completed_at=\?,summary=\?,details_json=\? WHERE id=\? AND status='running'/);
 assert.match(source,/independent-monitor:stale-operations/);
 assert.match(source,/checks\.operations=\{ok:false,staleRunningCount:staleRuns\.length\}/);
 assert.match(source,/await resolveAlert\(env,"independent-monitor:stale-operations",stamp\)/);
});
