-- Fixed-window rate limits for public web forms.
CREATE TABLE IF NOT EXISTS eventhub_web_rate_limits (
  key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_web_rate_limits_updated ON eventhub_web_rate_limits(updated_at);
