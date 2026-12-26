# Deploying the portfolio

The site is two separate pieces that deploy separately and talk over HTTPS:

```
  Browser ──► Frontend (static files)                 GitHub Pages / Vercel / Netlify
     │            React + Vite, built once
     │
     └──────► Backend API  ──►  PostgreSQL            Render / Railway / Fly.io / your server
                  Spring Boot in Docker
```

The frontend is just HTML/JS/CSS, so it can live on any static host for free. The backend only handles the contact form and the private inbox at `/admin` — **the portfolio itself works without it**, only the form needs it.

**Order matters:** deploy the backend first (you need its URL to build the frontend), then the frontend, then tell the backend the frontend's address.

1. [Deploy the backend](#1-deploy-the-backend)
2. [Deploy the frontend](#2-deploy-the-frontend)
3. [After deployment: connect the two](#3-after-deployment-connect-the-two)
4. [Checklist](#checklist) · [Troubleshooting](#troubleshooting) · [Updating the site later](#updating-the-site-later)

---

## 1. Deploy the backend

Full step-by-step guides for Render, Railway, Fly.io and a VPS — plus every environment variable — are in **[backend/README.md](../backend/README.md)**. In short:

1. Create a PostgreSQL database on your host.
2. Create a service from the `backend/` folder's Dockerfile.
3. Set these variables:

   | Variable | Value |
   | --- | --- |
   | `DB_URL` | `jdbc:postgresql://<host>:5432/<database>` |
   | `DB_USERNAME`, `DB_PASSWORD` | from your database |
   | `ADMIN_USERNAME` | your inbox login |
   | `ADMIN_PASSWORD` | 12+ characters — `openssl rand -base64 24` |
   | `IP_HASH_SECRET` | 16+ characters — `openssl rand -hex 32` |
   | `CORS_ALLOWED_ORIGINS` | your frontend's address — set a placeholder now, fix it in step 3 |

4. When it's live, check it:

   ```bash
   curl https://<your-api>/actuator/health      # {"status":"UP",...}
   ```

Write down the API's public URL, e.g. `https://portfolio-api.onrender.com`. That's your **`VITE_API_URL`**.

## 2. Deploy the frontend

The frontend has exactly one setting:

| Variable | Example | Notes |
| --- | --- | --- |
| `VITE_API_URL` | `https://portfolio-api.onrender.com` | The backend's public URL. **HTTPS, no trailing slash, no `/api` on the end.** |

It's read **when the site is built**, not when it runs — it gets baked into the JavaScript. So after changing it you must **rebuild/redeploy** the frontend; editing it on the host alone does nothing until the next build.

Pick one host:

### GitHub Pages (what this repo is set up for)

The workflow in [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) builds and publishes the site on every push to `main`.

1. Repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables tab → New repository variable:**
   - Name: `VITE_API_URL`
   - Value: your API URL

   Use the **Variables** tab, not Secrets — the workflow reads `vars.VITE_API_URL`, and the value ends up in public JavaScript anyway. If it's missing, the build stops with a clear error instead of publishing a broken form.
3. Push to `main` (or **Actions → Deploy frontend to GitHub Pages → Run workflow**).
4. The site appears at **`https://kunal-umap.github.io/kunal-portfolio-new/`**.

The workflow also sets `GITHUB_PAGES=true`, which makes Vite build for the `/kunal-portfolio-new/` sub-path, and copies `index.html` to `404.html` so `/kunal-portfolio-new/admin` works. Don't set `GITHUB_PAGES` anywhere else.

> Renamed the repository or using `<user>.github.io` as the repo? Update `base` in [`vite.config.ts`](../vite.config.ts) to match the new path (or `/`).

### Vercel

1. **Add New → Project →** import the repository. Framework preset: **Vite** (detected).
2. Build command `npm run build`, output directory `dist` (the defaults).
3. **Environment Variables:** `VITE_API_URL` = your API URL.
4. Deploy. [`vercel.json`](../vercel.json) already routes `/admin` to the app and adds security and caching headers.

### Netlify

1. **Add new site → Import an existing project →** pick the repository.
2. Build command `npm run build`, publish directory `dist`.
3. **Site configuration → Environment variables:** `VITE_API_URL` = your API URL.
4. Deploy. [`public/_redirects`](../public/_redirects) already handles `/admin`.

### Any other static host

```bash
npm ci
VITE_API_URL=https://portfolio-api.onrender.com npm run build
```

Upload the `dist/` folder. Make sure `/admin` serves `index.html` (a rewrite/fallback rule on your host).

---

## 3. After deployment: connect the two

This is the step people forget. The API only accepts requests from websites it knows about.

**a) Tell the backend where the frontend lives.** On your backend host, set:

| Frontend on | `CORS_ALLOWED_ORIGINS` |
| --- | --- |
| GitHub Pages | `https://kunal-umap.github.io` |
| Vercel | `https://<project>.vercel.app` |
| Netlify | `https://<site>.netlify.app` |
| Your own domain | `https://yourdomain.com` (and `https://www.yourdomain.com` if you use both) |

- **Origin only** — no path and no trailing slash. For GitHub Pages it's the bare `https://kunal-umap.github.io`, even though the site lives under `/kunal-portfolio-new/`.
- Several values are comma-separated: `https://kunal-umap.github.io,https://yourdomain.com`.
- Keep `http://localhost:3000` in the list if you want to test a local frontend against the live API.

Save — most platforms restart the service automatically; otherwise redeploy it.

**b) Make sure the frontend points at the backend.** `VITE_API_URL` must be the API's URL, and the frontend must have been **built after** you set it. If in doubt, redeploy the frontend.

**c) Test it for real.**

1. Open the live site, send yourself a message from the contact form. You should see the "message received" state.
2. Open `<your-site>/admin` (GitHub Pages: `https://kunal-umap.github.io/kunal-portfolio-new/admin`), log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`, and find the message.
3. Open the browser's developer console on the live site — there should be no red CORS errors.

**d) Optional extras.**

- **Email notifications:** set `NOTIFY_ENABLED=true`, `NOTIFY_TO`, `NOTIFY_FROM` and the `SMTP_*` values on the backend (Gmail works with an App Password). Details in [backend/README.md](../backend/README.md#optional).
- **Keep a free backend awake:** free plans (e.g. Render's) put the API to sleep when idle, and waking it can take longer than the form's 12-second timeout. A free uptime monitor calling `https://<your-api>/actuator/health` every ~10 minutes avoids that.
- **Custom domain:** add it in your frontend host's settings, then add the new origin to `CORS_ALLOWED_ORIGINS`. On GitHub Pages with a custom domain the site is served from `/`, so also change `base` in `vite.config.ts` to `/`.
- **Live links on your project cards:** fill in `liveUrl` / `repoUrl` in [`src/data/profile.ts`](../src/data/profile.ts) and push; the "Live demo" button appears automatically.

---

## Checklist

**Backend**
- [ ] PostgreSQL created; `DB_URL` starts with `jdbc:postgresql://` (and ends with `?sslmode=require` if the DB is external)
- [ ] `DB_USERNAME`, `DB_PASSWORD` set
- [ ] `ADMIN_USERNAME` set, `ADMIN_PASSWORD` ≥ 12 chars
- [ ] `IP_HASH_SECRET` ≥ 16 chars (saved somewhere safe — keep it stable)
- [ ] `CORS_ALLOWED_ORIGINS` = the real frontend origin(s), no paths
- [ ] `https://<api>/actuator/health` returns `UP`

**Frontend**
- [ ] `VITE_API_URL` = the API's HTTPS URL, no trailing slash
- [ ] Built/redeployed **after** setting `VITE_API_URL`
- [ ] GitHub Pages: source set to **GitHub Actions**, variable in the **Variables** tab

**Together**
- [ ] Contact form sends successfully from the live site
- [ ] `/admin` login works and shows the test message
- [ ] No CORS errors in the browser console

---

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Form says it couldn't reach the server; console shows `blocked by CORS policy` | Frontend origin not in `CORS_ALLOWED_ORIGINS`, or written with a path/trailing slash | Set it to the bare origin (table above) and restart the API. |
| Form fails; console shows a request to `http://localhost:8080` | Frontend was built without `VITE_API_URL` | Set `VITE_API_URL` on the frontend host and **redeploy**. |
| Console: `Mixed Content … was loaded over HTTPS, but requested an insecure resource` | `VITE_API_URL` starts with `http://` | Use the API's `https://` address and redeploy. |
| First message after a quiet period fails, the next one works | Free backend was asleep; waking took longer than 12 s | Uptime monitor on `/actuator/health`, or a paid instance. |
| GitHub Actions build fails with "Set the repository Actions variable VITE_API_URL" | Variable missing, or added under Secrets | Add it under **Settings → Secrets and variables → Actions → Variables**. |
| GitHub Pages shows a blank page / 404 for JS files | Site built for the wrong base path | Only the Pages workflow should build for Pages; check `base` in `vite.config.ts` matches your repo name. |
| `/admin` returns 404 | Host has no fallback to `index.html` | GitHub Pages: the workflow's `404.html` handles it. Vercel/Netlify: keep `vercel.json` / `public/_redirects`. Others: add a rewrite. |
| `/admin` login always fails | Wrong credentials, or the API is unreachable | Test with `curl -u user:pass https://<api>/api/v1/admin/messages` — `200` means the credentials are right. |
| Visitors get "too many messages" straight away | Backend sees every visitor as the same IP behind the platform's proxy | See the rate-limit row in [backend troubleshooting](../backend/README.md#troubleshooting). |
| Backend won't start | Missing/short secret or bad `DB_URL` | The log says exactly which — see [backend troubleshooting](../backend/README.md#troubleshooting). |

---

## Updating the site later

- **Content** (text, projects, jobs, skills): edit [`src/data/profile.ts`](../src/data/profile.ts), push — the frontend redeploys (GitHub Pages/Vercel/Netlify all rebuild on push).
- **Images:** replace files in `src/assets/images/` (keep the names, or update the imports at the top of `profile.ts`).
- **Résumé:** drop a single PDF in `src/assets/resume/`.
- **Backend code:** push — Render/Railway rebuild the Docker image automatically; on a VPS run `docker compose up -d --build` again. Database data is kept, and new migrations apply on start.
- **Rotating secrets:** change `ADMIN_PASSWORD` any time (restart the API). Avoid changing `IP_HASH_SECRET` without a reason.
