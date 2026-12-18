-- EventHub private object-storage metadata for Backblaze B2.
-- Object bytes remain in a private B2 bucket; D1 stores metadata only.
CREATE TABLE IF NOT EXISTS eventhub_web_storage_objects (
  id TEXT PRIMARY KEY,
  object_key TEXT NOT NULL UNIQUE,
  owner_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
  purpose TEXT NOT NULL CHECK(purpose IN ('event_image','event_attachment','profile_image','registration_document','generated_file','backup')),
  original_filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK(size_bytes >= 0),
  checksum_sha256 TEXT,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK(visibility IN ('private','public')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','deleted','quarantined')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_eventhub_storage_owner ON eventhub_web_storage_objects(owner_account_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_eventhub_storage_event ON eventhub_web_storage_objects(event_id,purpose,status);
CREATE INDEX IF NOT EXISTS idx_eventhub_storage_backup ON eventhub_web_storage_objects(purpose,created_at DESC);
