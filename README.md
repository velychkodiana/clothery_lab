# Clothery

A digital wardrobe: upload photos of your clothes, build outfits, and get an outfit
suggestion based on today's weather (Open-Meteo API).
Study project covering all five lab assignments of the Web Technologies course.

```
clothery_lab/
  backend/    Spring Boot 3 (Java 17+) - REST API, JWT auth, roles, H2 / PostgreSQL
  frontend/   React + Vite - UI, weather API, localStorage
```

## Run locally

**Backend** (IntelliJ: open the `backend` folder as a Maven project, run `ClotheryApplication`)

    cd backend
    mvn spring-boot:run

- API: http://localhost:8080/api/...
- Moderator account (created on first start, see the console): `admin@clothery.app` / `admin12345`
- Database: H2 file in `backend/data/` (no setup). Uploaded photos go to `backend/uploads/`.

**Frontend**

    cd frontend
    npm install
    npm run dev          # http://localhost:5173, proxies /api and /uploads to :8080

## Configuration (environment variables, all optional locally)

| Variable | Meaning | Default |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Database (use PostgreSQL in production) | H2 file |
| `JWT_SECRET` | Token signing key, 32+ chars. **Change in production.** | dev value |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma separated | http://localhost:5173 |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Moderator account. Created on first start; if an account with this e-mail already exists it is promoted to moderator. **Change the password in production.** | see above |
| `UPLOAD_DIR` | Where photos are stored | ./uploads |
| `VITE_API_URL` (frontend, build time) | Public backend URL | empty (dev proxy) |

## Lab map

| Lab | Where |
|---|---|
| 1. Backend | `backend/`: JPA + DB, registration/login, user-owned data, roles (USER / ADMIN = moderator) |
| 2. Frontend | `frontend/`: React, Open-Meteo API (`src/weather.js`), localStorage (token, city, weather cache, last tab) |
| 3. Web API | `/api/auth/*`, `/api/clothes`, `/api/outfits` with JWT bearer auth |
| 4. Deployment and performance | to do |
| 5. Security | to do |

## REST API

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | no | body `{email, password}` -> `{token, email, role}` |
| GET | `/api/clothes` | yes | own items |
| POST | `/api/clothes` | yes | multipart: `name`, `category`, `color`, optional `photo` |
| PUT | `/api/clothes/{id}` | yes | same fields; a new `photo` replaces the old one |
| DELETE | `/api/clothes/{id}` | yes | own items only |
| GET | `/api/outfits` | yes | own outfits |
| POST | `/api/outfits` | yes | body `{name, itemIds, season}`, season = ANY / SPRING / SUMMER / AUTUMN / WINTER |
| POST/DELETE | `/api/outfits/{id}/share` | yes | publish / unpublish an own outfit to the community |
| GET | `/api/community` | yes | outfits shared by other users |
| POST | `/api/community/{id}/report` | yes | body `{reason}` |
| GET | `/api/admin/reports`, `/api/admin/users` | admin | moderation queue, user list |
| POST | `/api/admin/reports/{id}/dismiss`, `/api/admin/outfits/{id}/hide` | admin | close a report / remove an outfit from the feed |
| POST | `/api/admin/users/{id}/block`, `/unblock` | admin | blocked users cannot log in |
| DELETE | `/api/outfits/{id}` | yes | own outfits only |

Send the token as `Authorization: Bearer <token>`.

## What the moderator (admin) does
Users can share outfits in the Community feed. Because people upload their own photos, someone has to keep the feed clean:
other users can report an outfit, and the moderator reviews the reports, removes outfits from the feed, and blocks users who abuse it.
Role and blocked status are checked in the database on every request, so a block takes effect immediately.

## Notes
- An outfit can contain any number of items (several tops, accessories, ...) and has a season. The Today tab also shows your saved outfits that fit the current temperature.
- Photos are automatically cropped to the clothing in the browser before upload.
- The color of an item is detected in the browser from its photo (`frontend/src/color.js`) and can be changed by hand.
- If you change the database model, delete `backend/data/` (and `backend/uploads/`) to start with a fresh local database.


## API documentation and testing (Lab 3)
- **Swagger UI**: start the backend, open http://localhost:8080/swagger-ui.html. Call `POST /api/auth/login`, copy the `token`, press **Authorize**, paste it. Now every endpoint can be tried from the page. The raw spec is at `/v3/api-docs`.
- **Postman**: import `docs/postman/clothery.postman_collection.json`. Run **Auth > Log in** first (it saves the token automatically), then the other folders top to bottom. Change the `baseUrl` variable to test the hosted API. Folders include negative cases (no token gives 401, a normal user on moderator routes gives 403).
- **Dev tools**: in the browser, Network tab, filter by `Fetch/XHR` and click around the app to show the same requests with the `Authorization: Bearer` header.

## Docker and deployment (Lab 4)
- `docker compose up --build` runs PostgreSQL, the API and the frontend (http://localhost:3000).
- `render.yaml` describes the hosted backend and database; `docs/DEPLOY.md` has the step by step for Render and Cloudflare Pages.
- `perf/k6/api.js` and `perf/lighthouse.sh` measure the backend and frontend; `docs/lab4-report.md` is the report template.
- Environment variables: `DATABASE_URL` (hosted Postgres, converted automatically), `DB_URL`/`DB_USER`/`DB_PASSWORD` (explicit JDBC), `JWT_SECRET`, `CORS_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `UPLOAD_DIR`; frontend: `VITE_API_URL`.
