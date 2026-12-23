# Kunal Umap — Portfolio

A personal portfolio with **four complete designs** over one content file, and a small **Spring Boot API** that stores messages from recruiters in PostgreSQL.

| Design | Feel |
| --- | --- |
| **Minimal** | Editorial serif typography, lots of whitespace, fastest to load |
| **Futuristic** | Command-center HUD, decoding text, `⌘K` / `Ctrl+K` command palette (also the mobile menu) |
| **Immersive** | Three.js orb you can click to change its mood, scroll-velocity marquee, draggable skill sphere, magnetic buttons |
| **Explore** | A game: drive a car around a tiny low-poly planet; each building is a section (plus one secret). Keyboard or touch joystick, fast travel, and a plain list view for anyone who'd rather read |

Every design has light and dark mode and is tested down to 320 px wide (no sideways scrolling anywhere).

**Loading:** there is no artificial splash screen. A ~1 KB CSS-only loader lives in `index.html` and only fades in if the JavaScript takes longer than 300 ms to arrive — on a normal connection nobody sees it. The same loader covers the brief moment a design's code is fetched when switching. The 3D scene fades in once ready instead of popping.

Visitors switch from the floating dock (bottom right); the choice is remembered, and `?design=futuristic` links straight to a design.

```
.
├── src/        React + TypeScript frontend (Vite, Tailwind v4)   → see "Frontend structure" below
└── backend/    Spring Boot 3 API (Java 17+), Dockerised         → see "Backend structure" below
```

## Frontend structure

```
src/
├── main.tsx                  entry point — mounts <App />
├── App.tsx                   routing: "/" → HomePage, "/admin" → AdminPage
│
├── pages/
│   ├── HomePage.tsx          public site: shows the chosen design + style switcher
│   └── admin/
│       ├── AdminPage.tsx     private inbox (login → message list)
│       └── components/       LoginForm, Inbox, MessageCard
│
├── designs/                  one folder per design, all with the SAME layout:
│   ├── minimal/
│   │   ├── MinimalDesign.tsx     puts the page together
│   │   ├── sections/             Hero, About, Experience, Projects, Skills, Contact
│   │   └── components/           pieces only this design uses (Header, Footer, …)
│   ├── futuristic/               same shape (+ CommandPalette, BootSequence, Sidebar, …)
│   ├── immersive/                same shape (+ scene/ for the Three.js code)
│   └── explore/                  the driving game:
│       ├── ExploreDesign.tsx         page: start screen, HUD, panels
│       ├── game/                     config (landmarks, car tuning), layout, controls, math
│       ├── world/                    3D only: Planet, Scenery, Landmarks, Car, Environment
│       ├── components/               HUD, InfoPanel, FastTravel, ListView, TouchJoystick
│       └── sections/                 panel content for each landmark
│
├── components/               UI shared by every design (StyleDock, PageLoader)
├── hooks/                    shared logic (useContactForm, useActiveSection, …)
├── context/ThemeContext.tsx  which design + light/dark mode is active
├── config/designs.ts         the list of designs and their names
├── api/                      backend calls: client.ts (fetch + errors), contact.ts, admin.ts
├── data/profile.ts           ← ALL the text on the site
├── types/profile.ts          TypeScript shapes for that data
├── utils/                    tiny helpers (cn, storage)
└── styles/index.css          colours for each design × light/dark, fonts, effects
```

### Where do I find…?

| I want to… | Go to |
| --- | --- |
| Change my name, jobs, projects, skills | `src/data/profile.ts` |
| Change how a section looks in one design | `src/designs/<design>/sections/<Section>.tsx` |
| Change a design's colours (light or dark) | `src/styles/index.css` → `[data-design="<design>"]` |
| Change the contact form's rules / messages | `src/hooks/useContactForm.ts` |
| Change the API URL or a request | `.env` (`VITE_API_URL`) / `src/api/` |
| Change the style switcher in the corner | `src/components/StyleDock.tsx` |
| Change the admin inbox | `src/pages/admin/` |
| Update the résumé PDF | replace the file in `src/assets/resume/` |
| Move a landmark / tune the car in Explore | `src/designs/explore/game/config.ts` |

## Backend structure

Classic layered Spring Boot layout — a request flows **controller → service → repository → database**.

