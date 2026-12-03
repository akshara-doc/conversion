# Developer Data Toolkit — Client Edition

A browser-only toolkit for formatting, validating, comparing and converting JSON, XML, YAML, CSV, SQL, HTML, CSS, JavaScript, Markdown and OpenAPI documents, plus Base64/URL encoding, hashing and regex testing.

This edition is built for use inside a client environment. It contains **no analytics, no advertising, no tracking, no third-party CDN calls and no backend**. All processing happens in the user's browser, and a Content-Security-Policy blocks the page from making any network connection at all.

## One-time setup (required)

Four libraries could not be bundled in this ZIP and must be downloaded once, at pinned versions, by running one script from the project root on a machine with internet access:

```bash
bash scripts/fetch-vendor-libs.sh                                     # macOS / Linux / Git Bash
powershell -ExecutionPolicy Bypass -File scripts\fetch-vendor-libs.ps1  # Windows
```

| Library | Version | Used by |
|---|---|---|
| PapaParse | 5.4.1 | CSV → JSON |
| js-beautify | 1.15.1 | JavaScript formatter |
| SheetJS (xlsx) | 0.20.3 (from cdn.sheetjs.com, patched release) | Excel → JSON |
| swagger-ui-dist | 5.17.14 | Swagger editor |

The script writes `vendor/CHECKSUMS.sha256`. Commit the downloaded files and the checksum file. After that, the site is fully self-contained. Until the script is run, those four tools will not work; the other 16 work immediately.

## Running it

It is a static site — there is nothing to build.

- **Internal web server / intranet / Vercel / Azure Static Web Apps / S3 / IIS / nginx:** upload the folder as-is.
- **Locally:** run `python -m http.server 8080` in the folder and open `http://localhost:8080`. (Opening the HTML files directly from disk mostly works, but the hash tool needs `http://localhost` or `https://` because browsers only enable Web Crypto on secure origins.)

On Vercel, `vercel.json` adds the security headers automatically. On other servers, copy the headers from `vercel.json` into the server config (the same Content-Security-Policy is also set in every page as a `<meta>` tag, so protection does not depend on the server).

## Project layout

```
index.html            Home page / tool directory
DeveloperTools/       JSON, XML, HTML, CSS, JavaScript, Swagger, CSV→JSON, Excel→JSON
DataTools/            CSV, SQL, YAML formatters, JSON→XML
TextTools/            JSON compare, text compare, Markdown editor, minifier
UtilityTools/         Base64, URL encode, hash generator, regex tester
assets/js/            Page scripts (moved out of the HTML so the CSP can forbid inline script)
vendor/               Pinned third-party libraries, with their licences
scripts/              Library download scripts
vercel.json           HTTP security headers
SECURITY.md           Security overview for reviewers
```

## Editing a page

Page logic lives in `assets/js/<folder>-<page>-<n>.js` (for example `developertools-json-2.js`). Do not add inline `<script>` blocks or `onclick=` attributes — the Content-Security-Policy will block them. Add a new `.js` file under `assets/js/` instead. When inserting any user-provided text into `innerHTML`, wrap it in `safeText(...)` (defined in `assets/js/common.js`).
