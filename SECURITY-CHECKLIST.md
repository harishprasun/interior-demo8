# Security checklist and test results

Tested on 20 December 2026 with automated headless Chrome tests against a local copy served from a subfolder (`/aakar/`), as on GitHub Pages.

## Architecture: what can and cannot be attacked

| Risk from the brief | Situation on this site |
|---|---|
| **Database attack / SQL injection** | There is no database and no server-side code. GitHub Pages serves only static files, so there is nothing to inject into. |
| **Changing content from the Chrome developer console** | Changes made in DevTools exist only in that person's own browser tab. Other visitors are unaffected, and so is a reload. **Tested:** a second visitor saw the original content. |
| **Publishing fake changes** | Writes need either a GitHub token (`github` mode) or the customer's password checked **on the server** by the Cloudflare Worker (`worker` mode). The admin sign-in screen is only a front door; the real protection is at publish time. |
| **Customer A editing customer B** | `worker` mode only allows `data/overrides/<own-slug>.json` and `media/<own-slug>/…`. In `github` mode, give each customer their own repository. |

## Checklist

### Input and output (XSS / CSS injection)
- [x] All customer data (Excel, editor) is written with `textContent`. The site has no `innerHTML`, `eval` or `document.write` with data.
- [x] Colours must match `#hex` before they become CSS variables, which blocks CSS injection.
- [x] Fonts must come from a fixed allow-list.
- [x] Link checks:
  - Phone and WhatsApp numbers are reduced to digits.
  - Email addresses are pattern-checked.
  - Social links must be `https://` on the right domain (facebook.com, instagram.com, youtube.com, pinterest.*).
  - Map links must point to Google.
- [x] Media URLs must be local `assets/` or `media/` paths (no `..`), `images.unsplash.com` or `raw.githubusercontent.com`. `blob:` is allowed only inside the editor.
- [x] YouTube IDs must match `^[A-Za-z0-9_-]{11}$`.
- [x] Prototype-pollution keys (`__proto__`, `constructor`, `prototype`) are ignored when merging settings.
- [x] **Tested:** a malicious customer file was loaded. It contained `<img onerror>` and `<script>` in names, `javascript:` links, a CSS-breaking colour, an `@import` font, `../../etc/passwd` and an `https://evil.com` image and video. Results:
  - 0 scripts ran.
  - 0 dialogs opened.
  - 0 requests went to evil.com.
  - Unsafe social links were hidden.
  - The theme fell back to safe defaults.
  - Prototype pollution failed.

### URL manipulation and poisoning
- [x] The customer ID `?c=` must match `^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$`. Anything else falls back to the default demo.
- [x] **Tested:** `../../admin`, an encoded `aakar-demo%2F..%2F..`, `<script>` and a one-letter ID all fell back to the default demo. Upper case was normalised.
- [x] An unknown customer ID shows the default demo, never an error page that echoes the input.
- [x] Internal links are rebuilt with `URL()` and keep only `c` (and `edit` inside the editor).

### Content Security Policy (every page)
- [x] `script-src 'self'`: no inline or third-party JavaScript can run.
- [x] `object-src 'none'`, `base-uri 'self'`, and `form-action` limited to self and WhatsApp.
- [x] Frames are allowed only from youtube-nocookie.com and Google Maps. Connections are allowed only to GitHub, Workers and the two optional form services.
- [x] `noai` / `noimageai` robots meta, and `referrer: strict-origin-when-cross-origin`.

### Clickjacking and copying
- [x] Frame-busting: the site hides itself when framed by any page except its own `/admin/`. **Tested:** framed from another origin, the site stayed hidden.
- [x] Domain lock:
  - **Tested on a non-allowed host:** blank page, 0 images, "not authorised" message.
  - **Tested as a file:// "Save page as" copy:** locked.
- [x] Right-click, Ctrl+S, Ctrl+U, F12, Ctrl+Shift+I/J/C and image dragging are blocked. **Tested:** all four simulated events were prevented.
- [x] Every photo has a transparent shield, `pointer-events:none`, `-webkit-touch-callout:none` and `draggable=false`.
- [x] The lightbox image cannot be dragged or long-pressed.
- [x] `robots.txt` blocks about 25 AI crawlers and site-copy tools. `/admin/`, `/owner/`, `/tools/`, `/backend/` and `/data/tenants/` are disallowed.
- [ ] **Limitation, cannot be fixed by any website:** screenshots, screen recording and the browser's network tab.

### Admin editor
- [x] Passwords are stored as PBKDF2-SHA256 with a random 16-byte salt and 100,000 iterations. Plain passwords never leave the owner's Excel file.
- [x] After 5 failed sign-ins there is a lockout that grows from 60 seconds. **Tested:** locked after 5 wrong attempts.
- [x] The session lasts 8 hours in `sessionStorage` and is cleared on sign-out.
- [x] The editor iframe talks to the admin only when both share the same origin.
- [x] The publishing key is kept in `sessionStorage`. It goes to `localStorage` only if "Remember on this device" is ticked, and the More tab has a "Forget" button.
- [x] Pasted text is converted to plain text. There is no rich HTML in the editor.
- [x] Quotas are checked in the browser and again on the server in `worker` mode.
- [ ] **Known limitation:** tenant files (including the password hash) are public on GitHub Pages. Use strong passwords (12+ characters). For many paying customers, use `worker` mode.

### Owner data
- [x] `owner-private/` and `*.xlsx` are in `.gitignore`. Never upload the Excel file.
- [x] The owner tool parses Excel in the browser and uploads nothing except the tenant files you choose to publish.

### Quality checks run before delivery
- [x] 72 HTML pages. 0 broken internal links, scripts, styles or images.
- [x] 559 `<img>` tags. 0 use `loading="lazy"`. All have alt text, width and height.
- [x] 0 references to prohibited image domains (Pexels, Pixabay, Freepik, stock sites).
- [x] Exactly one `<h1>` per page, no skipped heading levels and no duplicate IDs.
- [x] Unique titles and meta descriptions. All JSON-LD parses (LocalBusiness + ProfessionalService, BreadcrumbList, Service, FAQPage only where FAQs are visible, Article).
- [x] 16 pages × 14 widths (320, 360, 375, 390, 393, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1920). Results:
  - 0 horizontal overflow.
  - 0 cropped brand names.
  - No touch target under 40 px.
  - No header overlap for any of the 3 demo customers.
- [x] Mobile drawer:
  - It opens, focus moves to Close, and the page behind cannot scroll.
  - Accordions expand.
  - Escape closes it, and the scroll position is restored.
- [x] Desktop mega menu:
  - Enter opens it, inside the screen.
  - Arrow keys move through the links.
  - Escape closes it, and so does a click outside.
- [x] 0 JavaScript errors in the console across all tested pages.

### Before going live (owner tasks)
- [ ] Set `protection.allowedHosts` to your exact host (not `*.github.io`).
- [ ] Replace the demo passwords. Use 12+ characters.
- [ ] Replace the placeholder phone, email and address in the Excel sheet.
- [ ] Set `siteUrl` and the URLs in `sitemap.xml` and `robots.txt`.
- [ ] Use fine-grained GitHub tokens with an expiry date, scoped to one repository with **Contents: read & write** only.
- [ ] Turn on GitHub branch protection or review history so any bad publish can be reverted. Every publish is a git commit, so a full rollback is always possible.