```
backend/src/main/java/com/kunalumap/portfolio/
├── PortfolioApplication.java     entry point
├── controller/     HTTP endpoints           ContactController, AdminMessageController
├── service/        business logic           ContactService, AdminMessageService,
│                                            SpamGuard, EmailNotificationService
├── repository/     database queries         ContactMessageRepository
├── entity/         database tables          ContactMessage, MessageStatus
├── dto/
│   ├── request/    JSON coming in           ContactRequest, StatusUpdateRequest
│   └── response/   JSON going out           ContactSubmissionResponse, AdminMessageResponse, …
├── config/         app + Spring settings    AppProperties, SecurityConfig, ClockConfig
├── security/       filters & auth           RateLimiter, RateLimitFilter, RequestSizeFilter, JsonAuthEntryPoint
├── exception/      errors → HTTP responses  GlobalExceptionHandler, NotFoundException, InboxFullException
├── event/          app events               ContactReceivedEvent
└── util/           small helpers            InputSanitizer, Hashing, ProblemResponses

backend/src/main/resources/
├── application.yml           production settings (read from environment variables)
├── application-local.yml     local dev: in-memory DB, dev password
└── db/migration/             database schema (Flyway SQL files)

backend/src/test/java/…       mirrors the main packages (controller/, util/)
```

### Where do I find…?

| I want to… | Go to |
| --- | --- |
| Add or change an endpoint | `controller/` |
| Change what happens when a message arrives | `service/ContactService.java` |
| Tune the spam rules | `service/SpamGuard.java` + `app.spam.*` in `application.yml` |
| Change rate limits | `security/RateLimiter.java` + `app.rate-limit.*` in `application.yml` |
| Change who can access what / CORS / headers | `config/SecurityConfig.java` |
| Change error messages returned to the browser | `exception/GlobalExceptionHandler.java` |
| Change validation rules for the form | `dto/request/ContactRequest.java` |
| Add a database column | new `db/migration/V2__….sql` + `entity/ContactMessage.java` |
| Change the notification email | `service/EmailNotificationService.java` |

---

## Run locally

**Prerequisites:** Node 20+, Java 17+. (Maven is bundled via `./mvnw`.)

```bash
# 1. Backend — in-memory H2 database, dev credentials, nothing to configure
npm run backend:dev            # http://localhost:8080

# 2. Frontend
npm install
npm run dev                    # http://localhost:3000
```

The local inbox is at <http://localhost:3000/admin> — user `admin`, password `local-dev-password` (set in `backend/src/main/resources/application-local.yml`, local profile only).

## Edit the content

Everything you read on the site comes from [`src/data/profile.ts`](src/data/profile.ts). Update it there and all three designs pick it up.
Links left as empty strings (GitHub, LinkedIn, project URLs) are hidden rather than rendered as dead links — fill them in when ready.

## Tests

```bash
npm run backend:test    # 26 tests: API, spam rules, rate limiting, auth, sanitising, error shapes
npm run typecheck
```


## Add your résumé

Drop **one** PDF into [`src/assets/resume/`](src/assets/resume/) — any file name. That's it:

