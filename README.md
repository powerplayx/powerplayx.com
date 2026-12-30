# PowerPlayX — homepage, releases, downloads & support (TH/EN)

The **powerplayx.com** site: a bilingual homepage, a public releases hub, a Windows/Android download page and a donation page, built with plain HTML, CSS and JavaScript; the linked PowerPOS app and PowerTV web player use PHP, while PowerTV for Android is native Kotlin. Thai is the default language, with a TH / EN switch. No build step, no framework, no database. `download.html` lists Windows and Android apps and resolves each download button to the current GitHub release in the browser; donations are handled by PayPal.

It brings the products, tailor-made software and on-the-ground event work under one roof:

- **PowerPOS** — point of sale for Android and Windows (web sign-in remains)
- **PowerTV** — free live TV and radio for Android TV, tablet and phone
- **PowerFTP** — FTP/FTPS client for Android (Kotlin) and Windows · Lazarus
- **PowerEyes** — LAN device discovery and inventory for Android
- **PowerRemote** — Android remote for Android TV, infrared remotes, Bluetooth HID and NFC tags
- **PowerBoot** — bootable USB creator for Android (single image, Ventoy multi-ISO and experimental direct-from-phone modes)
- **Custom builds** — customer websites, MotorExpo, auction management and store management
- **Public releases** — grouped by product and platform at `/releases.html`
- **Support** — optional PayPal donations in USD at `/donate.html`
- **Events** — conference and expo photography, conference/expo management, and a ticket system for online sales, QR tickets and check-in

Contact details on the page: **Mr.PowerPlayX**, **powerplayx@gmail.com**, **085-161-8676**.

---

## Languages (TH / EN)

- **Thai is the default** and is the source of truth in `index.html`.
- **English lives in `assets/js/i18n-en.js`**, keyed to the `data-i18n` attributes in the HTML.
- URLs: `https://powerplayx.com/` = Thai, `https://powerplayx.com/?lang=en` = English.
- The releases and donation pages use the same switch: `releases.html` / `releases.html?lang=en` and `donate.html` / `donate.html?lang=en`.
- The TH / EN switch updates the page without reloading, updates the URL, and remembers the choice in `localStorage` (`ppx-lang`). A first-time visitor always gets Thai; `?lang=th` and `?lang=en` force a language.
- The switch also updates `<html lang>`, the page title, meta description, Open Graph/Twitter content and `og:locale`.
- `hreflang` links for `th`, `en` and `x-default` are in the `<head>`.
- Thai uses a self-hosted **Noto Sans Thai** webfont; Latin text uses **Inter**. The CSS switches font sizing and line-height for Thai (`:lang(th)`), including the gradient headline emphasis.

### Editing translations

1. **Thai copy** is edited directly in `index.html`, `releases.html` and `donate.html`. Elements that are translated have a `data-i18n="key"` attribute.
2. **English copy** is the matching value in `assets/js/i18n-en.js`.
3. For a new text element:
   - add `data-i18n="your.key"` (plain text), `data-i18n-html` (text containing `<em>`, `<strong>` or a link), or `data-i18n-attr="placeholder:your.key"` (attributes);
   - add `"your.key": "English text"` to `i18n-en.js`.
4. Do not remove the `data-i18n` attributes; the Thai text is captured from the DOM when the page loads.

The English translation is applied by JavaScript. Search engines that execute JavaScript see the English version; `hreflang` points to `?lang=en`. If you later need a fully static English page for SEO, create `/en/` as a separate page.

---

## Files

