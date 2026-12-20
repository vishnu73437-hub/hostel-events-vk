-- EventHub event media associations and editable, versioned email templates.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_web_event_media (
  id TEXT PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  object_id TEXT NOT NULL UNIQUE REFERENCES eventhub_web_storage_objects(id),
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK(sort_order >= 0),
  is_cover INTEGER NOT NULL DEFAULT 0 CHECK(is_cover IN (0,1)),
  alt_en TEXT NOT NULL DEFAULT '',
  alt_ru TEXT NOT NULL DEFAULT '',
  caption_en TEXT NOT NULL DEFAULT '',
  caption_ru TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_event_media_order
  ON eventhub_web_event_media(event_id,sort_order,created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_eventhub_event_media_one_cover
  ON eventhub_web_event_media(event_id) WHERE is_cover=1;

CREATE TABLE IF NOT EXISTS eventhub_web_email_templates (
  id TEXT PRIMARY KEY,
  template_key TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version > 0),
  status TEXT NOT NULL CHECK(status IN ('draft','published','retired')),
  scope_event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  subject_en TEXT NOT NULL,
  subject_ru TEXT NOT NULL,
  heading_en TEXT NOT NULL,
  heading_ru TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_ru TEXT NOT NULL,
  cta_label_en TEXT NOT NULL DEFAULT '',
  cta_label_ru TEXT NOT NULL DEFAULT '',
  cta_route TEXT NOT NULL DEFAULT 'notifications' CHECK(cta_route IN ('notifications','event','feedback','support')),
  created_by TEXT NOT NULL REFERENCES accounts(id),
  published_by TEXT REFERENCES accounts(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT,
  UNIQUE(template_key,version,scope_event_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_eventhub_email_templates_global_version
  ON eventhub_web_email_templates(template_key,version) WHERE scope_event_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_eventhub_email_templates_event_version
  ON eventhub_web_email_templates(template_key,version,scope_event_id) WHERE scope_event_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_eventhub_email_templates_lookup
  ON eventhub_web_email_templates(template_key,scope_event_id,status,version DESC);
CREATE INDEX IF NOT EXISTS idx_eventhub_email_templates_owner
  ON eventhub_web_email_templates(status,updated_at DESC);

CREATE TABLE IF NOT EXISTS eventhub_web_email_template_audit (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES eventhub_web_email_templates(id),
  actor_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_eventhub_email_template_audit
  ON eventhub_web_email_template_audit(template_id,created_at DESC);
