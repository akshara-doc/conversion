# Security Overview — Developer Data Toolkit (Client Edition)

**Prepared for:** [Client name] Product Owner / Information Security
**Prepared by:** [Your name, role, team]
**Version:** 1.0 — [date]

## 1. Summary

Developer Data Toolkit is a set of 20 static web pages that help developers format, validate, compare and convert data such as JSON, XML, YAML, CSV, SQL and OpenAPI definitions. It has no server-side component. All processing runs as JavaScript in the user's own browser, and the application is technically prevented from sending data anywhere.

This client edition is a hardened version of a personal project. Compared with the public website, all advertising, analytics, blogs, SEO tools and contact forms have been removed, and every third-party library is served from the application's own folder instead of a public CDN.

## 2. Architecture

| Aspect | Detail |
|---|---|
| Type | Static HTML, CSS and JavaScript files |
| Server-side code | None |
| Database / storage | None. The only value stored in the browser is the light/dark theme preference (`localStorage`). |
| Authentication | None required (no user accounts and no data held) |
| Hosting | Any static host chosen by the client: internal web server, intranet, cloud static hosting, or a developer's local machine |
| External network calls | None. Enforced by Content-Security-Policy `connect-src 'none'`. |
| Third-party scripts at runtime | None. All libraries are bundled locally at pinned versions. |

## 3. Data handling

- Text pasted into a tool, and files opened in a tool (CSV, Excel), are read by the browser and processed in memory on the user's machine.
- Nothing is uploaded, logged, cached on a server or sent to any third party.
- Closing or refreshing the page discards the data.
- Downloads (for example "download as JSON") are generated in the browser and saved directly by the user.

## 4. Security controls

**Content-Security-Policy** (set in every page, and also as an HTTP header via `vercel.json`):

```
default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none';
object-src 'self' blob:; frame-src 'none'; worker-src 'none';
form-action 'none'; base-uri 'none'; frame-ancestors 'none'
```

What this means in practice:

- `connect-src 'none'` — the browser blocks every fetch, XHR, WebSocket and beacon, so even a bug or a compromised library could not send data out.
- `script-src 'self'` — only script files shipped with the application can run. Inline scripts and scripts from other domains are blocked, which removes the most common route for cross-site scripting.
- `form-action 'none'` — no form can submit data anywhere.
- `frame-ancestors 'none'` — the site cannot be embedded in another site (clickjacking protection).

`style-src` permits inline styles because the page design and the Swagger viewer rely on them. Inline styles cannot execute code.

**Additional HTTP headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (camera, microphone, location, payment and USB disabled), `Strict-Transport-Security`, and `X-Robots-Tag: noindex`.

**Output handling:**

- The Markdown preview is sanitised with DOMPurify, so pasted Markdown cannot run scripts.
- Error messages and other user-derived text are HTML-escaped before display.
- YAML is parsed with js-yaml 4, whose default schema does not execute custom types such as `!!js/function`.
- The Swagger viewer has "Try it out" and the online validator disabled, so it never sends requests to the APIs described in a definition.

**Hashing:** SHA-1, SHA-256 and SHA-512 use the browser's built-in Web Crypto API. MD5 uses a small local implementation. The hash tool is a developer utility for checksums, not a password-storage mechanism.

## 5. Third-party components

All are open-source and served locally from `vendor/`. SHA-256 checksums are recorded in `vendor/CHECKSUMS.sha256`.

| Component | Version | Licence | Purpose |
|---|---|---|---|
| marked | 18.0.10 | MIT | Markdown rendering |
| DOMPurify | 3.4.14 | Apache-2.0 / MPL-2.0 | HTML sanitisation |
| highlight.js | 11.12.0 | BSD-3-Clause | Code highlighting |
| js-yaml | 4.2.0 | MIT | YAML parsing |
| Font Awesome Free | 7.3.1 | Icons CC BY 4.0, fonts OFL, code MIT | Icons |
| PapaParse | 5.4.1 | MIT | CSV parsing |
| js-beautify | 1.15.1 | MIT | JavaScript formatting |
| SheetJS Community Edition | 0.20.3 | Apache-2.0 | Excel reading |
| swagger-ui-dist | 5.17.14 | Apache-2.0 | OpenAPI rendering |

## 6. Changes from the public website

- Removed Google Analytics and Google AdSense.
- Removed blogs, SEO tools (which used a third-party proxy), legal pages and the contact form (which posted to Formspree).
- Removed Google Fonts; the system font is used instead.
- Replaced all CDN-hosted libraries with local, pinned copies. Upgraded SheetJS from 0.18.5 (known prototype-pollution and ReDoS issues) to 0.20.3. Replaced crypto-js with Web Crypto.
- Moved all inline scripts into separate files and added a strict Content-Security-Policy.
- Added sanitisation and escaping described in section 4.
- Set the site to `noindex` and removed public-domain metadata.

## 7. Suggested verification steps for reviewers

1. Open any tool, open browser DevTools → Network, use the tool, and confirm that no requests are made after the page loads.
2. In DevTools → Console, run `fetch('https://example.com')`. The browser should report that the request was blocked by the Content-Security-Policy.
3. Run a static scan or software-composition analysis on the source code and the `vendor/` folder.
4. Compare the files in `vendor/` against `vendor/CHECKSUMS.sha256`, or against the official release files of each library.

## 8. Recommended deployment options

In order of preference for a client environment:

1. Hosted on the client's own internal web server or intranet, behind existing access controls.
2. Hosted on a client-owned cloud static-hosting account.
3. Run locally by each developer (`python -m http.server`), with no hosting needed.

## 9. Maintenance and ownership

- **Maintainer:** [Your name]
- **Source code:** [repository location agreed with the client]
- **Library updates:** reviewed [quarterly / on security advisory]. Updated versions are pinned in `scripts/fetch-vendor-libs.*` and recorded in this document.
- **Intellectual property and usage terms:** [to be confirmed with client / management]
