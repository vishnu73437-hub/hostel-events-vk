const API_HEALTH_URL = "https://eventhub-web-api/health";
const SITE_URL = "https://ksmuhostel5.cc.cd/";
const now = value => new Date(Number(value)||Date.now()).toISOString();
const id = () => crypto.randomUUID();
async function notifyOwner(env,alertId,details,stamp){
 const owner=await env.DB.prepare("SELECT account_id FROM eventhub_primary_owner WHERE singleton=1").first();
 if(!owner?.account_id)return;
 const preferences=await env.DB.prepare("SELECT email_enabled,inbox_enabled FROM eventhub_web_notification_preferences WHERE account_id=?").bind(owner.account_id).first();
 const inboxEnabled=preferences?Number(preferences.inbox_enabled)!==0:true;
 const emailEnabled=preferences?Number(preferences.email_enabled)!==0:true;
 const dedupe="platform-alert:"+alertId;
 if(inboxEnabled){
  await env.DB.prepare("INSERT INTO eventhub_web_inbox(id,account_id,notification_type,title,body,target_url,dedupe_key,created_at) SELECT ?,?,'platform_alert',?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM eventhub_web_inbox WHERE account_id=? AND dedupe_key=?)")
   .bind(id(),owner.account_id,details.title,details.message,"/admin/control-centre",dedupe,stamp,owner.account_id,dedupe).run();
 }
 if(emailEnabled){
  await env.DB.prepare("INSERT OR IGNORE INTO eventhub_ops_alert_email_outbox(id,alert_id,recipient_account_id,dedupe_key,payload_json,status,attempts,next_attempt_at,created_at,updated_at) VALUES(?,?,?,?,?,'pending',0,?,?,?)")
   .bind(id(),alertId,owner.account_id,dedupe,JSON.stringify({title:details.title,message:details.message,severity:details.severity}),stamp,stamp,stamp).run();
 }
}


