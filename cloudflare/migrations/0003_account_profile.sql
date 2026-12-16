-- Add profile fields for new EventHub registrations. Existing accounts remain valid.
ALTER TABLE accounts ADD COLUMN full_name TEXT;
ALTER TABLE accounts ADD COLUMN phone TEXT;
ALTER TABLE accounts ADD COLUMN phone_verified_at TEXT;
