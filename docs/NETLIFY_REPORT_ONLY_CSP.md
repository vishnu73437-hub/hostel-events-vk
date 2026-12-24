# Report-Only CSP header through Netlify

## Why not Cloudflare

Cloudflare can add response headers only for proxied (orange-cloud) hostnames or for pages served by Cloudflare Workers/Pages. Russian ISPs throttle Cloudflare-served responses to about 16 KB per file. The site's JavaScript is much larger than 16 KB, so moving the frontend behind Cloudflare would break it for users in Russia.

GitHub Pages cannot send custom response headers. A `<meta>` tag cannot send `Content-Security-Policy-Report-Only`.

Netlify can send the header from a `_headers` file and keeps DNS on Cloudflare with the proxy off (grey cloud). Netlify-hosted sites opened from Russian test nodes in the November 2026 checks. Check access from your own Russian network after the switch.

## Files in this change

- `_headers` — sends `Content-Security-Policy-Report-Only` for every page. The policy matches the enforcing meta CSP in `index.html` and adds `frame-ancestors 'none'`, which only a header can carry.
- `netlify.toml` — sets the Netlify build command and publish folder.
- `scripts/build-static-site.sh` — builds `_site` and copies `_headers` into it.
- The GitHub Pages and browser smoke workflows also copy `_headers` into `_site`; GitHub Pages ignores the file.

## Exact steps

1. Create a Netlify account or sign in at https://app.netlify.com/.
2. Select **Add new site → Import an existing project → GitHub**.
3. Authorize Netlify for the `vishnu73437-hub/hostel-events-vk` repository.
4. Choose branch `main`. Netlify reads `netlify.toml`:
   - Build command: `bash scripts/build-static-site.sh`
   - Publish directory: `_site`
5. Select **Deploy site**. Wait for the build to finish.
6. Open **Site configuration → Domain management → Add a domain** and add `ksmuhostel5.cc.cd`.
7. In Cloudflare DNS for the zone `ksmuhostel5.cc.cd` (https://dash.cloudflare.com/):
   - Delete the four `A` records for `@` that point to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
   - Add a `CNAME` record: name `@`, target `apex-loadbalancer.netlify.com`, proxy status **DNS only** (grey cloud, proxy off).
   - Change the `www` `CNAME` record from `vishnu73437-hub.github.io` to `<your-site-name>.netlify.app` (the hostname Netlify shows), proxy status **DNS only** (grey cloud).
   - Keep the `MX` and `TXT` (SPF) records unchanged.
8. In Netlify **Domain management**, wait until `ksmuhostel5.cc.cd` is verified and the HTTPS certificate is issued. Set `ksmuhostel5.cc.cd` as the primary domain.
9. Check the header from a terminal:

   ```sh
   curl -sSI https://ksmuhostel5.cc.cd/ | grep -i '^content-security-policy-report-only:'
   ```

   Expected: one line that starts with `content-security-policy-report-only:` and contains `frame-ancestors 'none'`.

10. Open the site in Chrome or Edge with DevTools open. Check the Console for `[Report Only]` CSP messages while you sign in, register, scan a QR code and open Help. Report-only violations do not block anything.

## Access check in Russia

After the switch, open the site from a Russian mobile network and check that the page loads fully. If it fails, revert the DNS records in Cloudflare to the four GitHub Pages `A` records for `@` and the `www` `CNAME` to `vishnu73437-hub.github.io`. Keep both records DNS only; do not turn on the Cloudflare proxy.

## Rollback

1. In Cloudflare DNS, delete the `@` CNAME and restore the four GitHub Pages `A` records. Change `www` back to `vishnu73437-hub.github.io`.
2. Set all records to **DNS only**.
3. GitHub Pages still builds from `main`, so it serves the site again after DNS updates.

## Later: move the enforcing CSP to the header

When Report-Only reports are clean, copy the same policy into `_headers` as `Content-Security-Policy` (keeping `frame-ancestors 'none'`), then remove the meta CSP from `index.html` and update the contract test.