async function probe(url,fetcher=fetch){
 try{
  const response=await fetcher(url,{method:"GET",headers:{"Accept":"text/html,application/json"},cache:"no-store",signal:AbortSignal.timeout(8000)});
  if(!response.ok)return {ok:false,status:response.status};
  if(url===API_HEALTH_URL){
   const payload=await response.json().catch(()=>null);
   return {ok:payload?.ok===true,status:response.status,service:payload?.service||null};
  }
  const html=await response.text();
  return {ok:html.includes('id="app"')&&html.includes("KSMU Hostel 5"),status:response.status};
 }catch(error){return {ok:false,error:String(error?.name||"network_error")};}
}
async function setAlert(env,{source,severity,title,message,details,stamp}){
 const active=await env.DB.prepare("SELECT id,status FROM eventhub_ops_alerts WHERE source=? AND status IN ('open','acknowledged') ORDER BY created_at DESC LIMIT 1").bind(source).first();
 if(active){
  await env.DB.prepare("UPDATE eventhub_ops_alerts SET severity=?,title=?,message=?,details_json=?,updated_at=? WHERE id=?").bind(severity,title,message,JSON.stringify(details),stamp,active.id).run();
  // Re-run the idempotent enqueue on every monitor tick so a transient notification
  // failure after alert creation cannot permanently suppress the owner's alert.
  await notifyOwner(env,active.id,{title,message,severity},stamp);
  return {id:active.id,created:false,status:active.status};
 }
 const alertId=id();
 await env.DB.prepare("INSERT INTO eventhub_ops_alerts(id,source,severity,status,title,message,details_json,created_at,updated_at) VALUES(?,?,?,'open',?,?,?,?,?)").bind(alertId,source,severity,title,message,JSON.stringify(details),stamp,stamp).run();
 await env.DB.prepare("INSERT INTO eventhub_security_events(id,category,severity,source,details_json,created_at) VALUES(?,?,?,?,?,?)").bind(id(),"platform_health_"+source.replace(/[^a-z0-9]+/gi,"_"),severity==="critical"?"critical":severity==="error"?"high":"medium","independent-platform-monitor",JSON.stringify(details),stamp).run();
 await notifyOwner(env,alertId,{title,message,severity},stamp);
 return {id:alertId,created:true,status:"open"};
}
async function resolveAlert(env,source,stamp){
 const result=await env.DB.prepare("UPDATE eventhub_ops_alerts SET status='resolved',resolved_at=?,updated_at=? WHERE source=? AND status IN ('open','acknowledged')").bind(stamp,stamp,source).run();
 return Number(result?.meta?.changes||0);
}
export const RUN_RETENTION_MS = 7*86400000;
export const OTHER_RUN_RETENTION_MS = 90*86400000;
// Rows created before this time are kept until the owner approves their removal.
export const RETENTION_POLICY_START = "2026-12-26T01:35:00.000Z";
const CLEANUP_BATCH_SIZE = 500;
const CLEANUP_MAX_BATCHES = 20;
// Healthy monitor runs are logged once per UTC hour, plus every failed run and
// the first healthy run after a failure. The other checks still run every tick.
async function shouldRecordHealthRun(env,started,status){
 if(status!=="succeeded")return true;
 if(new Date(started).getUTCMinutes()===0)return true;
 const previous=await env.DB.prepare("SELECT status FROM eventhub_ops_runs WHERE automation_key='independent-core-health-monitor' ORDER BY started_at DESC LIMIT 1").first();
 return !!previous&&previous.status!=="succeeded";
}
const DAY_MS = 86400000;
export const TABLE_CLEANUP_RETENTION_DAYS = {
 eventhub_web_audit:180,
 account_auth_attempts:30,
 account_sessions:30,
 eventhub_web_storage_objects:90,
 eventhub_web_backup_jobs:90,
 eventhub_ops_alerts:90,
 eventhub_ops_alert_email_outbox:30,
 eventhub_web_email_notifications:90,
 eventhub_support_email_deliveries:90,
 eventhub_support_prealerts:90,
 eventhub_ai_audit:180,
 eventhub_ai_conversations:90,
 eventhub_ai_usage:90,
 eventhub_ai_neuron_reservations:90,
 account_challenges:1,
 eventhub_web_rate_limits:1
};
// Per-table cleanup rules. Each rule removes only rows created (or updated for
// eventhub_web_rate_limits) at or after RETENTION_POLICY_START.
function tableCleanupRules(started){
 const start=RETENTION_POLICY_START,startSec=Math.floor(Date.parse(start)/1000);
 const cutoff=days=>new Date(started-days*DAY_MS).toISOString();
 const cutoffSec=days=>Math.floor((started-days*DAY_MS)/1000);
 return [
  ["eventhub_web_audit","id","created_at<? AND created_at>=?",[cutoff(180),start]],
  ["account_auth_attempts","id","created_at<? AND created_at>=?",[cutoffSec(30),startSec]],
  ["account_sessions","id","created_at>=? AND (expires_at<? OR (revoked_at IS NOT NULL AND revoked_at<?))",[start,cutoffSec(30),cutoff(30)]],
  ["eventhub_web_storage_objects","id","status='deleted' AND COALESCE(deleted_at,updated_at)<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_web_backup_jobs","id","created_at<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_ops_alerts","id","status='resolved' AND COALESCE(resolved_at,updated_at)<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_ops_alert_email_outbox","id","status IN ('sent','skipped','failed') AND COALESCE(sent_at,updated_at)<? AND created_at>=?",[cutoff(30),start]],
  ["eventhub_web_email_notifications","id","created_at<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_support_email_deliveries","id","created_at<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_support_prealerts","id","created_at<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_ai_audit","id","created_at<? AND created_at>=?",[cutoff(180),start]],
  ["eventhub_ai_conversations","id","COALESCE(updated_at,created_at)<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_ai_usage","id","created_at<? AND created_at>=?",[cutoff(90),start]],
  ["eventhub_ai_neuron_reservations","id","created_at<? AND created_at>=?",[cutoff(90),start]],
  ["account_challenges","id","created_at>=? AND (expires_at<? OR consumed_at<?)",[start,cutoffSec(1),cutoff(1)]],
  ["eventhub_web_rate_limits","key","updated_at<? AND updated_at>=?",[cutoff(1),start]]
 ];
}
// Retention cleanup runs once per UTC hour and deletes in bounded batches.
// It removes only rows created at or after RETENTION_POLICY_START.
async function cleanupOldRuns(env,started){
 if(new Date(started).getUTCMinutes()!==0)return {ran:false,removed:0,failures:[]};
 const healthCutoff=new Date(started-RUN_RETENTION_MS).toISOString();
 const otherCutoff=new Date(started-OTHER_RUN_RETENTION_MS).toISOString();
 const rules=[
  ["eventhub_ops_runs","id","automation_key='independent-core-health-monitor' AND status='succeeded' AND completed_at<? AND started_at>=?",[healthCutoff,RETENTION_POLICY_START]],
  ["eventhub_ops_runs","id","(automation_key<>'independent-core-health-monitor' OR status<>'succeeded') AND completed_at<? AND started_at>=?",[otherCutoff,RETENTION_POLICY_START]],
  ...tableCleanupRules(started)
 ];
 let removed=0;const failures=[];
 for(const [table,key,where,binds] of rules){
  try{
   for(let batch=0;batch<CLEANUP_MAX_BATCHES;batch++){
    const result=await env.DB.prepare("DELETE FROM "+table+" WHERE "+key+" IN (SELECT "+key+" FROM "+table+" WHERE "+where+" LIMIT ?)").bind(...binds,CLEANUP_BATCH_SIZE).run();
    const changes=Number(result?.meta?.changes||0);
    removed+=changes;
    if(changes<CLEANUP_BATCH_SIZE)break;
   }
  }catch(error){
   const message=String(error?.message||"unknown").slice(0,200);
   failures.push({table,error:message});
   console.error("EventHub cleanup failed for "+table+":",message);
  }
 }
 return {ran:true,removed,failures};
}
async function runPlatformMonitor(env,scheduledTime=Date.now()){
 const started=Number(scheduledTime)||Date.now(),stamp=now(started),runId=id(),checks={};
 let status="succeeded",summary="All independent platform health checks passed.";
 try{
  const [site,api,db]=await Promise.all([
   probe(SITE_URL),
   env.WEB_API?.fetch ? probe(API_HEALTH_URL,env.WEB_API.fetch.bind(env.WEB_API)) : Promise.resolve({ok:false,error:"service_binding_unavailable"}),
   env.DB.prepare("SELECT 1 AS ok").first().then(row=>({ok:Number(row?.ok)===1})).catch(()=>({ok:false}))
  ]);
  checks.frontend=site;checks.webApi=api;checks.database=db;
  const backup=await env.DB.prepare("SELECT status,completed_at FROM eventhub_web_backup_jobs ORDER BY created_at DESC LIMIT 1").first();
  const backupAt=backup?.status==="completed"&&backup.completed_at?Date.parse(backup.completed_at):NaN;
  const backupFresh=Number.isFinite(backupAt)&&started-backupAt<=36*60*60*1000;
  checks.backup={ok:backupFresh,lastCompletedAt:backup?.completed_at||null};
  const monitor=await env.DB.prepare("SELECT completed_at FROM eventhub_ops_runs WHERE automation_key='security-anomaly-monitor' AND status='succeeded' ORDER BY completed_at DESC LIMIT 1").first();
  const monitorAt=Date.parse(monitor?.completed_at||"");
  const deterministicMonitorFresh=Number.isFinite(monitorAt)&&started-monitorAt<=30*60*1000;
  checks.securityMonitor={ok:deterministicMonitorFresh,lastCompletedAt:monitor?.completed_at||null};
  const alerts=[];
  // Close tracked jobs that have remained running for over two hours. All
  // currently tracked operations (backup, restore rehearsal and monitors)
  // are bounded jobs; a stale marker must not masquerade as a live operation.
  const staleBefore=new Date(started-2*60*60*1000).toISOString();
  const staleResult=await env.DB.prepare("SELECT id,automation_key,started_at FROM eventhub_ops_runs WHERE status='running' AND started_at<? ORDER BY started_at LIMIT 20").bind(staleBefore).all();
  const staleRuns=staleResult.results||[];
  if(staleRuns.length){
   for(const stale of staleRuns){
    await env.DB.prepare("UPDATE eventhub_ops_runs SET status='failed',completed_at=?,summary=?,details_json=? WHERE id=? AND status='running'")
     .bind(stamp,"Tracked operation exceeded the two-hour execution window",JSON.stringify({error:"stale_running_operation",automationKey:stale.automation_key,startedAt:stale.started_at}),stale.id).run();
   }
   checks.operations={ok:false,staleRunningCount:staleRuns.length};
   alerts.push(await setAlert(env,{source:"independent-monitor:stale-operations",severity:"warning",title:"EventHub tracked operation became stale",message:"One or more tracked background operations remained running beyond the two-hour execution window and were marked failed.",details:{staleCount:staleRuns.length,automationKeys:[...new Set(staleRuns.map(row=>row.automation_key))]},stamp}));
  }else{
   checks.operations={ok:true,staleRunningCount:0};
   await resolveAlert(env,"independent-monitor:stale-operations",stamp);
  }
  if(!api.ok)alerts.push(await setAlert(env,{source:"independent-monitor:web-api",severity:"critical",title:"EventHub Web API health check failed",message:"The independent one-minute monitor could not verify the production Web API health endpoint.",details:{check:"web_api",result:api},stamp}));
  else await resolveAlert(env,"independent-monitor:web-api",stamp);
  if(!site.ok)alerts.push(await setAlert(env,{source:"independent-monitor:frontend",severity:"error",title:"EventHub frontend health check failed",message:"The production website did not return the expected healthy static shell.",details:{check:"frontend",result:site},stamp}));
  else await resolveAlert(env,"independent-monitor:frontend",stamp);
  if(!db.ok)alerts.push(await setAlert(env,{source:"independent-monitor:d1",severity:"critical",title:"EventHub production database health check failed",message:"The independent monitor could not complete a read-only D1 query.",details:{check:"database",result:db},stamp}));
  else await resolveAlert(env,"independent-monitor:d1",stamp);
  if(!backupFresh)alerts.push(await setAlert(env,{source:"independent-monitor:backup",severity:"warning",title:"EventHub encrypted backup is overdue",message:"No completed encrypted production backup is recorded within the 36-hour freshness window.",details:checks.backup,stamp}));
  else await resolveAlert(env,"independent-monitor:backup",stamp);
  if(!deterministicMonitorFresh)alerts.push(await setAlert(env,{source:"independent-monitor:security-monitor",severity:"error",title:"EventHub security monitor heartbeat is stale",message:"The existing deterministic security monitor has not completed within its 30-minute heartbeat window.",details:checks.securityMonitor,stamp}));
  else await resolveAlert(env,"independent-monitor:security-monitor",stamp);
  const cleanup=await cleanupOldRuns(env,started);
  checks.cleanup=cleanup.ran?{ran:true,ok:cleanup.failures.length===0,removed:cleanup.removed,failedTables:cleanup.failures.map(f=>f.table)}:{ran:false};
  if(cleanup.ran){
   if(cleanup.failures.length)alerts.push(await setAlert(env,{source:"independent-monitor:cleanup",severity:"error",title:"EventHub hourly cleanup failed",message:"One or more table cleanup rules failed. Affected tables may keep growing.",details:{removed:cleanup.removed,failures:cleanup.failures},stamp}));
   else await resolveAlert(env,"independent-monitor:cleanup",stamp);
  }
  if(alerts.length){status="failed";summary=alerts.length+" health condition(s) require attention.";}
  if(await shouldRecordHealthRun(env,started,status))await env.DB.prepare("INSERT INTO eventhub_ops_runs(id,automation_key,status,started_at,completed_at,summary,details_json) VALUES(?,'independent-core-health-monitor',?,?,?, ?,?)").bind(runId,status,stamp,now(),summary,JSON.stringify({checks,alertCount:alerts.length})).run();
  return {ok:status==="succeeded",runId,checkedAt:stamp,checks,alertCount:alerts.length};
 }catch(error){
  status="failed";summary="Independent platform monitor execution failed.";
  try{await env.DB.prepare("INSERT INTO eventhub_ops_runs(id,automation_key,status,started_at,completed_at,summary,details_json) VALUES(?,'independent-core-health-monitor','failed',?,?,?,?)").bind(runId,stamp,now(),summary,JSON.stringify({error:String(error?.message||"unknown").slice(0,200),checks})).run();}catch{}
  console.error("EventHub independent platform monitor failed:",error?.message||"unknown");
  return {ok:false,runId,checkedAt:stamp,checks,error:"monitor_execution_failed"};
 }
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname!=="/health")return new Response("Not found",{status:404});
  const result=await env.DB.prepare("SELECT 1 AS ok").first().then(row=>Number(row?.ok)===1).catch(()=>false);
  return Response.json({ok:result,service:"eventhub-platform-monitor",database:result,time:now()},{status:result?200:503,headers:{"Cache-Control":"no-store"}});
 },
 async scheduled(controller,env){await runPlatformMonitor(env,controller?.scheduledTime||Date.now());}
};
