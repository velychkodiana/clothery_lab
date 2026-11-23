# Lab 5 — Web application security: Clothery

Target: the local Clothery app (Spring Boot API on `localhost:8080`, React frontend). Hosted sites were not tested.
Tools: OWASP ZAP 2.17.0 (OpenAPI import, spider, active scan) and manual requests sent from the browser against the local API with two test accounts (`sec_a`, `sec_b`).

## 1. OWASP ZAP

- Imported the API description from `/v3/api-docs`: 21 endpoints parsed.
- First attempt scanned ZAP's own control pages, because ZAP's proxy and the backend both used port 8080. Those alerts (CSP, URL information) describe ZAP, not Clothery, and were discarded.
- Re-run against the backend: every protected route answered `401 Unauthorized` without a token, as intended. Only the public endpoints answer anonymously: `/api/auth/*`, `/api/health`, `/uploads/*` and the Swagger pages.
- Limitation: an unauthenticated scan cannot reach the authenticated API, so authorization was checked manually (section 2).

## 2. Manual tests

| # | Test | Result |
|---|------|--------|
| 1 | Call `/api/clothes` with no token / a garbage token | 401 / 401 — pass |
| 2 | Normal user calls `/api/admin/reports` | 403 — pass |
| 3 | User B lists user A's items | empty list — pass |
| 4 | User B edits or deletes A's item by id | 404 / 404 — pass (lookups filter by owner) |
| 5 | User B puts A's item into an outfit | 400 — pass |
| 6 | Register with a 3-character password | 400 — pass (min 8) |
| 7 | SQL injection string as login email | 400 — pass (validation + JPA parameters) |
| 8 | Upload an HTML file as a photo | 400 — pass |
| 9 | **Upload HTML with a faked `image/png` type** | **201 accepted — vulnerability** |
| 10 | **7 wrong passwords in a row** | **all answered 401 — no brute-force protection** |
| 11 | Response headers | no CSP, no referrer policy — weak |

## 3. Fixes

1. **File upload (test 9).** The server trusted the content type sent by the client. `FileStorage` now also checks the first bytes of the file (JPEG, PNG or WebP signature) and rejects anything else. Retest: faked PNG → 400, real PNG → 201.
2. **Brute force (test 10).** `AuthController.login` counts failures per email; after 5 wrong passwords the account is answered with `429 Too Many Requests` for 5 minutes, even with the right password. Retest: attempts 1–5 → 401, attempts 6–7 → 429, correct password while locked → 429.
3. **Headers (test 11).** `SecurityConfig` now sends `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`), `Referrer-Policy: no-referrer` and HSTS (browsers apply HSTS over HTTPS only), next to Spring's defaults `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and `Cache-Control: no-store`. Retest on `/api/health` confirmed all of them.

## 4. Already in place

- Passwords stored as BCrypt hashes; JWT (HS256) signed with a secret from an environment variable.
- Role and blocked status are read from the database on every request, so a blocked user loses access immediately.
- Uploads get random UUID names, are limited to 5 MB and are served with their stored image type.
- CORS allows only the configured frontend origin.

## 5. Remaining risks

- The login counter is kept in memory: it resets on restart and is per instance.
- Swagger UI and `/v3/api-docs` are public on the hosted API; fine for the course, should be disabled in production.
- The JWT lives in `localStorage`, so any XSS bug would expose it; React escapes output by default and no HTML is rendered from user data.
- The default admin password in `application.properties` must be overridden by `ADMIN_PASSWORD` on the hosted server.
