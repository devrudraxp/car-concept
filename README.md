# CAR CONCEPT — Premium Indian Car Marketplace

React + Vite + JavaScript (JSX) frontend · Core PHP 8.2+ backend · PostgreSQL (PDO)

This project was migrated from Next.js + TypeScript to React + Vite + JSX with a Core PHP REST API. All TSX/TS files have been converted to JSX/JS, Next.js App Router/API routes have been replaced by React Router pages and PHP endpoints, and the original design, components, images and Framer Motion animations are preserved.

## Structure (existing root + `backend/` only)

```
.                        ← React + Vite app (do not rename/move)
├── index.html
├── vite.config.js
├── package.json
├── public/icon.svg
├── src/
│   ├── App.jsx  main.jsx  App.css
│   ├── components/   (AffordabilityPlanner, BrandMark, CarCard, CarDetail, Catalogue,
│   │                  CompareTray, CompareWorkspace, ContactChannels, EmiCalculator,
│   │                  EnquiryForm, FaqExplorer, Footer, GarageProvider, Header, Hero,
│   │                  HomeSections, LoadingScreen, Newsletter, ProtectedRoute,
│   │                  RecentlyViewed, Reveal, RouteTransition, ServiceEnquiry,
│   │                  StoryScene, WishlistWorkspace)
│   ├── pages/        (Home, Products, CarDetail, About, Compare, Contact, EMI, FAQs,
│   │                  Journal, Article, Privacy, Services, Testimonials, Wishlist,
│   │                  Login, Register, Admin, NotFound)
│   ├── layouts/      context/  hooks/  services/  data/  utils/
│   └── services/     api.js · authService.js · carService.js · enquiryService.js · garageService.js · adminService.js
└── backend/           ← ONLY new folder
    ├── index.php  .htaccess  Dockerfile  .env.example
    ├── config/ controllers/ models/ middleware/ routes/ services/ validators/ utils/
    ├── database/  schema.sql · migrations/ · seeds/indian_cars_data.php · migrate.php · seed.php
    └── uploads/
```

## Frontend

```bash
npm install
npm run dev      # Vite → http://localhost:5173  (proxies /api + /uploads to :8000)
npm run build    # production build → dist/
```

Dependencies: `react`, `react-router-dom`, `axios`, `framer-motion`, `bootstrap`, `lucide-react`.

### Frontend env (`.env` / `.env.example`)

```
VITE_API_URL=/api
VITE_SITE_URL=http://localhost:5173
VITE_WHATSAPP_NUMBER=
```

`src/services/api.js` creates the centralized Axios client (`withCredentials: true`, CSRF header injection).

## Backend (Core PHP + PostgreSQL)

Requirements: PHP 8.2+ with `pdo` + `pdo_pgsql`, PostgreSQL reachable via `DATABASE_URL`.

```bash
cp backend/.env.example backend/.env   # then edit credentials — never commit backend/.env
# DATABASE_URL=postgresql://USER:PASSWORD@it-01.lismocloud.tech:25569/car_site
```

Credentials are parsed securely in `backend/config/database.php` (PDO prepared statements, `ERRMODE_EXCEPTION`, no emulation). Never hardcode secrets or expose them to the frontend.

### Database setup

```bash
php backend/database/migrate.php   # applies schema.sql + migrations (idempotent)
php backend/database/seed.php      # inserts Indian-market brands, categories, cars (INR numeric), admin & testimonials
```

Tables: `users, cars, brands, categories, wishlists, comparisons, enquiries, testimonials, contact_messages, newsletter_subscribers, recently_viewed, service_enquiries` (+ `schema_migrations`). Prices are stored as numeric INR and displayed as ₹ Lakh / Crore (en-IN formatting).

### Run locally (frontend ↔ backend connected)

Local dev uses the Vite proxy: the browser calls same-origin `/api/*` on
`http://localhost:5173` and Vite forwards to `http://localhost:8000`
(see `server.proxy` in `vite.config.js`), so session cookies/CSRF work
without CORS issues. In production set `VITE_API_URL=https://YOUR-PHP-HOST/api`.

```powershell
# Terminal 1 — backend (XAMPP PHP; pdo_pgsql must be enabled in php.ini)
.\run-backend.ps1
# equivalent: & 'C:\xampp\php\php.exe' -S localhost:8000 -t backend backend/index.php

# Terminal 2 — frontend
npm run dev
```

Admin credentials are set in `backend/.env` as `ADMIN_EMAIL` / `ADMIN_PASSWORD`
(backend-only — never put them in the frontend `.env`, which is public).
Change them there and re-run `php backend/database/seed.php` on a fresh DB;
for an existing DB the `password_hash` in PostgreSQL must be updated to match.
Seeded accounts (change passwords in production): admin `admin@carconcept.in`
(from `ADMIN_PASSWORD` in `backend/.env`), customer
`customer@carconcept.in` / `Customer@2026`.

