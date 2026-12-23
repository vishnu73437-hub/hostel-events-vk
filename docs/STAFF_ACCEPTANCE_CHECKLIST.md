# EventHub staff acceptance checklist

Use this checklist with real accounts and real phones before a launch or a large event.

## Test accounts
- One Participant account
- One Volunteer account with an active event assignment and all four permissions
- One Admin account
- One Super Admin account with Primary Owner TOTP

## Participant flow
1. Register for an open event.
2. Confirm the registration appears in My registrations. Confirm no Tickets tab and no ticket transfer controls are shown.
3. After approval, open My passes and check the QR image and H5 pass code.
4. Download the QR pass and test scanning it at Entry.
5. Check the upcoming event reminder appears on the dashboard.

## Volunteer and scanner flow
1. Open the scanner and start the camera on iPhone Safari and Android Chrome.
2. Test Entry, Proof, and Exit for one approved pass.
3. Test manual H5 pass code entry.
4. Turn on Door mode and confirm the screen stays awake and results are large.
5. Turn off the network, scan a pass, then reconnect. Confirm the scan syncs and appears in Attendance.
6. Test an invalid pass and confirm the rejected scan appears under "Needs attention" with Retry and Remove.
7. Test a scan while offline with an old pass code. Confirm it lands in "Needs attention" after sync.

## Admin and Super Admin flow
1. Open Admin Attendance. Confirm the live counts update after new scans.
2. Filter by event, checkpoint, and participant name. Print the backup attendee list.
3. Use Help desk lookup with a name, email, and H5 pass code.
4. Reissue a pass with a reason. Confirm the participant gets an in-app and email notice, and the old pass and QR fail.
5. Reset one checkpoint with a reason. Confirm the attendance row and related offline scan records are gone.
6. Reset all checkpoints for one participant with a reason.
7. Revoke an approved pass with a reason and confirm the participant notice.
8. Check Admin Audit for the reasons and counts.
9. Test audit search, action filter, and CSV export.

## PWA flow
1. Install the app to the home screen on iOS and Android.
2. Open the app offline and confirm the shell loads.
3. Deploy a small update and confirm the "New version available" prompt appears.
4. Queue an offline scan, close the app, reconnect, and confirm background sync tries to upload it.

## Safety checks
1. Open a support attachment and confirm the "Not virus-scanned" warning is visible to guests and admins.
2. Submit public forms quickly and confirm rate limiting or Turnstile blocks abuse when configured.
3. Confirm no unfinished menu item appears without a clear label.