```
index.html                    The homepage — Thai source + data-i18n keys
releases.html                 Public releases hub — grouped by product/platform
donate.html                   Donation page — PayPal (USD) + TH/EN copy
download.html                  Windows/Android downloads page + PowerFTP benchmark + latest-release resolver
ftp-compare.pdf               PowerFTP vs FileZilla LAN benchmark report (11 pages)
robots.txt                    Crawler rules + sitemap pointer
sitemap.xml                   Homepage, releases, download page and donate URLs
assets/
  css/site.css                All styles, Thai + Latin typography, language switch
  js/site.js                  Language switch, menu, reveal, copy, prefill, contact form
  js/i18n-en.js               English strings (keyed to data-i18n)
  fonts/inter-latin.woff2     Self-hosted Inter (Latin)
  fonts/noto-sans-thai-thai.woff2  Self-hosted Noto Sans Thai (Thai glyphs)
  img/
    logo.svg                  PowerPlayX mark
    favicon.svg               Browser favicon
    apple-touch-icon.png      iOS home screen icon
    powertv-guide.webp        PowerTV Android TV channel-guide screen
    powerftp-android.webp     PowerFTP Kotlin Android screenshot (example)
    powerftp-win.webp         PowerFTP Windows · Lazarus screenshot (example)
    powerpos-win.webp         PowerPOS Windows screenshot (example)
    powertv-icon.png          PowerTV app icon (from the existing PowerTV page)
    powereyes-android.webp    PowerEyes Android screenshot (example)
    powerremote-home.webp     PowerRemote home screen (example)
    powerremote-tv.webp       PowerRemote TV remote screen (example)
    powerboot-android.webp    PowerBoot Android boot-mode chooser (from the PowerBoot repo)
    og-powerplayx.jpg         1200×630 social share image (English artwork)
    work-motorexpo-2023.webp  Selected work — Motor Expo 2023 registration
    work-conference.webp      Selected work — conference registration & systems
    work-motorexpo-2019.webp  Selected work — Motor Expo 2019 stage & floor
    work-infrastructure.webp  Selected work — servers & infrastructure
docs/
  preview-desktop.png         Thai desktop preview (not needed on the server)
  preview-desktop-en.png      English desktop preview (not needed on the server)
  preview-mobile.png          Thai mobile preview (not needed on the server)
  preview-events.png          Thai events section preview (not needed on the server)
  preview-releases.png        Thai releases page preview (not needed on the server)
  preview-releases-en.png     English releases page preview (not needed on the server)
  preview-donate.png          Thai donation page preview (not needed on the server)
  preview-donate-en.png       English donation page preview (not needed on the server)
  preview-download.png        Thai Windows/Android download page preview (not needed on the server)
  preview-download-en.png     English Windows/Android download page preview (not needed on the server)
  preview-powerremote.png     Thai PowerRemote section preview (not needed on the server)
  preview-powerftp-benchmark.png  Thai PowerFTP benchmark section preview (not needed on the server)
```

---

## Deploy

1. Upload `index.html`, `releases.html`, `donate.html`, `download.html`, `ftp-compare.pdf`, `assets/`, `robots.txt` and `sitemap.xml` to the web root (`public_html` / `www`). `index.html` is the homepage; `download.html` is the separate Windows/Android downloads page — do not rename one over the other. Re-upload `assets/css/site.css` and `assets/js/i18n-en.js` whenever copy or layout changes.
2. Make sure the server serves `index.html` as the directory index:
   - If `DirectoryIndex` lists `index.php` first, either rename `index.html` to `index.php` (the file contains no PHP) or put `index.html` first.
   - Apache's common default `DirectoryIndex index.html index.php` already works.
3. Keep the existing `/PowerPOS/` folder: the homepage and footer still link to `/PowerPOS/login.php` for web sign-in. The PowerTV cards now offer the latest native Kotlin APK plus a **Live Web version** button to `https://powerplayx.com/play/` (a 302 to `/PowerTV/`). The legacy `/PowerPOS/download.html` and `/PowerTV/download.html` pages are still not linked in the sitemap.
4. Open `https://powerplayx.com/`, `https://powerplayx.com/releases.html`, `https://powerplayx.com/download.html`, `https://powerplayx.com/donate.html`, and the `?lang=en` versions; check the product, release, download, support and contact links. On the releases and download pages, test the PowerFTP Android Kotlin, PowerFTP Windows · Lazarus, PowerPOS Windows/Lazarus/Android, PowerTV Android TV, PowerTV Live Web, PowerEyes Android, PowerRemote and PowerBoot buttons.
5. `download.html` is a static page; its download buttons use query links that resolve the latest release in the browser via the public GitHub API (CORS enabled). No PHP, cURL or server cron is needed. Release lookups always try GitHub first; the last successful response is kept in browser `localStorage` only as a fallback. Old `download.php` links have been replaced by `download.html` links.

