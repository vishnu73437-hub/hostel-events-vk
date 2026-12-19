-- Private Support Inbox attachments stored in the existing Backblaze B2 private bucket.
-- Files are uploaded only through authenticated Worker routes; no public object URLs.
-- Allowed media are narrowly limited and are always served as downloads with nosniff.
-- This table stores metadata only; bytes remain in eventhub-private.

CREATE TABLE IF NOT EXISTS eventhub_support_attachments (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES eventhub_support_threads(id) ON DELETE CASCADE,
  message_id TEXT REFERENCES eventhub_support_messages(id) ON DELETE SET NULL,
  uploaded_by_account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  file_name TEXT NOT NULL CHECK(length(file_name) BETWEEN 1 AND 180),
  mime_type TEXT NOT NULL CHECK(mime_type IN ('application/pdf','image/jpeg','image/png','image/webp','text/plain')),
  size_bytes INTEGER NOT NULL CHECK(size_bytes BETWEEN 1 AND 10485760),
  sha256 TEXT NOT NULL CHECK(length(sha256)=64),
  object_key TEXT NOT NULL UNIQUE,
  internal_only INTEGER NOT NULL DEFAULT 0 CHECK(internal_only IN (0,1)),
  scan_status TEXT NOT NULL DEFAULT 'not_scanned' CHECK(scan_status='not_scanned'),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_attachments_thread
  ON eventhub_support_attachments(thread_id,internal_only,created_at);

CREATE INDEX IF NOT EXISTS idx_eventhub_support_attachments_uploader
  ON eventhub_support_attachments(uploaded_by_account_id,created_at DESC);
