PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eventhub_web_pass_templates (
  id TEXT PRIMARY KEY,
  scope_key TEXT NOT NULL UNIQUE,
  scope_event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  layout TEXT NOT NULL DEFAULT 'cover' CHECK(layout IN ('cover','classic','minimal')),
  accent_color TEXT NOT NULL DEFAULT '#6de3ec',
  background_object_id TEXT REFERENCES eventhub_web_storage_objects(id) ON DELETE SET NULL,
  logo_object_id TEXT REFERENCES eventhub_web_storage_objects(id) ON DELETE SET NULL,
  show_name INTEGER NOT NULL DEFAULT 1 CHECK(show_name IN (0,1)),
  show_pass_code INTEGER NOT NULL DEFAULT 1 CHECK(show_pass_code IN (0,1)),
  show_venue INTEGER NOT NULL DEFAULT 1 CHECK(show_venue IN (0,1)),
  show_instructions INTEGER NOT NULL DEFAULT 1 CHECK(show_instructions IN (0,1)),
  show_footer INTEGER NOT NULL DEFAULT 1 CHECK(show_footer IN (0,1)),
  instructions_en TEXT NOT NULL DEFAULT '',
  instructions_ru TEXT NOT NULL DEFAULT '',
  footer_en TEXT NOT NULL DEFAULT '',
  footer_ru TEXT NOT NULL DEFAULT '',
  updated_by TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_eventhub_web_pass_templates_event ON eventhub_web_pass_templates(scope_event_id);