The site still uses root-relative links (`/PowerPOS/...`) for the PowerPOS web sign-in. If you host it in a subfolder, update those links.

---

## Releases page

`releases.html` is the public downloads hub. It was refreshed from the public GitHub API on **2026-12-30** and groups the current Android and Windows builds:

- **PowerFTP** — Android (`PowerFTP-kotlin`, v1.30), Windows · Lazarus (`PowerFTP-lazarus`, v1.31)
- **PowerPOS** — Android (`PowerPOS-mobile`, v1.0.42), Windows (`PowerPOS-win`, v1.0.35), Windows · Lazarus (`PowerPOS-lazarus`, v1.10)
- **PowerTV** — Android TV (`PowerTV-kotlin`, v2.93; native Kotlin APK for Android TV, tablets and phones) with a **Live Web version** button to `/play/`
- **PowerEyes** — Android (`PowerEyes-mobile`, v1.1)
- **PowerRemote** — Android (`PowerRemote`, v0.82)
- **PowerBoot** — Android (`PowerBoot`, v1.3.0; release APK)

Counts as of that date: **6 products · 9 platform builds · 9 GitHub releases**. **PowerASM and private repositories are not listed.**

Repository changes reflected on the hub: `PowerFTP-mobile` was replaced by `PowerFTP-kotlin`; `PowerFTP-win`, `PowerEyes-win` and `PowerEyes-lazarus` are gone, so PowerFTP Windows is the Windows · Lazarus build from `PowerFTP-lazarus` and PowerEyes is Android-only. `PowerPOS-lazarus` is a new Windows port and is listed beside `PowerPOS-win`. `PowerEyes-pc` (Linux) and `PowerGarage` (PHP/MariaDB workshop app, no release) are excluded. PowerRemote is now v0.82. PowerBoot v1.3.0 joins as the sixth product with an Android release APK; its experimental Phone USB mode needs root and is not a general-purpose formatting or legacy-PXE tool. PowerPOS web sign-in remains. PowerTV now uses the native `PowerTV-kotlin` APK and keeps a **Live Web version** button to `/play/` (which redirects to the existing `/PowerTV/` player); no separate web-platform card is listed.

Every product now has screenshot examples: PowerFTP (Android + Windows), PowerPOS (Windows), PowerTV (Android TV), PowerEyes (Android), PowerRemote (home/TV-remote) and PowerBoot (Android). They appear in each release section and at the top of every download card. The PowerPOS/Windows desktop backgrounds were cropped away; PowerRemote uses its two phone screens side by side. Screenshots keep their original aspect ratio and are only scaled. PowerFTP Windows · Lazarus lists MSI/EXE; PowerPOS Windows and Windows · Lazarus list MSI/ZIP; PowerRemote lists debug/release APKs while Download latest uses the release APK; PowerBoot lists its release APK while Download latest skips the debug APK; PowerFTP Android Download latest skips the debug APK.

Each platform card has:

- **Windows / Android / Android TV**: **Download latest** → `download.html?app=...&platform=...` (the newest installer/APK) and **Release page** → GitHub's latest release. Direct source-code links are intentionally not shown on the public product cards; only release binaries are listed. PowerTV's card also has **Live Web version** → `https://powerplayx.com/play/`.
- direct file links for the snapshot assets (sizes; SHA-256 where published)

The page itself is static; the **Download latest** buttons call `download.html`, which finds the latest release through the GitHub API. The displayed version labels and direct-file links are the **2026-12-30 snapshot**; on that date the resolver returned the same versions for the listed builds. Regenerate the snapshot after future releases if you want the labels/file lists to follow.

The homepage points to this hub:

- Header nav → **Downloads / ดาวน์โหลด**
- Product cards' download buttons → `releases.html#powerpos`, `releases.html#powertv`
- Footer → PowerFTP, PowerPOS, PowerTV, PowerEyes, PowerRemote, PowerBoot, PowerPOS sign-in, All releases, Windows & Android downloads
- The homepage JSON-LD, meta descriptions and footer include PowerFTP, PowerPOS, PowerTV, PowerEyes, PowerRemote and PowerBoot
- The old `/PowerPOS/download.html` and `/PowerTV/download.html` pages remain live but are unlinked; the footer keeps the PowerPOS sign-in.

