# Design System — Premium Adaptive Liquid Glass

## 1. Design intent

The visual identity is **Premium Adaptive Liquid Glass** for **KSMU Hostel 5 — Events & Community**. The design should feel atmospheric, polished and contemporary while keeping every task legible and reliable.

Use liquid glass as a coherent system across:
- Public homepage and event discovery.
- Event detail, session and ticket selection.
- Common login and registration.
- Participant dashboard.
- Event-scoped Admin and Volunteer workspaces.
- Volunteer QR scanner.
- Passes, certificates and community spaces.
- VK Mini App surfaces where platform constraints permit.

Do not create a glass-only homepage while leaving the dashboards visually unrelated.

## 2. Visual hierarchy

### Strong glass zones
- Hero and featured-event sections.
- Floating primary navigation.
- Major page-level overlays and selected feature panels.
- High-level dashboard summary surfaces.

### Balanced glass zones
- Event cards, filters and category chips.
- Forms and data panels where the background remains calm.
- Dashboard cards, notification surfaces and event-scoped Admin workspaces.

### Solid/high-contrast zones
- Form controls when glass would reduce contrast.
- QR scanner camera frame and scan result.
- Error, warning and confirmation states.
- Dense tables, financial values and critical actions.
- Certificate verification details and accessible fallbacks.

## 3. Glass materials

Use design tokens rather than one-off opacity values. Initial tokens are illustrative and must be tuned against real backgrounds and WCAG contrast testing.

| Token | Initial intent |
|---|---|
| `--glass-fill-strong` | white/neutral surface around 18–26% opacity |
| `--glass-fill-soft` | white/neutral surface around 10–16% opacity |
| `--glass-border` | 35–55% neutral edge highlight |
| `--glass-highlight` | inset top-edge reflection |
| `--glass-blur` | 18–28px, reduced on low-power/mobile contexts |
| `--glass-shadow` | layered soft shadow with restrained depth |
| `--surface-solid` | opaque readable fallback |
| `--text-primary` | contrast-tested foreground |
| `--text-muted` | contrast-tested secondary foreground |

Materials may adapt to the underlying image and theme, but text contrast must never depend on an uncontrolled photograph.

## 4. Motion and lighting

- Use subtle parallax, light movement and fluid transitions only when they help orientation.
- Keep motion short and restrained; avoid continuous animation behind forms, tables or scanner feedback.
- Respect `prefers-reduced-motion` and provide an in-product reduced-motion setting.
- Do not make animation necessary to understand state.
- Avoid heavy particle effects that reduce performance or distract from event information.

## 5. Themes and customization

- Light, dark and system modes.
- Admin-managed brand accent and logo settings.
- Event-specific themes with guardrails so contrast, typography and interaction states remain consistent.
- Accessible high-contrast mode.
- Text scaling and reduced-motion preferences.
- Persist preferences safely and apply them consistently across public and role-specific pages.

## 6. Typography and content

- Clear hierarchy for event name, date/time, venue, availability and registration CTA.
- Support Cyrillic and Latin text without clipping or awkward line breaks.
- Use bilingual content fields rather than machine-translating on every page render.
- Russian strings may be longer; layouts must expand rather than truncate critical instructions.
- Use readable font sizes and line heights on mobile.

## 7. Components to standardize

- Site header, floating navigation and language switcher.
- Hero/featured event banner.
- Event card, category chip, status badge and availability indicator.
- Search/filter bar and calendar.
- Glass panel/card and solid panel.
- Input, select, checkbox, radio, date/time picker and form error.
- Primary/secondary/destructive buttons.
- Dialog, popover, toast and confirmation.
- Participant registration status and ticket/pass card.
- QR scanner frame, manual token entry and scan-result state.
- Data table, pagination, chart and export action.
- Notification item, announcement, discussion thread and poll.
- Certificate preview and verification page.

## 8. Accessibility requirements

- WCAG 2.2 AA-oriented contrast, focus visibility, reflow and keyboard support.
- Glass transparency must not reduce text or control contrast below required thresholds.
- Provide opaque surfaces when user requests high contrast or the background makes content unreadable.
- Never communicate state by color alone.
- All controls have visible labels and programmatic names.
- Forms expose errors and success via accessible live regions.
- Scanner provides manual token entry and clear text results.
- Reduced-motion mode disables nonessential animation.
- Test EN and RU layouts at 320px width and common tablet/desktop sizes.

## 9. Responsive behavior and performance

- Mobile-first layout, thumb-sized controls and safe-area support.
- Desktop layouts may use wider grids and richer dashboards without changing information hierarchy.
- Optimize background imagery and event galleries; lazy-load below-the-fold media.
- Avoid excessive backdrop-filter layers; provide solid fallback where unsupported.
- Measure Largest Contentful Paint, interaction latency and layout shifts on representative mobile devices.
- The QR scanner must prioritize camera stability and readable scan feedback over decorative effects.

## 10. Design acceptance checklist

- [ ] Liquid Glass is consistent across public and authenticated experiences.
- [ ] Strong effects are reserved for appropriate hierarchy zones.
- [ ] Forms and scanner remain readable on light and dark backgrounds.
- [ ] No glass overlay obscures QR codes or camera preview.
- [ ] EN/RU typography and content fit without clipping.
- [ ] Reduced motion and high-contrast preferences work.
- [ ] Keyboard focus remains visible over glass.
- [ ] Low-power/unsupported browsers receive a graceful solid-surface fallback.
- [ ] Visual regression snapshots cover mobile, tablet and desktop.
