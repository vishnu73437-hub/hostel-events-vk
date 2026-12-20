-- EventHub Super Admin AI: free-first Workers AI Neuron guard.
-- Additive migration. Apply only after a fresh verified production backup.
ALTER TABLE eventhub_ai_settings
  ADD COLUMN daily_neuron_limit INTEGER NOT NULL DEFAULT 7000
  CHECK(daily_neuron_limit BETWEEN 0 AND 10000);

ALTER TABLE eventhub_ai_usage
  ADD COLUMN neuron_usage INTEGER NOT NULL DEFAULT 0
  CHECK(neuron_usage>=0);

CREATE TABLE IF NOT EXISTS eventhub_ai_neuron_reservations (
  id TEXT PRIMARY KEY,
  day_key TEXT NOT NULL,
  reserved_neurons INTEGER NOT NULL CHECK(reserved_neurons>0),
  actual_neurons INTEGER NOT NULL DEFAULT 0 CHECK(actual_neurons>=0),
  status TEXT NOT NULL CHECK(status IN ('reserved','settled','released')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_ai_neuron_reservations_day
ON eventhub_ai_neuron_reservations(day_key,status,expires_at);
