-- Guest support requests sent from the public Help page without an account.
-- Kept separate from account-owned Support Inbox threads so the account
-- ownership rules and foreign keys of eventhub_support_threads stay unchanged.
-- Additive only: no existing rows are changed or removed.

CREATE TABLE IF NOT EXISTS eventhub_guest_support_requests (
  id TEXT PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL CHECK(length(full_name) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK(length(email) BETWEEN 5 AND 254),
  subject TEXT NOT NULL CHECK(length(subject) BETWEEN 5 AND 160),
  category TEXT NOT NULL DEFAULT 'other' CHECK(category IN ('account','registration','ticket','attendance','event','privacy','technical','other')),
  message TEXT NOT NULL CHECK(length(message) BETWEEN 10 AND 5000),
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_progress','resolved','closed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_eventhub_guest_support_requests_queue
  ON eventhub_guest_support_requests(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_eventhub_guest_support_requests_created
  ON eventhub_guest_support_requests(created_at DESC);