---

## Dynamic downloads (`download.html`)

`download.html` is the **Windows/Android downloads page**. With no query parameters it shows six product cards — PowerFTP, PowerPOS, PowerTV, PowerEyes, PowerRemote and PowerBoot — covering Windows, Android and Android TV builds. Each card also has a screenshot example at the top and visible latest-version badges (checked 30 Dec 2026); each button links back to `download.html?app=...&platform=...`; the inline JavaScript resolver then finds the current GitHub release asset and redirects to it. It also powers the **Download latest** buttons on the matching cards in `releases.html`. No PHP or server-side process is involved.

| App | Platform | Endpoint | Asset |
| --- | --- | --- | --- |
| PowerFTP | Android | `/download.html?app=powerftp&platform=android` | `.apk` (Kotlin release; debug APK excluded) |
| PowerFTP | Windows · Lazarus | `/download.html?app=powerftp&platform=windows-lazarus` | `.msi` default; add `&format=exe` for EXE (PowerFTP-lazarus; `platform=windows` is an alias) |
| PowerPOS | Windows | `/download.html?app=powerpos&platform=windows` | `.msi` default; add `&format=zip` for the ZIP |
| PowerPOS | Windows · Lazarus | `/download.html?app=powerpos&platform=windows-lazarus` | `.msi` default; add `&format=zip` for the ZIP (PowerPOS-lazarus) |
| PowerPOS | Android | `/download.html?app=powerpos&platform=android` | `.apk` |
| PowerTV | Android TV | `/download.html?app=powertv&platform=androidtv` | `.apk` |
| PowerEyes | Android | `/download.html?app=powereyes&platform=android` | `.apk` |
| PowerRemote | Android | `/download.html?app=powerremote&platform=android` | `.apk` (release build; debug APK excluded) |
| PowerBoot | Android | `/download.html?app=powerboot&platform=android` | `.apk` (release APK; debug APK excluded) |

How it works:

- Reads `app`/`product`/`id`, `platform`/`os` and optional `format` from the query string.
- Fetches GitHub's `releases/latest` endpoint in the browser, chooses the asset matching the requested extension, and redirects via `window.location.replace()` to the GitHub download URL. GitHub's API supports CORS.
- Tries GitHub's latest-release endpoint on **every download click** and stores the last successful response in `localStorage` (`ppx-dl-v1-*`) only as an offline/rate-limit fallback. This prevents a newly published release from being masked by a browser cache.
- Whitelists apps, repos and formats; asset URLs must start with `https://github.com/powerplayx/<repo>/releases/download/`.
- Unknown app/platform/format shows a small bilingual error page; missing parameters show an error; with **no parameters** the Windows/Android download page is shown. The page itself makes no GitHub requests on load; lookups happen only when a download button is clicked.
- Aliases: `app=ftp|pos|tv|eyes|remote|boot`, `platform=win|android-tv|tv`; use `platform=windows-lazarus` for the Lazarus rows. In HTML, write query separators as `&amp;`.
- PowerFTP Android uses `PowerFTP-kotlin` and skips names containing `debug`; PowerRemote and PowerBoot also skip `debug`. The old `PowerFTP-mobile` repo is gone. PowerFTP Windows is the Windows · Lazarus build from `PowerFTP-lazarus` v1.31; `platform=windows` remains a compatibility alias. PowerTV now resolves to the native **`PowerTV-kotlin`** repo (both `platform=androidtv` and the old compatibility alias `platform=android`). Its card also has a **Live Web version** button linking to `https://powerplayx.com/play/`.
- No token, database, PHP or server cache is needed. Modern browsers need `fetch`, `Promise`, `AbortController` and `localStorage`. The unauthenticated GitHub API limit is 60 requests/hour per visitor IP; cached data is only used when GitHub cannot be reached.
- The page cards include **PowerEyes** (Android), **PowerRemote** (Android release APK) and **PowerBoot** (Android release APK; debug APK excluded); each card links into the same query resolver.
- Add another app/platform by editing `APPS` inside `download.html`, then add a card/button to the page.

