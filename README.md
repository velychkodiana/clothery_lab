# Clothery

A digital wardrobe: upload photos of your clothes, build outfits by season, get a suggestion for today's weather and share outfits in a moderated community feed.
Study project that covers all five labs of the Web Technologies course.

## Stack

| Part | Technology |
|---|---|
| Backend | Java 17+, Spring Boot 3.3, Spring Security (stateless JWT), Spring Data JPA, Thymeleaf, springdoc-openapi |
| Database | H2 file (local), PostgreSQL (hosted); photos stored in the database |
| Frontend | React 19, Vite, lucide-react |
| External API | Open-Meteo (weather, no key needed) |
| Hosting | Render (API + PostgreSQL, Docker), Cloudflare Pages (frontend) |
| Testing tools | Swagger UI, Postman, k6, Lighthouse, OWASP ZAP |

```
backend/    Spring Boot API, /about page, security
frontend/   React app
docs/       DEPLOY.md, Postman collection, lab 4 and lab 5 reports
perf/       k6 and Lighthouse scripts
```

## Run locally

Backend: open `backend` in IntelliJ and run `ClotheryApplication` (or `cd backend && mvn spring-boot:run`) on http://localhost:8080.
Frontend: `cd frontend && npm install && npm run dev` on http://localhost:5173.
Docker (optional): `docker compose up --build`, frontend on http://localhost:3000.

Moderator account, created on first start: `admin@clothery.app` / `admin12345` (override with `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
If you change the data model locally, delete `backend/data/` to start with a fresh database.

## Environment variables

| Variable | Meaning | Default |
|---|---|---|
| `DATABASE_URL` or `DB_URL`, `DB_USER`, `DB_PASSWORD` | Database | H2 file |
| `JWT_SECRET` | Token signing key, 32+ characters. Change in production. | dev value |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma separated | http://localhost:5173 |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Moderator account. Change the password in production. | see above |
| `VITE_API_URL` (frontend, build time) | Public API address | empty (dev proxy) |

## Labs

| Lab | Where it is covered |
|---|---|
| 1. Backend | JPA + database, registration and login, user-owned data, roles (USER, ADMIN = moderator), server-rendered `/about` page (Thymeleaf) with static CSS |
| 2. Frontend | React UI, Open-Meteo API (`frontend/src/weather.js`), `localStorage` (login, last tab, weather cache) |
| 3. Web API | REST API with JWT, Swagger UI at `/swagger-ui.html`, `docs/postman/` collection, React app as client |
| 4. Deployment and performance | Render + Cloudflare Pages + localhost; `perf/`, `docs/DEPLOY.md` |
| 5. Security | OWASP ZAP and manual tests; `docs/lab5-report.md` |

## API

All routes except register, login, health, uploads, `/about` and Swagger need `Authorization: Bearer <token>`. Full list and try-it-out: `/swagger-ui.html`.

| Area | Routes |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Wardrobe | `GET/POST /api/clothes`, `PUT/DELETE /api/clothes/{id}` (multipart, optional `photo`) |
| Outfits | `GET/POST /api/outfits`, `DELETE /api/outfits/{id}`, `POST/DELETE /api/outfits/{id}/share` |
| Community | `GET /api/community`, `POST /api/community/{id}/report` |
| Moderation (admin) | `GET /api/admin/reports`, `GET /api/admin/users`, dismiss report, hide outfit, block/unblock user |

## Roles and security

Users can share outfits to the community; other users report abuse; the moderator reviews reports, hides outfits and blocks users. Role and blocked status are read from the database on every request, so a block applies immediately.
Passwords are BCrypt hashes, logins are limited to 5 failed attempts per 5 minutes, uploads are checked by their real file signature, and the API sends CSP, referrer and framing headers.

## About page

The server-rendered page is at `/about` on the API (http://localhost:8080/about locally, https://clothery-api.onrender.com/about hosted). It shows the project description and live counts of users, items and outfits from the database. The React app links to it from the login screen and from the footer (`frontend/src/App.jsx`, `frontend/src/components/Auth.jsx`).

## Hosted version

Frontend https://clothery-lab.pages.dev, API https://clothery-api.onrender.com. The free Render plan sleeps after about 15 minutes idle (first request can take a couple of minutes) and its free database expires after 30 days
