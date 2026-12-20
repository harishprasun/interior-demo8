# Aakar Interiors: multi-customer interior design website

This is a static website (HTML5, CSS3 and vanilla JavaScript) for GitHub Pages. It has 72 pages, and every customer gets their own demo link with their own business details, colours, fonts, menu and sections. Customers edit and publish their site from a visual editor at `/admin/`.

"Aakar Interiors" is a dummy business name. All phone numbers, emails and addresses are placeholders.

---

## 1. Publish on GitHub Pages (about 10 minutes)

1. Create a GitHub repository, for example `aakar-sites`.
2. Upload everything in this folder **except `owner-private/`**. The `.gitignore` file already excludes that folder.
3. In the repository, open **Settings → Pages → Source: Deploy from a branch → `main` / root**.
4. Your site is now live at `https://<your-username>.github.io/aakar-sites/`.
5. Open `assets/js/site-config.js` and change:
   - `siteUrl` to your real address (used for canonical and Open Graph links)
   - `protection.allowedHosts` to `["<your-username>.github.io"]` (this is the anti-copy lock)
   - `publish.repo` to `<your-username>/aakar-sites`
6. In `sitemap.xml` and `robots.txt`, replace `YOUR-GITHUB-USERNAME/YOUR-REPO` with your own values.

The site works inside a repository subfolder because every link is relative.

## 2. Add customers with Excel (multi-tenancy)

Each row of `owner-private/tenants.xlsx` (sheet **Tenants**) is one customer. The other sheets explain every column and list the menu keys, section keys and fonts you can use.

| Column | Meaning |
|---|---|
| `slug` | The customer's ID. Their demo link is `https://…/aakar-sites/?c=<slug>` |
| business columns | Name, tagline, phone, WhatsApp, email, address, city, hours, areas, map text, social links |
| `theme_preset`, `accent_color`, `font_display`, `font_body` | Starting look. The customer can change it later. |
| `visible_menu` | Which menu items this demo shows. Leave it empty to show all 70+ pages. Example for a 7-item demo: `home, about, home-interior/modular-kitchen-design, home-interior/wardrobes-and-loft, projects, gallery, contact` |
| `hidden_sections` | Sections to hide, for example `home.pricing, global.topbar` |
| `images_quota`, `videos_quota`, `storage_mb` | Plan limits. Defaults are 200 photos, 30 videos and 1024 MB. |
| `admin_password` | The customer's editor password, at least 8 characters. It is stored only as a salted PBKDF2 hash. |
| `publish_*`, `worker_url` | How this customer publishes (see section 4) |

**To convert the Excel file**, use either of these:
- **In the browser:** open `https://…/aakar-sites/owner/`, drop in the Excel file, then download the files or publish them to GitHub with your token.
- **With Python:** run `pip install openpyxl`, then `python tools/excel_to_json.py owner-private/tenants.xlsx`.

Both create `data/tenants/<slug>.json`. Commit those files. The customer's link works about a minute later.

The link `?c=<slug>` is remembered for the browser session, so it carries across every page. Someone who opens the site without `?c=` sees the default business from `site-config.js`.

Three demo customers are included:

| Demo link | Password | What it shows |
|---|---|---|
| `?c=aakar-demo` | `Demo@2026!` | All pages, brass and ink theme |
| `?c=vastu-living-chn` | `Vastu@2026!` | A 9-item menu, terracotta theme, pricing and top bar hidden |
| `?c=nila-spaces-cbe` | `Nila@2026!` | Office and commercial only, midnight theme |

**Change these passwords before you share anything.**

## 3. The customer editor (`/admin/`)

The customer signs in with their Website ID (the slug) and password. Then they can:

- **Edit any text** by clicking it on the page, like Elementor. Press Enter to save or Esc to cancel.
- **Replace any photo** by clicking it. Each photo has three crops: mobile 720×900 (4:5), tablet 1024×768 (4:3) and desktop 1600×900 (16:9).
  - If an upload has the wrong size or shape, the editor explains what is wrong and offers **"Crop & resize for me"**, with sliders to choose the crop. It also names free tools (Canva, Photopea, Squoosh) for resizing by hand.
  - **"Use one photo for all sizes"** crops all three versions automatically.
- **Show or hide any section** with the eye button.
- **Undo and redo up to 3 steps for each section.** Business details, theme and media each have their own history too.
- **Change business details:** phone, WhatsApp, email, address, hours, areas, map, social pages. Links are validated.
- **Change the theme:** 5 colour presets, a colour picker for each colour (with a contrast warning) and 7 heading fonts plus 7 body fonts.
- **Add media:** a hero video for each device (checked for size, shape and length, with HandBrake and ffmpeg fixes when it is wrong), a YouTube showreel and a video testimonial.
- **See quota meters:** photos, videos and storage. When a limit is reached, the editor blocks the upload and says that extra photos, videos or storage are billed.
- **Preview each device:** Mobile, Tablet and Desktop, on every page of the site.
- **Save drafts** in their own browser, and download or restore a backup.
- **Publish** to the live site.