**Scope:** Android, Android TV and Windows are supported for PowerFTP, PowerPOS, PowerTV and PowerRemote; PowerEyes is currently Android-only because its Windows repos are gone; PowerBoot is Android-only. PowerFTP Windows is the Windows · Lazarus build, and PowerPOS lists both PowerPOS-win and PowerPOS-lazarus. Linux builds, `PowerEyes-pc`, `PowerGarage` and a separate PowerTV web card are not listed; PowerTV's live web player is available as the **Live Web version** button on its Android TV card. PowerPOS web sign-in is retained as a management service. PowerBoot's USB-drive modes need a supported OTG drive; its experimental Phone USB mode requires root and a compatible USB gadget, and Network boot needs a UEFI HTTP Boot-capable PC.

As of **30 Dec 2026**, the resolver returned: PowerFTP Android Kotlin v1.30 / Windows · Lazarus v1.31; PowerPOS Android v1.0.42 / Windows v1.0.35 / Windows Lazarus v1.10; PowerTV Android TV v2.93 (from `PowerTV-kotlin`); PowerEyes Android v1.1; PowerRemote Android v0.82; PowerBoot Android v1.3.0.

If you would rather keep resolution server-side, the previous PHP resolver can be restored and exposed at `/download.html` with an Apache `.htaccess` rewrite; the current implementation deliberately uses only a static HTML file.

The older `/PowerPOS/download.html` and `/PowerTV/download.html` pages still serve their local legacy files. The Android/Windows buttons on the new hub use `download.html`.

### PowerFTP benchmark

The download page has a **PowerFTP vs FileZilla** benchmark section, linked from the PowerFTP card and from the PowerFTP section on `releases.html`. It is based on the 72-run report at `/ftp-compare.pdf` (18 Dec 2026, 3 workloads × 2 directions × 3 passes × 4 desktop clients, vsFTPd 3.0.5 over Wi‑Fi, plain FTP only).

The page compares **PowerFTP Win 0.9.3** with **FileZilla 3.72.1**:

| Workload | PowerFTP Win | FileZilla | Result |
| --- | --- | --- | --- |
| Large file upload | 18.77 MiB/s | 16.17 MiB/s | PowerFTP 1.16× |
| Large file download | 14.91 MiB/s | 13.94 MiB/s | PowerFTP 1.07× |
| 1,000 tiny files upload | 121.20 files/s | 56.48 files/s | PowerFTP 2.15× |
| 1,000 tiny files download | 118.31 files/s | 36.57 files/s | PowerFTP 3.24× |
| Nested folder upload | 13.66 MiB/s | 11.60 MiB/s | PowerFTP 1.18× |
| Nested folder download | 9.78 MiB/s | 11.51 MiB/s | FileZilla 1.18× |

PowerFTP Win posted the higher median in **5 of 6** workloads; FileZilla led nested-folder downloads. The report includes the older PowerFTP Win 0.9.3 build (no longer listed; current Windows downloads are PowerFTP Lazarus) and PowerFTP Lazarus 0.9.3.7. The page also notes that large-file differences are small, that every download tree was verified by SHA-256, and that this is a desktop test (the Android APK was not included).

The benchmark section and the `releases.html` callout are static. If you update `ftp-compare.pdf`, update the table and summary in both pages as well. The English copy lives under `downloads.bench*` and `releases.bench*` in `assets/js/i18n-en.js`.

---

## Donation page

`donate.html` is the bilingual (Thai default / English switch) page for optional donations in USD. It is linked from the **Support PowerPlayX** footer link on the homepage, releases page and donation page, and it is in `sitemap.xml`.

The button submits a PayPal donation form:

- recipient (`business`): `powerplayx@gmail.com`
- currency (`currency_code`): `USD`
- command: `_donations`
- return / cancel: `https://powerplayx.com/donate.html`
- button label: “Donate with PayPal” / “บริจาคผ่าน PayPal”

No backend is required. PayPal processes the payment; the site never receives card details.

To change the PayPal email or currency, edit the hidden inputs in `donate.html` (search for `name="business"` and `name="currency_code"`). If you later create a hosted PayPal Donate button, replace the form with PayPal's generated code (`hosted_button_id`); the email-based form is used here because you confirmed `powerplayx@gmail.com` as the destination. The return/cancel URLs point at the live domain, so update them if the site moves.

