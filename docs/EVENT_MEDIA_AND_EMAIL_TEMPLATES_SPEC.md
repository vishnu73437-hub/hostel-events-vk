# EventHub event photos and email templates — production specification

**Decision owner:** EventHub project implementation  
**Decision date:** 20 December 2026  
**Status:** Architecture and product decisions approved for implementation; not yet implemented or production-accepted.

This specification is authoritative for event photo management and email templates. Preserve the existing GitHub Pages + Cloudflare Workers + D1 architecture, private Backblaze B2 object storage and Maileroo email provider. Cloudflare R2 remains disabled. Do not introduce another paid provider.

## 1. Event photos and galleries

### Product behavior
- Every event may have one cover image and an optional ordered photo gallery.
- Cover images appear on public event cards, featured event areas and event detail pages; gallery images appear in the event detail gallery.
- Gallery supports multiple images, captions, localized alt text, ordering and choosing/replacing the cover.
- Show a neutral placeholder when no cover exists; never substitute unrelated or sample photos.
- Public visitors may view photos only for published, active, non-archived events. Draft, private, archived or unpublished event media must not leak publicly.
- Event-scoped Admins may manage photos only for events assigned to them. Primary Owner/Super Admin may manage all events. Volunteers and Guests cannot upload, reorder or delete event media.
- The media workflow must be usable on mobile, keyboard accessible, and provide progress, retry, clear validation and truthful completion states.

### Storage and security
- Keep the existing private Backblaze B2 bucket as the object store; do not make the bucket public and do not expose B2 credentials or presigned URLs to browsers.
- Continue using the Cloudflare Worker as the authorization and media-delivery boundary. D1 stores metadata and associations, never image bytes.
- Add a dedicated event-media association record for object ID, event ID, sort order, cover designation, localized alt text/caption, creator and timestamps. Enforce one cover per event and prevent one image object from being attached to multiple unrelated events.
- Public image delivery must verify that the object is active, linked to the requested event, and that the event is currently public/published. Stream through a controlled Worker route; do not weaken private storage access rules.
- Validate file signatures against declared MIME types, not only browser-supplied Content-Type. Accept JPEG, PNG and WebP only; reject SVG, HTML, executables, archives and unsupported formats.
- Limit each source image to 10 MiB and 20 images per event. Client-side optimization should resize large photos to a maximum 2560 px longest edge and encode WebP where supported; preserve a safe fallback for JPEG/PNG. The Worker independently enforces limits and content signatures.
- Record SHA-256, byte size, MIME, object status and audit history. Failed or mismatched uploads are quarantined/cleaned up safely. Expired pending uploads are not displayed.
- Serve published images with appropriate content type, X-Content-Type-Options nosniff, controlled cache headers and no directory listing. Do not expose private account/event documents through the public media route.
- Removing a photo first removes its event association and audit record; delete the B2 object only when no valid references remain and retention rules permit it. Never cascade-delete event registrations or other records.

### Acceptance
- Owner/Admin upload, preview, set cover, reorder, edit localized alt/caption, remove and retry journeys work.
- Guests can view only images attached to public published events; anonymous requests cannot enumerate private object keys.
- Cross-event and cross-role access tests reject unauthorized actions.
- Test invalid MIME/signature, oversize files, interrupted uploads, duplicate requests, stale pending objects, missing B2 objects, cache behavior and mobile layouts.
- A real authenticated production-like B2 upload/download/delete test and browser event-gallery journey must pass before calling the feature production-ready.

## 2. Email template system

### Provider and template strategy
- Keep Maileroo as the sole outbound email provider through the existing eventhub-vk auth Worker. Do not send email directly from GitHub Pages or expose provider credentials.
- Build a central template catalogue with bilingual English and Russian variants. Use responsive, accessible, table-based email layout with plain-text alternative and consistent KSMU Hostel 5 / EventHub branding.
- Use safe structured fields (subject, heading, body text and approved CTA label/route) rendered inside a code-controlled HTML shell. Do not permit arbitrary HTML, JavaScript, external stylesheets or user-controlled CSS.
- Use a strict allowlist of escaped placeholders, including recipient name, event title/date/time/venue, registration status and approved application links. Unknown placeholders must block publishing; URLs must be generated from trusted application routes, not arbitrary template input.
- Require both EN and RU content before publishing a template. Choose the recipient's saved language; fall back only according to a documented account-language rule, never by mixing languages in one message.
- Keep security-critical verification-code and password-reset templates code-controlled and non-editable in the Admin UI. They must never expose codes in logs, previews, analytics or audit details.

### Template catalogue
Provide maintained templates for:
1. Email verification and password reset (locked system templates).
2. Registration received.
3. Registration approved, rejected and other status updates.
4. Registration cancellation.
5. Event reminders.
6. Volunteer invitation and assignment updates.
7. Event feedback invitation and reminder.
8. Support request received, reply and status updates.
9. Targeted event/community announcements.
10. Security and account notifications where email is an approved verified channel.

### Permissions and workflow
- Primary Owner/Super Admin manages global templates, branding defaults, sender identity configuration status and publication/rollback.
- Event-scoped Admins may create event-specific overrides only for permitted event communication templates and only for assigned events. They cannot change global, authentication, security or support-system templates.
- Template editing follows Draft → Preview (EN and RU) → Test to the owner's verified address → Publish. Publishing is versioned, audited and reversible to a prior version.
- Preview uses synthetic sample values only. Test sends are limited to the authenticated owner's verified address; no arbitrary recipient field or bulk test-send control.
- Campaign sending shows audience, recipient count, language coverage, exclusions and estimated message volume before a separate confirmation. Use idempotent outbox jobs, bounded batches, rate limits, retries and suppression/deduplication.
- Essential transactional/security messages are not disabled by marketing preferences. Optional announcements respect notification preferences and applicable unsubscribe requirements.
- Never send to unverified, suppressed, bounced or complained addresses where provider feedback is available. Provide clear preference and suppression handling.

### Delivery truth and observability
- Distinguish queued, sending, provider-accepted, delivered, bounced, complained, skipped and failed states where supported by verified provider events.
- Existing sent state must not be described as proof that an email reached the recipient's inbox; provider acceptance and inbox delivery are different facts.
- Verify Maileroo webhook support and authentication before relying on delivery/bounce/complaint events. If no verified event is available, show provider-accepted or unknown rather than delivered.
- Store provider message IDs, timestamps, attempt counts and bounded error details; never log API keys, verification codes, full recipient payloads or unnecessary personal data.
- Include test coverage for HTML escaping, placeholder allowlist, EN/RU rendering, mobile email clients, retries, duplicate prevention, suppression, provider failure and webhook authenticity.

## 3. Current implementation evidence and gaps

The repository currently contains:
- Private Backblaze B2 object storage integration and D1 eventhub_web_storage_objects metadata.
- Authenticated storage upload/download/delete routes, including event_image purpose, event role checks, MIME/size allowlists and downloaded-byte SHA-256 verification.
- Existing frontend media navigation labels and notification/announcement UI, but the live event photo-management and gallery workflow is not complete.
- Maileroo delivery through the eventhub-vk auth Worker, code-defined transactional HTML/plain-text templates, bilingual targeted announcement templates, and durable notification/outbox tracking.
- Existing email template rendering is code-controlled; a secure owner-managed template catalogue/editor, versioning, preview/test/publish workflow and complete delivery event reconciliation are not yet established.

Do not mark event photos or editable email templates as complete until the full user journey and end-to-end acceptance criteria above pass. Preserve existing notification, support and announcement flows while extending them.