```bash
curl http://localhost:8000/api/health        # {"status":"healthy","database":"connected",...}
curl http://localhost:5173/api/health        # same, via Vite proxy
```

### REST API (`backend/routes/api.php`)

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` · `POST /api/auth/logout` |
| Cars | `GET/POST /api/cars` · `GET/PUT/DELETE /api/cars/{id}` |
| Brands/Categories | `GET/POST/PUT/DELETE /api/brands…`, `GET/POST/PUT/DELETE /api/categories…` |
| Garage | `GET/POST/DELETE /api/wishlist` · `GET/POST/DELETE /api/compare` · `GET/POST/DELETE /api/recently-viewed` |
| Enquiries | `POST/GET /api/enquiries` · `PATCH /api/enquiries/{id}/status` |
| Contact | `POST /api/contact` (admin: `GET`, `PATCH …/status`) |
| Misc | `GET/POST /api/testimonials` · `POST /api/newsletter/subscribe` · `POST /api/services/enquiry` · `GET /api/health` |
| Admin | `GET /api/admin/stats` · `GET /api/admin/users` · `PATCH /api/admin/users/{id}/role` |

Auth uses secure PHP sessions (`password_hash`/`password_verify`, HttpOnly + SameSite cookies, CSRF tokens on state-changing requests, rate limiting, CORS allow-list). Only `admin` role users can create/update/delete cars or access `/admin` — enforced in PHP middleware, not only in React (`ProtectedRoute`).

## Admin dashboard

Route: `/admin` (login required, admin role only). Stats, car CRUD (incl. image upload), brands/categories, enquiries & contact/service status management, user roles, testimonial approval, subscriber management — all wired to the PHP API via `adminService.js`.

## Deployment

### Backend on Render (Docker — Render has no native PHP runtime)

A ready Blueprint is committed as `render.yaml` at the repo root
(service `car-concept-backend`, root dir `backend`, health check
`/api/health`). The image uses `backend/Dockerfile` (`php:8.3-apache`
+ `pdo_pgsql`) and `backend/docker-entrypoint.sh`, which rebinds Apache
to Render's `$PORT`, optionally runs tracked migrations
(`RUN_MIGRATIONS=true`), and serves traffic. `backend/.dockerignore`
keeps `.env` secrets out of the image.

1. Push this repo to GitHub, then in Render: **New + → Blueprint** → select
   the repo (or manually create a Web Service with Root Directory `backend`).
2. When prompted, set the secret env vars: `DATABASE_URL` (LismoCloud
   PostgreSQL), `ADMIN_PASSWORD`, `ALLOWED_ORIGINS` / `FRONTEND_URL`
   (your deployed frontend origin, e.g. `https://your-site.vercel.app`),
   and `APP_URL` (this service's `*.onrender.com` URL after first deploy).
   `APP_SECRET` is auto-generated by the Blueprint.
3. First deploy: migrations run automatically. To seed initial data, either
   temporarily set `RUN_SEED=true` and redeploy **once** (then back to
   `false` — seeding upserts by slug and would overwrite admin-edited cars
   on later deploys), or run `php database/seed.php` from the service's
   Shell tab. Admin login uses `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
4. Verify: `https://car-concept-backend.onrender.com/api/health`
   → `{"status":"healthy","database":"connected"}` (free instances may
   spin down when idle — the first request after idle is slow).

Notes: Render's filesystem is ephemeral — uploaded car images in
`backend/uploads/` and PHP sessions are lost on redeploy/restart
(use external image URLs, which the seed data already does). Production
cookies are `Secure` + `SameSite=None` (set in the Blueprint) so the
cross-site frontend can keep its session; CSRF tokens are still required
on state-changing requests.

### Frontend + database

- **Frontend:** Vercel or Netlify — build `npm run build`, SPA rewrite to `index.html` (see `vercel.json`). `vercel.json` also proxies `/api/*` and `/uploads/*` to the Render backend before the SPA rewrite — replace `car-concept-backend.onrender.com` there with your actual service URL if it differs. Alternatively set `VITE_API_URL=https://car-concept-backend.onrender.com/api` (your Render service URL) and rebuild. Without one of these, `POST /api/auth/login` hits Vercel's static hosting and fails with **405 Method Not Allowed**.
- **Database:** LismoCloud PostgreSQL via `DATABASE_URL` (+ `DB_SSLMODE=require`, `COOKIE_SECURE=true`, strong `APP_SECRET` in production).

## Verification status

- `npm run build` passes (Vite production build succeeds).
- No `next/*` imports, no `.ts`/`.tsx` files remain under `src/`; all components use React Router (`Link`, `useNavigate`, `useParams`, `useSearchParams`) and plain `<img>`.
- PHP/PostgreSQL runtime checks (`/api/health`, migrate/seed) require PHP 8.2+ with `pdo_pgsql` available — run them on the app server/XAMPP; the frontend degrades gracefully to bundled catalogue data when the API is offline.