The page says donations are optional and voluntary, are not a purchase of a product or service, and makes no tax-deductibility claim. It does **not** deliver a downloadable file after payment. If you want a donor-only file, you need a payment-verification step (server-side or webhook) plus secure file delivery; PayPal's basic button cannot do that by itself.

---

## Events & photography

The **“งานหน้างาน” / “On the ground”** section (`#events`) adds two services next to the software work:

- **Event & expo photography** — conference, expo and product-launch coverage, edited and delivered ready for the website and social channels.
- **Conference & expo management** — exhibitor coordination, floor plans and on-site operations.
- **Ticket system & check-in** — online sales, QR tickets, door check-in and sales/attendance reporting.

All three prefill the contact form topic. **MotorExpo** is presented as the bridge between the on-site expo and the online platform.

The section includes a **Selected work** gallery with four photos:

- **Motor Expo 2023** — registration & exhibitor operations
- **Conference & expo** — live registration & event systems
- **Motor Expo 2019** — stage, floor & production
- **Infrastructure** — servers & hardware behind the scenes

On desktop it is a four-column grid; below 960px a two-column grid; on phones it becomes a horizontal swipe strip with a “swipe to explore” hint. The strip is keyboard-focusable, the images are lazy-loaded, and all captions/alt text are translated.

### Photo permissions

The event photos show identifiable people and the MG / Motor Expo branding. Make sure you have permission to publish them; if not, replace the images or blur faces and logos. The Hyundai counter, Sanook clipping and office photos you sent are not used on the page — they would suit an About / story section or an extended gallery.

---

## Contact form

The form does **not** post to a server. On submit it:

1. validates the required fields,
2. composes a message to `powerplayx@gmail.com` with the visitor's name, business, email, topic and message,
3. opens the visitor's email app via `mailto:`.

The form labels, email subject and mail body follow the current language (Thai or English). The topic uses the visible option text, so a Thai visitor sends a Thai topic. The topic list includes PowerPOS, PowerTV, PowerFTP, websites, MotorExpo, auction/store management, event photography, conference/expo management and the ticket system.

This means no backend, spam database or mail configuration is required. If you prefer server-side handling:

- replace the submit handler in `assets/js/site.js` with a `fetch()` POST to your endpoint, or
- point the `<form action="...">` at a PHP handler and remove the `preventDefault()` logic.

The native form fallback is already a `mailto:` action.

---

## Editing

| What | Where |
| --- | --- |
| Colours, spacing, type | `:root` at the top of `assets/css/site.css` |
| Thai copy | `index.html`, `releases.html`, `download.html` and `donate.html` (elements with `data-i18n`) |
| English copy | `assets/js/i18n-en.js` (same keys) |
| Releases page copy | `releases.html`; English keys `releases.*` / `meta.release*` |
| Download page copy | `download.html`; English keys `downloads.*` / `meta.download*` |
| PowerFTP benchmark | `download.html` table + `releases.html` callout; source `ftp-compare.pdf`; English keys `downloads.bench*` / `releases.bench*` |
| Donation page copy | `donate.html`; English keys `donate.*` / `meta.donate*` |
| PayPal destination / currency | hidden `business` / `currency_code` fields in `donate.html` |
| Footer support link | `index.html`, `releases.html`, `download.html`, `donate.html` |
| Windows & Android downloads link | all page footers → `download.html` |
| Release versions and file links | `releases.html` (static snapshot; rebuild to refresh) |
| Homepage nav / footer / download buttons | `index.html` (search for `releases.html`) |
| Dynamic app downloads | `download.html` — `APPS` (app/platform/repo/assets) |
| Download fallback cache | `localStorage` keys `ppx-dl-v1-*` (used only if GitHub is unreachable) |
| Thai typography | `:lang(th)` rules at the end of `assets/css/site.css` |
| Language switch UI | `.lang-switch` in `index.html` + `assets/js/site.js` |
| Products and links | `index.html` and `releases.html` (search for `PowerPOS`, `PowerTV`, `PowerFTP`) |
| Services copy | search for `MotorExpo`, `Auction management`, `Store management` |
| Events & photography copy | search for `งานหน้างาน`, `Beyond the screen`, `Event & expo photography` |
| Contact details | search for `powerplayx@gmail.com`, `085-161-8676`, `Mr.PowerPlayX` |
| SEO title, description, canonical, Open Graph | `<head>` of `index.html` + `meta.*` keys in `i18n-en.js` |
| Structured data | JSON-LD blocks in `<head>` of `index.html`, `releases.html`, `download.html` and `donate.html` |
| Social image | `assets/img/og-powerplayx.jpg` (1200×630, English artwork) |

