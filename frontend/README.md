# Northstar — Frontend

The web client for Northstar, a business dashboard that brings products, customers and orders together in one workspace. Built with Next.js App Router, React 19, and Tailwind CSS 4.

## Requirements

- Node.js 20.9 or later
- The backend API running (see `../backend`)

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API, e.g. `http://localhost:5000/api` |
| `SITE_URL` | Canonical site URL used by metadata, `robots.txt`, and `sitemap.xml` |

Copy `.env.example` to `.env.local` and adjust the values. If `SITE_URL` is not set, the app falls back to `http://localhost:3000` for local development.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Check source files with ESLint |

## Features

- Email/password and Google sign-in with session cookies
- Password reset flow
- Landing, About, Privacy, Terms and Help pages
- Dashboard with overview, analytics, products, customers and reports
- CSV export for products, customers and reports
- Light/dark theme with `localStorage` persistence

## Project structure

```text
src/
  app/                    App Router pages and route-level UI
    page.js               Landing page (/)
    layout.js             Root layout, fonts and global metadata
    about/ privacy/ terms/ help/       Public pages
    login/ register/ forgot-password/ reset-password/   Auth pages
    dashboard/ analytics/ products/ customers/ reports/ settings/   Signed-in sections
    robots.js sitemap.js  SEO metadata routes
    styles/               Global styles grouped by area
    globals.css           Tailwind import and style entry point
  components/
    auth/                 Auth and password recovery screens
    dashboard/            Dashboard shell, sidebar, topbar and section pages
      sections/           Content for each dashboard section
    ui/                   Reusable UI primitives (Button, Container)
  constants/              Site-wide configuration
  lib/                    Shared helpers (API base URL, auth guard, theme, utils)
```

## Notes

- Dashboard routes are server-gated by `lib/require-auth.js`; the client fetches with `credentials: "include"` so the session cookie is sent.
