# Kunal Umap — Portfolio

**Live site:** https://kunal-umap.github.io/kunal-portfolio-new/

This is my personal portfolio. I couldn't settle on one look, so I built four — a clean editorial page, a sci-fi control panel, a 3D scene, and a tiny planet you can drive around — and they all read from the same content file. Visitors switch between them with the little dock in the bottom-right corner, and the site remembers their pick.

There's also a small backend so recruiters can message me straight from the site. Messages land in a private inbox that only I can open, and the form is protected against spam without making anyone solve a CAPTCHA.

## The four designs

| Design | What it feels like |
| --- | --- |
| **Minimal** | Serif type, lots of white space, a magazine-style layout. The fastest one to load. |
| **Futuristic** | A command-centre HUD with decoding text, scanlines and a `Ctrl+K` command palette. |
| **Immersive** | A glowing 3D orb you can click to change its mood, glass cards, and a skill sphere you can spin. |
| **Explore** | A small game: drive a car around a low-poly planet where every building is a section. There's a plain list view for anyone who'd rather just read. |

All four come in light and dark mode and work on screens as narrow as 320 px. You can link straight to one with `?design=explore`.

## What's in it

- **About, experience, projects, skills and contact** — written once in [`src/data/profile.ts`](src/data/profile.ts), shown by every design.
- **Project popups** — each project opens into a detailed view with a small image gallery, highlights, tech stack and links, styled to match the design you're in. You can flip between projects without closing it.
- **"Live demo" buttons** that only show up for projects that have a live link.
- **Contact form** that stores messages in PostgreSQL, with rate limiting, a honeypot and timing checks instead of a CAPTCHA. Visitor IPs are only ever stored as hashes.
- **Private inbox** at `/admin` for reading, archiving and deleting messages. Optional email notification when a new one arrives.
- **Résumé download** — drop a PDF in `src/assets/resume/` and a download button appears everywhere.
- **Phone-friendly** — on phones the project list starts short with a "show more" button, and every layout is checked down to small screens.

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion (animations), Three.js with React Three Fiber + drei (3D), Lucide icons |
| Backend | Java 17, Spring Boot 3.5 (Web, Security, Data JPA, Validation, Actuator, Mail), Flyway migrations, Bucket4j rate limiting |
| Database | PostgreSQL (in-memory H2 for local development) |
| Deployment | Docker for the backend; GitHub Actions → GitHub Pages for the frontend (Vercel and Netlify also work) |

## Run it locally

You need Node 20+ and Java 17+. Maven comes with the project, so there's nothing else to install.

```bash
npm install
npm run backend:dev   # API on http://localhost:8080 (in-memory database, nothing to set up)
npm run dev           # website on http://localhost:3000   ← run this in a second terminal
```

The local inbox is at http://localhost:3000/admin — username `admin`, password `local-dev-password`. (Those only exist in local mode; production requires your own.)

## Project layout

```
src/
  data/profile.ts       all the text on the site — start here
  designs/              one folder per design: minimal, futuristic, immersive, explore
  components/           pieces shared by every design (project popup, style dock, …)
  assets/               my photo, project screenshots, résumé
  pages/admin/          the private inbox
backend/                Spring Boot API + Dockerfile + docker-compose.yml
docs/                   developer guide and deployment guide
```

## Documentation

- **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** — putting the whole site online, and the settings to change afterwards.
- **[backend/README.md](backend/README.md)** — building the Docker image, deploying it to Render, Railway, Fly.io or a server, and every environment variable it needs.
- **[docs/README.md](docs/README.md)** — the developer guide: how the code is organised, where to change things, how the contact form is secured, and how to add a fifth design.

## Contact

Kunal Umap — kunalgumap@gmail.com — or use the contact form on the site.