**Note on service descriptions:** MotorExpo, auction management, store management, event photography, conference/expo management and the ticket system are described from the brief. The ticketing features are a standard set (online sales, QR tickets, check-in, reporting) — tell me if your system has seat selection, multiple ticket types, agent sales or other features and I will adjust the copy.

**Note on product claims:** The public GitHub releases and `download.html` are the primary downloads. The release page's static list is the **30 Dec 2026** snapshot: PowerFTP Android Kotlin v1.30 / Windows · Lazarus v1.31; PowerPOS Android v1.0.42 / Windows v1.0.35 / Windows Lazarus v1.10; PowerTV Android TV v2.93 (native `PowerTV-kotlin`); PowerEyes Android v1.1; PowerRemote v0.82; PowerBoot v1.3.0 (release APK). PowerASM, PowerEyes-pc (Linux), PowerGarage and other Linux builds are not listed. The `/PowerTV/` web player remains live and is linked as the **Live Web version** button to `/play/`; `/PowerTV/download.html` and `/PowerPOS/download.html` remain unlinked. PowerPOS web sign-in stays linked.

---

## Local preview

Any static server works for the homepage, releases hub, donation page and browser-based `download.html`:

```bash
cd /path/to/powerplayx.com
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/` for Thai or `http://127.0.0.1:8765/?lang=en` for English. Opening `download.html` shows the Windows/Android download page without any API request; its download buttons need network access to `api.github.com` and resolve the latest release in the browser without PHP. The `/PowerPOS/login.php` link will 404 locally unless the PowerPOS folder is mirrored. PowerTV cards link to the live web version at `https://powerplayx.com/play/`.

---

## Tested

- Firefox 162 (desktop, tablet, mobile widths)
- Thai default on a fresh visit; `?lang=en` and `?lang=th` direct links
- TH → EN and EN → TH switch, `aria-pressed`, URL and `localStorage` persistence
- Mobile menu open/close, Escape, body scroll lock, language switch inside the menu
- No Thai text left after switching to English (except the ฿ currency symbol in the POS mock)
- Selected work gallery in TH/EN, desktop grid and mobile swipe strip
- Ticketing block, form option and footer link in both languages
- Releases page: EN desktop at 1440 and TH mobile at 390; PowerTV and PowerBoot sections verified; all **26** GitHub URLs returned 200 on 2026-12-29
- Releases page: **6 products / 9 platform builds / 9 releases**; PowerASM, PowerEyes-pc, PowerGarage and private repos excluded
- All six products have screenshot examples on release sections and download cards; PowerFTP benchmark callout still present
- Releases page Android/Windows/Android TV **Download latest** buttons wired to `download.html`; PowerTV also has **Live Web version** → `https://powerplayx.com/play/`; PowerBoot's button resolves the release APK; no separate Linux/Web card
- `download.html` resolver verified against live GitHub latest-release responses for every current variant: PowerFTP Kotlin Android, PowerFTP Windows · Lazarus, PowerPOS Win/Lazarus/Android, PowerTV Android TV, PowerEyes Android, PowerRemote and PowerBoot
- `download.html` verified on 2026-12-29: PowerFTP Android Kotlin v1.30 (debug skipped) / Windows · Lazarus v1.31; PowerPOS Android v1.0.42 / Windows v1.0.35 / Windows Lazarus v1.10; PowerTV Android TV v2.90 from `PowerTV-kotlin`; PowerEyes Android v1.1; PowerRemote v0.82 release APK (debug skipped); PowerBoot Android v1.3.0 release APK (debug skipped)
- `download.html`: 29 live resolver cases pass, covering `format=zip` / `format=exe`, Lazarus endpoints, aliases (`app=PowerPOS&os=win`, `android-tv`, `eyes`, `remote`, `boot`), release-APK selection and error states; page mode (no fetch/no redirect), fresh-fetch preference and offline `localStorage` fallback pass from the prior test suite
- Download page: PowerTV and PowerBoot cards rendered in EN desktop at 1440 and TH/EN mobile at 390 with no horizontal overflow; PowerTV shows v2.93, Android TV download plus **Live Web version** to `https://powerplayx.com/play/`; PowerFTP has two rows (Windows · Lazarus, Android), PowerPOS three (Windows, Windows · Lazarus, Android), PowerEyes, PowerRemote and PowerBoot Android only; 12 download links map to the resolver
- Homepage PowerTV card links to `releases.html#powertv` and has a **Live Web version** button to `https://powerplayx.com/play/`; PowerPOS sign-in remains
- PowerTV **Live Web version** buttons verified on homepage, download page and releases page; PowerPOS sign-in stays in all four page footers
- PowerFTP benchmark section still renders; 5/6 badge, six comparison rows and multipliers match `ftp-compare.pdf`; PDF link and releases callout verified
- GitHub API CORS header (`access-control-allow-origin: *`) confirmed for browser fetch
- Donation page: TH/EN at 1440 and 390; PayPal form uses powerplayx@gmail.com and USD
- Footer “Support PowerPlayX” link verified on the homepage, releases page, download page and donation page
- Footer “Windows & Android downloads” link verified on all four pages
- Homepage 6-link nav verified at 1101px; menu switch at 1100px and below
- Service and event card → contact form topic prefill in both languages
- Copy-email button, form validation, localised form status
- Responsive checks at 500, 768, 1000 and 1440 px via browser; visual checks at 320 and 390 px
- No horizontal overflow at the checked widths
- All local assets return 200; no 404s in the server log
- One `<h1>`, logical heading order, all images have `alt`, all form fields have labels
- `prefers-reduced-motion` supported (marquee wraps instead of animating; reveals stop)

