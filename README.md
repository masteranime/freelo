# Freelo

Neighbours give away things they no longer use, for free. It started in Pakistan and now works in every country, each with its own cities, colours and words. In English and Urdu.

City lists in `/geo` come from GeoNames (geonames.org, CC BY 4.0). Country settings are in `js/world.js`.

Live: https://www.freeloglobal.com (https://freelo-rho.vercel.app stays open too)

## How it is built

Plain HTML, CSS and JavaScript with no build step. Supabase does sign-in, the database, photos, live chat and phone alerts. Vercel publishes every push to `main`.

| Where | What |
| --- | --- |
| `index.html` | Page shell. Lists the scripts in the order they must load |
| `js/data.js` | Cities, areas, categories, verses |
| `js/utils.js`, `js/ui.js` | Escaping, dates, dialogs, messages, page changes |
| `js/home.js`, `item.js`, `give.js`, `needs.js`, `mine.js`, `chat.js`, `profile.js` | One file for each part of the app |
| `js/photos.js` | Full-screen photos with zoom |
| `js/admin.js` | Admin dashboard. The database checks the admin on every call |
| `js/charts.js`, `js/admin-tools.js` | Charts, traffic, safety and corrections. Loaded only for the admin |
| `js/visits.js`, `api/where.js` | Counts visits without cookies |
| `js/main.js` | Page routing and start-up |
| `style.css` | All styles |
| `lang.js`, `ur.js`, `ur.css` | Urdu, loaded only when somebody chooses it |
| `sw.js` | Weak connections and phone alerts |

## Run it on your computer

    npx serve .

## Before you push

- Changed a script or a style? Raise the version number in `index.html`, `lang.js`, `sw.js` and `js/data.js`, or phones will keep the old file.
- Added English text? Add the Urdu for it in `ur.js`.
- Showing something a person typed? Put it through `esc()` first.
- Format with `npx prettier --write js/*.js style.css ur.css sw.js`.

Found a security problem? Please write to the address in `/.well-known/security.txt` instead of opening an issue.
