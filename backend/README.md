# Backend — build, run and deploy

The backend is a small Spring Boot 3 API (Java 17+) that stores messages from the portfolio's contact form in PostgreSQL and serves the private admin inbox. It ships as a Docker image, so it runs the same on your laptop, a VPS, Render, Railway or Fly.io.

- **What it needs:** one PostgreSQL database and a handful of environment variables (listed [below](#environment-variables)).
- **What it exposes:** one HTTP port (default `8080`, or whatever the platform puts in `PORT`).
- **Database schema:** created and upgraded automatically by Flyway on startup — you never run SQL by hand.

Contents: [Environment variables](#environment-variables) · [Generate secrets](#generate-the-secrets) · [Build the image](#build-the-docker-image) · [Run with Docker](#run-it-with-docker) · [Deploy on Render](#deploy-on-render) · [Railway](#deploy-on-railway) · [Fly.io](#deploy-on-flyio) · [VPS](#deploy-on-your-own-server-vps) · [Check it works](#check-the-deployment) · [Troubleshooting](#troubleshooting)

---

## Environment variables

Set these on the hosting platform (or in `backend/.env` for Docker Compose). Names are exactly as written — they're read by `src/main/resources/application.yml`.

### Required

The app **refuses to start** if `ADMIN_PASSWORD` or `IP_HASH_SECRET` is missing or too short, and it can't reach a database without the `DB_*` values. That's deliberate: it never runs with weak or default secrets.

| Variable | Example | What it's for |
| --- | --- | --- |
| `DB_URL` | `jdbc:postgresql://dpg-abc123-a:5432/portfolio` | JDBC address of your PostgreSQL database. **Must start with `jdbc:postgresql://`** — see [Converting a database URL](#converting-a-database-url) if your host gives you `postgresql://…`. Add `?sslmode=require` for databases reached over the public internet (Neon, Supabase, an external Render URL). |
| `DB_USERNAME` | `portfolio` | Database user. |
| `DB_PASSWORD` | `kP3x…` | Database password. |
| `ADMIN_PASSWORD` | `w8Vq…` (24+ chars) | Password for the inbox at `/admin` on the website. **At least 12 characters.** |
| `IP_HASH_SECRET` | `9f2c…` (64 hex chars) | Secret used to hash visitor IPs before storing them (raw IPs are never saved). **At least 16 characters.** Set it once and keep it — changing it only means old and new hashes stop matching. |
| `CORS_ALLOWED_ORIGINS` | `https://kunal-umap.github.io` | Comma-separated list of websites allowed to call the API — the address of your **deployed frontend**. Origin only: scheme + host (+ port), **no path**. For GitHub Pages that's `https://kunal-umap.github.io`, not `…/kunal-portfolio-new/`. Default is `http://localhost:3000`, so you must set this in production. |

### Recommended

| Variable | Default | What it's for |
| --- | --- | --- |
| `ADMIN_USERNAME` | `admin` | Username for the inbox. Change it so it isn't guessable. |

### Optional

| Variable | Default | What it's for |
| --- | --- | --- |
| `PORT` | `8080` | Port the server listens on. Render, Railway and most platforms set this **automatically** — don't set it yourself there. |
| `RATE_LIMIT_CONTACT_PER_HOUR` | `3` | Contact-form messages allowed per visitor IP per hour. |
| `RATE_LIMIT_CONTACT_PER_DAY` | `10` | …and per day. |
| `RATE_LIMIT_ADMIN_PER_MINUTE` | `30` | Admin requests per IP per minute (also slows down password guessing). |
| `SPAM_DAILY_GLOBAL_LIMIT` | `200` | Hard cap on stored messages per day, across everyone. |
| `NOTIFY_ENABLED` | `false` | `true` = email you whenever a message arrives (needs the next six values). |
| `NOTIFY_TO` | — | Where notification emails go, e.g. `kunalgumap@gmail.com`. |
| `NOTIFY_FROM` | — | The "from" address. With Gmail, use the same address as `SMTP_USERNAME`. |
| `SMTP_HOST` | — | e.g. `smtp.gmail.com`. |
| `SMTP_PORT` | `587` | STARTTLS port. |
| `SMTP_USERNAME` | — | e.g. your Gmail address. |
| `SMTP_PASSWORD` | — | For Gmail, an **App Password** (Google Account → Security → App passwords), not your normal password. |
| `SERVER_TOMCAT_REMOTEIP_INTERNALPROXIES` | private-network ranges | Advanced. Regex of proxy IPs trusted to pass the visitor's real IP. Only needed if rate limiting treats every visitor as the same person — see [Troubleshooting](#troubleshooting). |
| `JAVA_TOOL_OPTIONS` | — | Advanced. Extra JVM flags. The image already sizes the heap to 75% of the container's memory, so you normally leave this empty. |
| `API_PORT` | `8080` | **Docker Compose only.** Host port the API is published on. |

> Email is optional and failure-safe: messages are always saved to the database first, and a broken SMTP setting only logs a warning. Some hosts' free tiers block outgoing SMTP — if notifications never arrive, check your platform's rules.

### Generate the secrets

```bash
openssl rand -base64 24   # ADMIN_PASSWORD  (and DB_PASSWORD if you choose it yourself)
openssl rand -hex 32      # IP_HASH_SECRET
```

No `openssl`? Any password manager's generator works — just respect the minimum lengths.

### Converting a database URL

Hosting platforms usually show the database as a URL like this:

```
postgresql://portfolio_user:S3cret@dpg-abc123-a.oregon-postgres.render.com:5432/portfolio_db
             └─ username ─┘ └pass┘ └──────────────── host ────────────────┘ └port┘ └─ db ─┘
```

Spring needs the three parts separately, with `jdbc:` in front and the credentials moved out:

```
DB_URL=jdbc:postgresql://dpg-abc123-a.oregon-postgres.render.com:5432/portfolio_db
DB_USERNAME=portfolio_user
DB_PASSWORD=S3cret
```

If the URL has no port, use `5432`. If the database is reached over the internet rather than the platform's private network, append `?sslmode=require`.

---

## Build the Docker image

From the `backend/` folder:

```bash
docker build -t portfolio-backend .
```

The [Dockerfile](Dockerfile) is a two-stage build: it compiles the app with Maven on a JDK image, then copies only the result into a small JRE image that runs as a non-root user and includes a health check. The first build downloads dependencies and takes a few minutes; later builds reuse that layer.

To publish it to a registry (for platforms that deploy an existing image):

```bash
docker tag portfolio-backend ghcr.io/<your-github-user>/portfolio-backend:latest
docker push ghcr.io/<your-github-user>/portfolio-backend:latest   # after: docker login ghcr.io
```

## Run it with Docker

### Option A — Docker Compose (API + PostgreSQL together)

The easiest way to run everything on one machine. [docker-compose.yml](docker-compose.yml) starts PostgreSQL (private to the Docker network, no public port) and the API, and wires `DB_URL` for you.

```bash
cd backend
cp .env.example .env          # then fill in DB_PASSWORD, ADMIN_PASSWORD, IP_HASH_SECRET, CORS_ALLOWED_ORIGINS
docker compose up -d --build
docker compose logs -f api    # wait for "Started PortfolioApplication"
curl localhost:8080/actuator/health   # {"status":"UP",...}
```

Data lives in the `pgdata` volume and survives restarts. Stop with `docker compose down` (add `-v` only if you want to **delete** the data).

### Option B — just the API container, with a database you already have

```bash
docker run -d --name portfolio-api -p 8080:8080 \
  -e DB_URL='jdbc:postgresql://your-db-host:5432/portfolio' \
  -e DB_USERNAME=portfolio \
  -e DB_PASSWORD='…' \
  -e ADMIN_USERNAME=kunal \
  -e ADMIN_PASSWORD='…' \
  -e IP_HASH_SECRET='…' \
  -e CORS_ALLOWED_ORIGINS='https://kunal-umap.github.io' \
  portfolio-backend
```

PostgreSQL running on the same Linux machine (outside Docker)? Use `jdbc:postgresql://host.docker.internal:5432/portfolio` and add `--add-host=host.docker.internal:host-gateway`.

### Without Docker (local development)

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local   # in-memory DB, user admin / local-dev-password
```

---

## Deploy on Render

Render builds the Dockerfile straight from your GitHub repo and gives you HTTPS automatically.

**1. Create the database**

1. Render dashboard → **New → PostgreSQL**.
2. Pick a name and a **region** (remember it — the API must be in the same region). Create it.
3. Open the database → **Connections**. Keep this tab open; you need the **Hostname** (internal), **Port**, **Database**, **Username** and **Password**.

**2. Create the web service**

1. **New → Web Service** → connect your GitHub repo.
2. Settings:

   | Field | Value |
   | --- | --- |
   | Language / Runtime | **Docker** |
   | Branch | `main` |
   | Region | **same as the database** |
   | Root Directory | `backend` |
   | Dockerfile Path | `./Dockerfile` (relative to the root directory) |
   | Health Check Path *(Advanced)* | `/actuator/health` |

3. **Environment → Add environment variables:**

   | Key | Value |
   | --- | --- |
   | `DB_URL` | `jdbc:postgresql://<internal hostname>:5432/<database>` — e.g. `jdbc:postgresql://dpg-abc123-a:5432/portfolio_db` |
   | `DB_USERNAME` | database username |
   | `DB_PASSWORD` | database password |
   | `ADMIN_USERNAME` | your choice |
   | `ADMIN_PASSWORD` | generated, 12+ chars |
   | `IP_HASH_SECRET` | generated, 16+ chars |
   | `CORS_ALLOWED_ORIGINS` | your frontend's origin, e.g. `https://kunal-umap.github.io` |

   Don't add `PORT` — Render sets it and the app reads it. Use the **internal** hostname (no SSL needed inside Render's network); only the external one needs `?sslmode=require`.

4. **Create Web Service.** The first build takes a few minutes. When the log shows `Started PortfolioApplication`, your API is live at `https://<service-name>.onrender.com`.

**3. Things to know on Render's free plan**

- Free web services **sleep after a period without traffic**, and the next request wakes them up, which can take close to a minute. The website gives up on a request after 12 seconds, so the *first* contact-form submission after a quiet spell may fail with "couldn't reach the server" while the API wakes up. Fixes: a paid instance, or a free uptime monitor (e.g. UptimeRobot, cron-job.org) calling `https://<service>.onrender.com/actuator/health` every 10 minutes.
- Free databases have storage and lifetime limits — check Render's current terms, and back up anything you care about.

## Deploy on Railway

1. **New Project → Deploy from GitHub repo** → pick the repo.
2. Service **Settings → Source → Root Directory:** `/backend`. Railway finds the Dockerfile and builds it.
3. In the project, **+ New → Database → PostgreSQL**.
4. Service **Variables** — Railway can fill the database values in for you with references:

   ```
   DB_URL=jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}
   DB_USERNAME=${{Postgres.PGUSER}}
   DB_PASSWORD=${{Postgres.PGPASSWORD}}
   ADMIN_USERNAME=…
   ADMIN_PASSWORD=…
   IP_HASH_SECRET=…
   CORS_ALLOWED_ORIGINS=https://kunal-umap.github.io
   ```

   (`Postgres` is the database service's name — adjust if you renamed it.) Railway sets `PORT` itself.
5. **Settings → Networking → Generate Domain** to get a public HTTPS URL.

## Deploy on Fly.io

Fly runs the container; bring any PostgreSQL (e.g. Neon or Supabase) and connect over SSL.

```bash
cd backend
fly launch --no-deploy            # detects the Dockerfile; when asked, keep internal port 8080
fly secrets set \
  DB_URL='jdbc:postgresql://<host>:5432/<db>?sslmode=require' \
  DB_USERNAME='…' DB_PASSWORD='…' \
  ADMIN_USERNAME='…' ADMIN_PASSWORD='…' \
  IP_HASH_SECRET='…' \
  CORS_ALLOWED_ORIGINS='https://kunal-umap.github.io'
fly deploy
```

In the generated `fly.toml`, make sure `internal_port = 8080` and point the health check at `/actuator/health`.

## Deploy on your own server (VPS)

Any Linux machine with Docker works: follow [Docker Compose](#option-a--docker-compose-api--postgresql-together) above, then put HTTPS in front. With [Caddy](https://caddyserver.com/), the whole config is one line in `/etc/caddy/Caddyfile`:

```
api.yourdomain.com {
    reverse_proxy localhost:8080
}
```

Point `api.yourdomain.com`'s DNS at the server and Caddy fetches a certificate automatically. The compose file already runs the API read-only, as a non-root user, with `no-new-privileges`, and keeps PostgreSQL off the public network.

---

## Check the deployment

Replace `API` with your URL, e.g. `https://portfolio-api.onrender.com`.

```bash
curl API/actuator/health
# {"status":"UP","groups":["liveness","readiness"]}

# CORS: should print your frontend's origin back
curl -s -D - -o /dev/null -X OPTIONS API/api/v1/contact \
  -H 'Origin: https://kunal-umap.github.io' -H 'Access-Control-Request-Method: POST' \
  | grep -i access-control-allow-origin

# Admin login: 200 = correct, 401 = wrong username/password
curl -s -o /dev/null -w '%{http_code}\n' -u 'ADMIN_USERNAME:ADMIN_PASSWORD' API/api/v1/admin/messages
```

Then set the frontend's `VITE_API_URL` to this URL — see [docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md).

## Troubleshooting

| What you see | Cause and fix |
| --- | --- |
| Log: `APPLICATION FAILED TO START` … `ADMIN_PASSWORD must be at least 12 characters` | `ADMIN_PASSWORD` missing or shorter than 12 characters. |
| Log: `IP_HASH_SECRET must be at least 16 characters` | `IP_HASH_SECRET` missing or shorter than 16 characters. |
| Log: `Connection to localhost:5432 refused` | `DB_URL` isn't set (that's the default). Set it to your database. |
| Log: `Driver … claims to not accept jdbcUrl` / `No suitable driver` | `DB_URL` is missing the `jdbc:` prefix or still contains `user:pass@`. See [Converting a database URL](#converting-a-database-url). |
| Log: `password authentication failed` | Wrong `DB_USERNAME` / `DB_PASSWORD`. |
| Log: `SSL off` / `no pg_hba.conf entry … no encryption` | External database needs SSL: add `?sslmode=require` to `DB_URL`. |
| Browser console: `blocked by CORS policy` | Frontend origin missing from `CORS_ALLOWED_ORIGINS`, or written with a path. Use `https://kunal-umap.github.io`, redeploy/restart the API. |
| Health check failing right after deploy | First start needs time (JVM + migrations). The image allows 40 s; on very small instances give the platform's health check a longer grace period. |
| Everyone hits "too many messages" almost immediately | The platform's proxy isn't in the trusted ranges, so all visitors look like one IP. Set `SERVER_TOMCAT_REMOTEIP_INTERNALPROXIES` to a regex matching the proxy's address (ask the platform's docs for its load-balancer range), or as a last resort raise the `RATE_LIMIT_*` values. |
| No notification emails | `NOTIFY_ENABLED=true` set? Gmail needs an App Password. Check the log for `Could not send notification`. Some free tiers block SMTP. |
| Container killed / `OutOfMemoryError` | Instance too small. 512 MB works for this app; give it at least that. |
