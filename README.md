# Kaung Portfolio + Learning Platform

Personal portfolio CMS and online learning platform.

- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + next-intl (`frontend/`)
- **Backend**: Laravel 13 API + Sanctum SPA cookie auth + MySQL (`backend/`)

## Repository layout

```
backend/   Laravel API — /api/v1/{public,auth,admin,learner}
frontend/  Next.js app — app/[locale] with en + my locales
```

## Prerequisites

- PHP 8.4+ with `pdo_mysql`
- Composer 2.x
- Node.js 20+
- MySQL / MariaDB

## Backend setup

```bash
cd backend
composer install
cp .env.example .env   # already configured; set DB_PASSWORD
php artisan key:generate
php artisan migrate
php artisan serve       # http://localhost:8000
```

Create the single admin account (Phase 2 will add the Artisan command):

```bash
php artisan tinker --execute="App\Models\User::create(['name'=>'Admin','email'=>'admin@example.com','password'=>bcrypt('secret'),'role'=>'admin']);"
```

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                  # http://localhost:3000 → redirects to /en
```

## Auth model

Sanctum SPA cookie authentication only:

1. `GET /sanctum/csrf-cookie` (frontend calls this before login)
2. `POST /api/v1/auth/login` with session cookie + XSRF token
3. All private calls send `withCredentials` — no bearer tokens, no localStorage tokens

Roles live on `users.role` (`admin` | `learner`) and are enforced server-side
by the `role` middleware and policies — never trusted from the client.

## API conventions

- Base: `/api/v1`
- Success: `{ "success": true, "message": "...", "data": {...} }`
- Validation errors: Laravel default JSON (`{ "message": ..., "errors": {...} }`)
- Public endpoints serve published content only; `?locale=` or `Accept-Language`
  selects `*_en` / `*_mm` columns with fallback to English.

## Testing

```bash
cd backend && php artisan test     # PHPUnit, sqlite :memory:
cd frontend && npm run build       # typecheck + production build
cd frontend && npm run lint        # ESLint
```

## Production deployment

### Backend (Laravel)

1. Copy `backend/.env.production.example` → `.env` and fill in real values
   (`APP_KEY`, DB credentials, `APP_URL`, `FRONTEND_URLS`, `SANCTUM_STATEFUL_DOMAINS`,
   mail settings). Set `APP_DEBUG=false`.
2. ```bash
   composer install --no-dev --optimize-autoloader
   php artisan key:generate --force   # if APP_KEY empty
   php artisan migrate --force
   php artisan storage:link           # public media URLs
   php artisan config:cache && php artisan route:cache && php artisan event:cache
   ```
3. Serve via Nginx/Apache + PHP-FPM (or Laravel Cloud / Forge). Point the docroot
   at `backend/public`. Queue worker only needed if queued jobs are added
   (`php artisan queue:work`); sessions/cache use the `database` driver — no
   extra services required.

### Frontend (Next.js)

1. Set `NEXT_PUBLIC_API_URL=https://api.your-domain.com` (see `.env.production.example`).
2. ```bash
   npm ci && npm run build && npm start   # Node hosting / VPS
   ```
   Or deploy to Vercel — set the same env var in project settings.
3. For Docker/self-contained hosting: `BUILD_STANDALONE=1 npm run build` produces
   `.next/standalone` (copy `.next/static` and `public/` alongside it).

### Required production wiring

- Frontend and API must share the **same-site or CORS-allowed** relationship:
  `FRONTEND_URLS` (CORS) and `SANCTUM_STATEFUL_DOMAINS` (Sanctum SPA) must both
  list the production frontend origin, and `SESSION_DOMAIN` should cover it.
- `SESSION_SECURE_COOKIE=true` requires HTTPS on both apps.
- Run `php artisan admin:create` on the server to create the admin account
  (interactive password prompt — never seed credentials).

## Phase status

- [x] Phase 1 — Project foundation (scaffold, Sanctum SPA, CORS, i18n routing, API skeleton)
- [x] Phase 2 — Database schema (29 tables, `backend/docs/erd.md`), roles, Sanctum auth + tests
- [x] Phase 3 — Portfolio CMS API (admin CRUD + public localized reads). Frontend pages land in Phase 8.
- [x] Phase 4 — Blog CMS API (categories, tags, posts, SEO, draft/published/scheduled, HTML sanitization)
- [x] Phase 5 — Course management API (categories, courses, sections, lessons, private lesson resources, auto stats)
- [x] Phase 6 — Orders & payments API (order creation, proof upload, admin approve/reject, transactional enrollment)
- [x] Phase 7 — Learner platform API (dashboard, free enrollment, my courses, learning page, progress, private resource downloads)
- [x] Phase 8 — Frontend integration (auth pages, public site, learner dashboard, admin CMS)
- [x] Phase 9 — Production deployment (env templates, caching verified, headers, docs)
