# Tastify

**Explore the world's food, one dish at a time.** Find a dish, learn where it comes from, compare the different ways people make it, then follow links to full recipes and videos.

**Visit the site: [tastify-liard.vercel.app](https://tastify-liard.vercel.app)**

![The Tastify homepage, with search and a stall for each region](docs/images/home.jpg)

Tastify began as coursework for *Internet Application Programming*. It is now a small, complete web application built with Node.js, SQLite and plain JavaScript, with no front-end framework.

> **Test version.** 60 dishes so far, from every region, in 14 families: rice dishes, rice and beans, rice puddings, maize and cassava staples, flatbreads, stuffed doughs and dumplings, noodle soups, stews, skewers and grills, citrus-cured fish, wok dishes, breakfasts, savoury pies and bakes, and cakes and bakes.

## Results

| Measure | Result |
| --- | --- |
| **Automated tests** | 284 passing: 152 for content, search, API and pages, and 132 in the browser |
| **Accessibility** | No problems found by automatic WCAG 2.2 AA checks, at desktop and phone sizes |
| **Search** | Answered in about 4 to 7 ms on a laptop |
| **JavaScript** | 28 KB on the homepage, and every page but Favourites works without it |

How these were measured, and what they do not show, is in **[docs/testing.md](docs/testing.md)**.

## How it works

```mermaid
flowchart LR
  F[Dish files] --> V[Checks]
  V --> D[(SQLite<br>catalogue)]
  D --> S[Node.js and<br>Express]
  S -->|finished pages| B[Browser]
  S -->|suggestions| B
```

1. **Each dish is a text file** with its story, sources, variations and recipes.
2. **A build step checks every file** and creates the database. It stops if anything is missing.
3. **The server sends finished pages**, so they appear quickly and work without JavaScript.
4. **JavaScript adds the quicker touches**, such as suggestions while typing and live filters.

A fuller explanation: **[docs/overview.md](docs/overview.md)**.

## What visitors see

![Suggestions grouped into dishes, ingredients and more](docs/images/suggestions.jpg)

Search understands dishes, places, ingredients, dietary needs and cooking times. Type "rice, beef, onions" and it finds dishes that use all three, then close matches that say what they lack.

![The Africa page](docs/images/region.jpg)

Each region has its own colour, which follows it to its countries and dishes.

<table>
<tr>
<td align="center"><img src="docs/images/phone-home.jpg" width="190" alt="The homepage on a phone"><br><sub>1. Start with an idea</sub></td>
<td align="center"><img src="docs/images/phone-suggestions.jpg" width="190" alt="Suggestions on a phone"><br><sub>2. Search as you type</sub></td>
<td align="center"><img src="docs/images/phone-filters.jpg" width="190" alt="Filters on a phone"><br><sub>3. Narrow it down</sub></td>
<td align="center"><img src="docs/images/phone-dish.jpg" width="190" alt="A dish on a phone"><br><sub>4. Get to know a dish</sub></td>
</tr>
</table>

## Everything it offers

| Feature | What it does |
| --- | --- |
| **Homepage stalls** | Regions drift past and open in the middle, with new dishes on each lap. Drag, step or pause them |
| **Regions and countries** | Browse from a part of the world to a country to a dish |
| **Families** | Compare dishes built on the same idea, side by side |
| **Dish pages** | A sourced story, variations, recipes and videos |
| **Search** | Suggestions, several ingredients, everyday wording and spelling help |
| **Filters** | Cooking time, dietary needs and region, with addresses that can be shared |
| **Favourites** | Saved in the visitor's own browser, and never sent to the server |
| **Surprise me** | A dish chosen at random, never the same one twice in a row |
| **Keyboard control** | `/` or Cmd/Ctrl + K to search, then arrows, Enter and Escape |
| **Privacy** | No accounts, adverts or tracking. Videos connect to YouTube only when played |
| **API** | Read-only JSON for dishes, regions, countries, families and suggestions |

See them all: **[docs/features.md](docs/features.md)**. Next are more dishes ([roadmap](docs/roadmap.md)).

## What it is built with

| Part | Technology | Folder |
| --- | --- | --- |
| Server and API | Node.js, Express | [`backend/src/`](backend/src) |
| Content and database | JSON files, SQLite with full-text search | [`backend/content/`](backend/content), [`backend/database/`](backend/database) |
| Browser | Plain HTML, CSS and JavaScript modules | [`frontend/public/`](frontend/public) |
| Tests | Node's test runner, Playwright, axe | [`backend/tests/`](backend/tests), [`frontend/tests/`](frontend/tests) |

### What it demonstrates

| Topic | Where |
| --- | --- |
| Accessible combobox, delayed and cancelled requests | [`search-bar.js`](frontend/public/js/search-bar.js) |
| Smooth movement, dragging and swiping, and respecting reduced motion | [`moving-stalls.js`](frontend/public/js/moving-stalls.js) |
| History, shareable addresses and swapping page content | [`live-filters.js`](frontend/public/js/live-filters.js) |
| Local storage, building elements and `<dialog>` | [`favourites.js`](frontend/public/js/favourites.js), [`recent-searches.js`](frontend/public/js/recent-searches.js), [`credits-panel.js`](frontend/public/js/credits-panel.js) |
| Understanding a typed search, and spelling help | [`backend/src/search/`](backend/src/search) |
| REST API design and input checking | [`api.js`](backend/src/api.js), [`filters.js`](backend/src/filters.js) |
| Relational data and prepared queries | [`schema.sql`](backend/database/schema.sql), [`catalogue.js`](backend/src/catalogue.js) |
| Escaping by default and a content security policy | [`html.js`](backend/src/pages/html.js), [`app.js`](backend/src/app.js) |

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
npm install
npm start
```

Then open <http://localhost:3000>. Every command, and help with common problems, is in **[docs/running.md](docs/running.md)**.

## Documentation

| To | Read |
| --- | --- |
| Understand how it works | [Overview](docs/overview.md), [Architecture](docs/architecture.md) |
| See every feature | [Feature tour](docs/features.md) |
| Run it or test it | [Running](docs/running.md), [Testing](docs/testing.md) |
| Add a dish | [Adding a dish](docs/adding-a-dish.md), [Glossary](docs/glossary.md) |
| Call the API | [API reference](docs/api.md) |
| Know why a choice was made | [Decisions](docs/decisions/README.md) |
| Follow the design rules | [DESIGN.md](DESIGN.md) |

The full list is in [docs/README.md](docs/README.md).

## Credits

Recipes belong to the authors linked on each dish page. Photographers and licences are listed on the site's photo credits page and in each dish file. The typeface is [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), under the [SIL Open Font License](frontend/public/fonts/LICENSE.txt).

## Author

**Wyclef Tavasi**: [GitHub @WTavasi](https://github.com/WTavasi)