## 4. Publishing: how saving to the live site works

GitHub Pages cannot run a server, so "Publish" commits two kinds of file to the repository:
`data/overrides/<slug>.json` holds the text, photo, section, theme and business changes, and `media/<slug>/…` holds uploaded files. The live site reads them on the next page load, usually within a minute.

There are two ways to publish:

1. **`publish_mode = github` (simplest).** You give the customer a fine-grained GitHub token for **their own repository**. They paste it once in the publish window.
   - Limit: a token can write anywhere in that repository. Only use this mode when each paying customer has their own repository.
2. **`publish_mode = worker` (recommended for many customers).** Deploy `backend/cloudflare-worker.js` on Cloudflare's free Workers plan.
   - It keeps one GitHub token secret on the server.
   - It checks the customer's password, lets each customer write **only their own files** and enforces the photo, video and storage quotas on the server.
   - Customers type only their password. Setup steps are at the top of the file.

**Storage note:** GitHub Pages sites should stay under about 1 GB. If 1 GB per customer is a real promise, give each paying customer their own repository. That is the same code with their row in the Excel sheet. You can also move media to Cloudflare R2. The shared demo repository is fine for previews.

## 5. Contact form

The enquiry form (name, phone, service, preferred visit date, location and message) opens **WhatsApp with the details filled in**. Nothing is stored on the website. Call, WhatsApp, email and map buttons work immediately.

To also receive enquiries by email, create a free form at Formspree or Web3Forms and put its URL in `form.endpoint` in `site-config.js`, or in the `form_endpoint` column of the Excel sheet.

## 6. Folder structure

```
index.html, 404.html, robots.txt, sitemap.xml, .nojekyll
about/ team/ process/ testimonials/ pricing/ faq/ blog/(3 articles)
services/  home-interior/(14)  office-interior/(13)  commercial-interior/(13)
projects/(6)  gallery/  contact/  sitemap/  image-credits/
privacy-policy/ terms-and-conditions/ cookie-policy/ disclaimer/ refund-and-return-policy/
assets/css/styles.css, responsive.css
assets/js/site-config.js   ← central business details, theme, protection, publishing
assets/js/protect.js       ← domain lock, anti-framing, right-click/shortcut deterrents
assets/js/tenant.js        ← multi-customer engine (applies Excel + editor settings)
assets/js/navigation.js, gallery.js, main.js
assets/images/photos/      ← 123 photos × 3 crops (mobile / tablet / desktop), WebP
assets/fonts/              ← Marcellus + Jost (self-hosted)
data/services.json, image-manifest.json, pages.json
data/tenants/<slug>.json   ← generated from Excel
data/overrides/<slug>.json ← written by the customer editor
media/<slug>/              ← customer uploads
admin/                     ← customer visual editor
owner/                     ← your Excel → customer files tool
owner-private/tenants.xlsx ← KEEP PRIVATE (not uploaded)
tools/excel_to_json.py, backend/cloudflare-worker.js
SECURITY-CHECKLIST.md
```

## 7. Images

All photography is freely licensed from **Unsplash** (Unsplash License). It is downloaded and stored in `assets/images/photos/` as three art-directed crops. `data/image-manifest.json` maps every image to its Unsplash source and to the services that use it, and notes where only a close match existed (pooja units, fire safety, HVAC, outdoor utility). The `/image-credits/` page lists every photo.

Images load eagerly (`loading="eager"`), as the brief asked, and have explicit width and height. The hero image uses `fetchpriority="high"` for a fast mobile LCP.

## 8. What the copy protection can and cannot do

What it does:
- The site renders **only on your allowed hosts**. Copies saved with HTTrack, "Save page as", wget or AI cloning tools open blank with a "not authorised" message.
- The site refuses to display inside other websites' frames.
- Right-click, dragging images, long-press save, and Ctrl+S / Ctrl+U / F12 / Ctrl+Shift+I are blocked.
- `robots.txt` and `noai` meta tags ask AI crawlers and copy tools to stay away.

What no website can prevent:
- Anything shown in a browser can be screenshotted or screen-recorded.
- Anything shown in a browser can be fetched from the browser's network tab by a determined person.
- `robots.txt` is a request, and badly behaved bots ignore it.

So treat these measures as strong deterrents. Do not treat them as a guarantee.

## 9. Changing the design or content in bulk

The pages are generated from Python templates. Small edits are easiest in the admin. For structural changes, edit the HTML directly. The CSS and JavaScript are shared files, so there is one place to change each style or behaviour.
