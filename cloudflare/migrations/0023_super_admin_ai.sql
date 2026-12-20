-- EventHub Super Admin AI foundation.
-- Additive, owner-scoped storage. Apply only after a fresh verified production backup.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_ai_settings (
  singleton INTEGER PRIMARY KEY CHECK(singleton=1),
  ai_enabled INTEGER NOT NULL DEFAULT 0 CHECK(ai_enabled IN (0,1)),
  emergency_shutdown INTEGER NOT NULL DEFAULT 0 CHECK(emergency_shutdown IN (0,1)),
  daily_budget_usd REAL NOT NULL DEFAULT 5 CHECK(daily_budget_usd>=0),
  monthly_budget_usd REAL NOT NULL DEFAULT 50 CHECK(monthly_budget_usd>=0),
  retention_days INTEGER NOT NULL DEFAULT 90 CHECK(retention_days=90),
  updated_by TEXT REFERENCES accounts(id),
  updated_at TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
);
INSERT OR IGNORE INTO eventhub_ai_settings(singleton,ai_enabled,emergency_shutdown,daily_budget_usd,monthly_budget_usd,retention_days,updated_at)
VALUES(1,0,0,5,50,90,strftime('%Y-%m-%dT%H:%M:%fZ','now'));

CREATE TABLE IF NOT EXISTS eventhub_ai_conversations (
  id TEXT PRIMARY KEY,
  owner_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New conversation',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  archived_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ai_conversations_owner
ON eventhub_ai_conversations(owner_account_id,archived_at,updated_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_ai_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES eventhub_ai_conversations(id) ON DELETE CASCADE,
  owner_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('user','assistant')),
  content TEXT NOT NULL,
  model TEXT,
  input_tokens INTEGER NOT NULL DEFAULT 0 CHECK(input_tokens>=0),
  output_tokens INTEGER NOT NULL DEFAULT 0 CHECK(output_tokens>=0),
  estimated_cost_usd REAL NOT NULL DEFAULT 0 CHECK(estimated_cost_usd>=0),
  evidence_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ai_messages_conversation
ON eventhub_ai_messages(conversation_id,created_at);

CREATE TABLE IF NOT EXISTS eventhub_ai_usage (
  id TEXT PRIMARY KEY,
  owner_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  conversation_id TEXT REFERENCES eventhub_ai_conversations(id) ON DELETE SET NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  estimated_cost_usd REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ai_usage_owner_time
ON eventhub_ai_usage(owner_account_id,created_at);

CREATE TABLE IF NOT EXISTS eventhub_ai_approvals (
  id TEXT PRIMARY KEY,
  owner_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  conversation_id TEXT REFERENCES eventhub_ai_conversations(id) ON DELETE SET NULL,
  proposal_type TEXT NOT NULL CHECK(proposal_type IN ('code_change','configuration_change','security_action','report','other')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK(risk_level IN ('low','medium','high','critical')),
  parameters_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','expired','cancelled')),
  execution_status TEXT NOT NULL DEFAULT 'not_executed' CHECK(execution_status IN ('not_executed','blocked','executed','failed')),
  decision_reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  decided_at TEXT,
  decided_by TEXT REFERENCES accounts(id)
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ai_approvals_owner_status
ON eventhub_ai_approvals(owner_account_id,status,created_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_ai_audit (
  id TEXT PRIMARY KEY,
  actor_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  record_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ai_audit_created
ON eventhub_ai_audit(created_at DESC);
CREATE TRIGGER IF NOT EXISTS eventhub_ai_audit_no_update
BEFORE UPDATE ON eventhub_ai_audit BEGIN
  SELECT RAISE(ABORT,'AI audit history is append-only');
END;

CREATE TABLE IF NOT EXISTS eventhub_ai_alert_email_outbox (
  id TEXT PRIMARY KEY,
  alert_id TEXT NOT NULL REFERENCES eventhub_ops_alerts(id) ON DELETE CASCADE,
  recipient_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  dedupe_key TEXT NOT NULL UNIQUE,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','failed','skipped')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5),
  last_error TEXT,
  next_attempt_at TEXT NOT NULL,
  sent_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ai_alert_email_outbox_due
ON eventhub_ai_alert_email_outbox(status,next_attempt_at,created_at);
