# Freelo

Freelo lets neighbours across Pakistan give away things they no longer use, for free.

Live: https://freelo-rho.vercel.app (Vercel) and https://shaheerawan3-freelo.static.hf.space (backup)

## Stack
- Plain HTML, CSS and JavaScript (no build step, `app.js` + `style.css`), installable on phones
- Security: strict Content-Security-Policy and headers in `vercel.json`, row level security, rate limits and validation in the database
- Supabase for login, database, photo storage and live chat (`supabase/schema.sql`)

## Run locally
Open `index.html` with any static server, for example `npx serve .`