The design uses modern CSS (`clamp()`, `aspect-ratio`, `:focus-visible`, `backdrop-filter`, `mask-image`). It works in current Chrome, Edge, Firefox and Safari. No IE support.

---

## Optional next steps

- Create a static `/en/` page if you want fully server-rendered English content for SEO (the current English version is JavaScript-applied, with `hreflang`).
- Add a Thai version of `og-powerplayx.jpg` for Thai social sharing; the current artwork is English.
- Add a real backend for the contact form (the current flow depends on the visitor having a mail app).
- Add Google Search Console / analytics only if you want them — none are included.
- Use a PayPal-hosted Donate button (hosted_button_id) or add preset/recurring amounts if you want more control than the email-based donation form.
- Add a Support link to the header or a homepage section if you want donations more prominent than the footer link.
- Add PowerEyes/PowerRemote/PowerBoot (and PowerFTP) as homepage feature cards if you want them beside PowerPOS/PowerTV; they are currently in the releases hub, footer, schema and meta descriptions.
- Refresh the release-page snapshot (or fetch it from GitHub) if you want the displayed version labels/direct files to follow future releases; the Download latest buttons and `download.html` already track latest.
- The legacy `/PowerPOS/download.html` and `/PowerTV/download.html` pages remain on the server but are unlinked and no longer in the sitemap; redirect or retire them when ready. The `/PowerTV/` web player remains live as the PowerTV **Live Web version** through `/play/`.
- Update product screenshots when newer app screens are available (PowerPOS currently shows the Windows screen; no Android screenshot was available in its repo).
- PowerFTP Windows · Lazarus v1.31 and PowerPOS Windows · Lazarus v1.10 are listed as Windows variants; the generic PowerFTP `platform=windows` link remains as an alias.
- PowerPOS web sign-in is intentionally retained; remove `/PowerPOS/login.php` links if you later want Android/Windows-only access.
- Replace the four Selected work photos with higher-resolution originals, or add more event photos (the layout takes four at a time).
- Add an About / story section for the Sanook-era web work, the Hyundai counter and the office photo if you want to show the full history.
- If you want the ticket system as a standalone product or brand landing page, give it a name and I can promote it to a product card.
