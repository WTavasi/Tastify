# Tastify

**Explore the world's food, one dish at a time.** Find a dish, learn where it comes from, compare the different ways people make it, then follow links to full recipes and videos.

Tastify began as coursework for *Internet Application Programming*. It is now a small, complete web application built with Node.js, SQLite and plain JavaScript, with no front-end framework.

> **Status:** in development. The first family, rice, works from start to finish with four dishes: biryani, jollof rice, paella and pilau.

## What works now

- A homepage with a stall for each region that has dishes
- Search by dish, country, region or family, with matches as you type
- Dish pages with a sourced story, variations and recipes side by side
- Videos that connect to YouTube only when you press play
- A read-only JSON API
- Every page works without JavaScript

Next are region and country pages, filters, "Surprise me" and favourites. The full plan is in the [design document](docs/DESIGN.md).

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
git clone https://github.com/WTavasi/Tastify.git
```

```bash
cd Tastify
```

```bash
npm install
```

```bash
npm start
```

Then open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site and restarts when server files change |
| `npm run build` | Checks the content and builds the database |
| `npm test` | Tests the content rules, API and pages |
| `npm run test:browser` | Tests the site in Chrome at desktop and phone sizes, including accessibility |

## How it fits together

Dishes are text files in `content/`. A build step checks them and creates a SQLite database. The server reads it to send finished pages, and JavaScript then adds the quicker touches.

```
content/     dishes, regions, countries and families
scripts/     content checks and database build
server/      Express app, API, page templates and database queries
public/      styles, browser JavaScript, font and photos
tests/       content, API, page and browser tests
docs/        design document and decision records
```

To add a dish, copy a file in `content/dishes/`, add its photo to `public/images/dishes/` at 480 and 800 pixels wide, and run `npm run build`. It lists anything that is missing. The [glossary](GLOSSARY.md) explains words such as variation and family.

## API

| Request | Returns |
| --- | --- |
| `GET /api/v1/dishes` | Dishes, filtered by `q`, `region`, `country`, `family`, `diet` or `maxMinutes`, with `page` and `pageSize` |
| `GET /api/v1/dishes/:slug` | One dish with its variations and recipes |
| `GET /api/v1/families` | All families |
| `GET /api/v1/families/:slug` | One family with its dishes |

## What it demonstrates

| Topic | Where |
| --- | --- |
| DOM building, events and `<dialog>` | `public/js/` |
| `fetch`, debouncing and cancelling old requests | `public/js/live-search.js` |
| Progressive enhancement | Server-made pages in `server/pages.js`, improved by `public/js/` |
| REST API design and input checking | `server/api.js`, `server/filters.js` |
| Relational data and prepared queries | `scripts/schema.sql`, `server/catalogue.js` |
| Escaping by default and a content security policy | `server/html.js`, `server/app.js` |
| Automated testing | `tests/` |

## Credits

Recipes belong to the authors linked on each dish page. Photographers are listed on the site's photo credits page. The typeface is [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), under the SIL Open Font License.

## Author

**Wyclef Tavasi**: [GitHub @WTavasi](https://github.com/WTavasi)