- A "Download résumé" option appears in every design (header/nav, mobile menus, contact area, the `Ctrl+K` palette, and Explore's start screen and Home/Lighthouse panels).
- Visitors always get it as `Kunal-Umap-Resume.pdf`.
- To update it, just replace the file; the URL is fingerprinted so nobody gets a stale cached copy.
- With no PDF in the folder, every résumé button is hidden — nothing broken ever shows.
---

## Deploy

Frontend and backend deploy independently.

### Backend → any host with Docker

```bash
cd backend
cp .env.example .env        # fill in DB_PASSWORD, ADMIN_PASSWORD, IP_HASH_SECRET, CORS_ALLOWED_ORIGINS
docker compose up -d --build
curl localhost:8080/actuator/health   # {"status":"UP"}
```

This starts PostgreSQL (not exposed outside the Docker network) and the API on port 8080. Flyway creates the schema on first start.
The app **refuses to start** if `ADMIN_PASSWORD` (< 12 chars) or `IP_HASH_SECRET` (< 16 chars) is missing or weak.

Put it behind HTTPS — e.g. [Caddy](https://caddyserver.com/) in one line: `api.yourdomain.com { reverse_proxy localhost:8080 }`.
The app trusts `X-Forwarded-For` only from private-network proxies, so per-IP rate limiting keeps working behind it.

To get an email whenever a message arrives, set `NOTIFY_ENABLED=true` and the `SMTP_*` values in `.env` (Gmail works with an app password). Reply-To is set to the sender, so replying is one click.

### Frontend → GitHub Pages / Vercel / Netlify

```bash
VITE_API_URL=https://api.yourdomain.com npm run build    # outputs dist/
```

- **GitHub Pages:** this repository builds for `https://kunal-umap.github.io/kunal-portfolio-new/`. In repository **Settings → Pages**, choose **GitHub Actions**. Add the Actions variable `VITE_API_URL` with your public HTTPS API URL; the workflow builds and publishes `dist/`, including a `404.html` fallback for `/admin`.
- **Vercel:** import the repo, set the `VITE_API_URL` environment variable. `vercel.json` handles the `/admin` route and security headers.
- **Netlify:** build command `npm run build`, publish directory `dist`, same env var. `public/_redirects` handles `/admin`.

Then add the frontend's URL (for GitHub Pages, `https://kunal-umap.github.io`) to `CORS_ALLOWED_ORIGINS` in the backend `.env` and restart the API. `GITHUB_PAGES=true` is set only by the Pages workflow, so local development keeps using the root path.

---

## How the contact form is protected

| Concern | What's in place |
| --- | --- |
| **Spam bots** | Hidden honeypot field; time trap (submissions filled in under 3 s are dropped); link-count limit; duplicate detection (same sender + text within 24 h). Spam gets the *same* `202` response as a real message, so bots can't learn which rule they hit. |
| **Flooding** | Per-IP token buckets (3/hour, 10/day for the form; 30/min for admin — which also throttles password guessing), plus a global daily cap. 16 KB request size limit. |
| **Injection / bad input** | Strict bean validation; unknown JSON fields rejected; text normalised (control, zero-width and bidi-override characters stripped) before validation *and* storage; JPA parameterised queries only; React escapes all output. |
| **Data leakage** | The public endpoint is write-only and echoes nothing back. Errors are generic RFC 9457 problem documents — no stack traces, exception names or rejected values. Visitor IPs are stored only as HMAC-SHA256 hashes. Logs never contain names, emails or message text. The DB has no public port. |
| **Admin access** | HTTP Basic over HTTPS, stateless, password BCrypt-hashed in memory at startup. No `WWW-Authenticate` header, so browsers never cache the credentials (no CSRF vector). The inbox UI keeps credentials in memory only. Message ids are random UUIDs. |
| **Transport / headers** | Strict CORS allow-list, HSTS, `Content-Security-Policy: default-src 'none'`, `X-Frame-Options: DENY`, `nosniff`, `no-referrer`. |
| **Container** | Non-root user, read-only filesystem, `no-new-privileges`, health check. |

### API

| Method | Path | Auth |
| --- | --- | --- |
| `POST` | `/api/v1/contact` | public, rate-limited |
| `GET` | `/api/v1/admin/messages?status=NEW&page=0&size=20` | admin |
| `GET` | `/api/v1/admin/messages/{id}` | admin |
| `PATCH` | `/api/v1/admin/messages/{id}` `{"status":"READ"}` | admin |
| `DELETE` | `/api/v1/admin/messages/{id}` | admin |
| `GET` | `/actuator/health` | public |

Statuses: `NEW`, `READ`, `REPLIED`, `ARCHIVED`.

---

## The Explore design — how it stays light

- **No assets.** Every model (planet, car, buildings, trees) is built from code out of simple shapes. No textures, no model files, no fonts in 3D.
- **No physics engine.** The car drives on a sphere using ~100 lines of custom maths (`world/Car.tsx`); collision is a distance check against a precomputed obstacle list.
- **Cheap rendering.** ~200 trees, rocks and lamps are drawn in 5 instanced draw calls; a fake shadow under the car instead of shadow maps; resolution capped on phones.
- **Loaded only when chosen.** Explore's UI (~8 KB gzipped) and its 3D world (~10 KB) are separate chunks. The Three.js libraries (~240 KB) are shared with Immersive and never downloaded by Minimal or Futuristic.
- **Real loading only.** The start screen appears instantly while the world downloads behind it; "Start" only waits if the world genuinely isn't ready.
- **Day / night** follows light / dark mode: stars, headlights, lit windows and street lamps at night.

## Adding another design

1. Copy `src/designs/minimal/` to `src/designs/<name>/` and rename `MinimalDesign.tsx` → `<Name>Design.tsx`. Keep the section ids `about`, `experience`, `projects`, `skills`, `contact`.
2. Restyle the files in `sections/` and `components/`. Keep using `useContactForm()` from `src/hooks/` — validation, spam fields and API errors are handled for you.
3. Register it: add the id to `src/config/designs.ts`, a lazy import in `src/pages/HomePage.tsx`, and colour tokens under `[data-design="<name>"]` in `src/styles/index.css`.
