# Tastify design

Status: approved 22 December 2026

Tastify is a place to explore the world's food. Visitors find a dish, learn where it comes from, compare the different ways people make it, and follow links to full recipes and videos.

Words with a specific meaning here (dish, variation, recipe, family, related dish, origin, region) are defined in the [glossary](../GLOSSARY.md). Larger technical choices are explained in [docs/adr](adr/).

## 1. Goals

1. Be a real, usable website that is also a strong portfolio piece.
2. Put quality, speed and simple navigation ahead of the number of features.
3. Treat the world's food evenly, including cuisines that recipe sites often miss.
4. Show solid web programming: server, API, database, and plain JavaScript in the browser without a framework.

### Version one

- About 60 checked dishes covering every region, each with at least two recipes
- Browsing by region, country and family, plus search, filters and "Surprise me"
- Dish pages that compare variations side by side
- Favourites saved in the visitor's own browser
- Privacy notice, terms of use, copyright notice and photo credits

### Not in version one

- Accounts, sign-up and login (the current pages are removed)
- Uploading recipes, voting and comments
- A newsletter, testimonials or partner claims
- Adverts, analytics or tracking
- An admin page
- A world map, which may be added later only if it does not slow the site down

## 2. Who uses it and how

| Visitor wants to | What they do |
| --- | --- |
| Discover something new | Scans the stalls on the homepage, or presses "Surprise me", and opens a dish |
| Explore a place | Opens a region, then a country, then a dish |
| See how one idea changes around the world | Opens a family, such as rice, and compares its dishes |
| Compare ways of making one dish | Opens jollof rice and compares the Ghanaian and Nigerian variations |
| Find a dish they know | Types its name, a country or a family into search |
| Use what's in the kitchen | Types ingredients, such as "rice, beef, onions", and sees which dishes use them |
| Narrow the choices | Filters by region, family, dietary need or cooking time |
| Cook it | Reads the ingredients and summary, then opens the full recipe or plays the video |
| Come back to it | Saves the dish as a favourite on that device |

## 3. Pages

| Page | Address | Contents, in order |
| --- | --- | --- |
| Home | `/` | Heading, region stalls, one featured family compared side by side |
| Regions | `/regions` | Regions with their countries |
| Region | `/regions/africa` | Region name on its colour, countries, dishes |
| Country | `/countries/kenya` | Country name on its region's colour, dishes |
| Families | `/families` and `/families/rice` | What the dishes share, then a side-by-side comparison |
| Dish | `/dishes/jollof-rice` | Photo, name and origins; short story; variations side by side; recipes and videos; related dishes and families |
| Explore | `/dishes` | Search results and filters |
| Favourites | `/favourites` | Dishes saved in this browser |
| Legal | `/privacy`, `/terms`, `/credits` | Plain-language text |
| Not found | any other address | What happened, with search and links to the regions |

The header has the Tastify name, search, Regions, Families, Surprise me and Favourites. Search is in the same place on every page; on phones it has its own row. The footer has copyright, the legal links and photo credits, which open in a panel over the page. The panel's link also works as an ordinary page.

On the homepage each stall is a region. Its name opens the region and its plate opens the dish. "Surprise me" changes the dishes on the plates.

An origin is described in words and never presented as a verdict on who made a dish first.

### Search

One search bar looks across dish names, other names, countries, regions, families, variations, recipes and their authors, ingredients and stories. A match in a name counts most and a match in a story counts least.

- **Suggestions** appear after a 200ms pause, grouped into dishes, ingredients, places and more (families, dietary labels and cooking times).
- **Several ingredients**, such as "rice, beef, onions", find dishes with one recipe that uses them all. Below them, close matches say what each one lacks.
- **Everyday wording** works for cooking time and dietary needs, such as "45-minute meals" or "gluten free". "Quick" means 45 minutes or less. The page says how it understood the search.
- **Before typing**, the bar offers recent searches and a few ideas we chose. We never call them popular or trending, because we do not track visitors.
- **When nothing matches**, the page offers a likely spelling, a way to clear filters and three dishes to try.
- **Keyboard:** `/` or Cmd/Ctrl+K moves to search, the arrow keys choose a suggestion, Enter opens it and Escape closes the list.
- **Addresses** hold the whole search, for example `/dishes?q=pilau&maxMinutes=45`, so results can be shared, bookmarked and gone back to.

Results can be filtered by cooking time, dietary label and region, and sorted by best match, quickest or A to Z. Filters are a column on desktop and a drawer over the page on phones. Ratings are left out until visitors can give them.

## 4. How the system works

```mermaid
flowchart LR
  F[Dish files in the repo] --> V[Checks]
  V --> D[(SQLite catalogue)]
  D --> S[Node.js and Express]
  S -->|finished pages| B[Browser]
  S -->|JSON API| B
  B --> L[(Favourites in the browser)]
```

1. Each dish is a text file in the repo. A build step checks the files and creates the database from them.
2. The server reads the database and sends finished pages, so content appears quickly and works without JavaScript.
3. JavaScript then adds live search, filters without a page reload, "Surprise me", favourites and click-to-play video, using the API.

The catalogue only changes when the site is deployed, so pages and API responses can be cached.

| Part | Choice |
| --- | --- |
| Server | Node.js with Express |
| Database | SQLite, opened read-only ([why](adr/0002-sqlite-for-the-catalogue.md)) |
| Page templates | Small JavaScript template functions that escape all text by default |
| Browser | Plain HTML, CSS and JavaScript modules |

### Folders

```
content/          dishes, regions, countries, families and ingredients as text files
server/           Express app, page templates, API routes, database queries
public/           css, js, fonts and images sent to the browser
scripts/          content checks and database build
tests/            API, content and browser tests
docs/             this document and decision records
```

## 5. Data

```mermaid
erDiagram
  REGION ||--o{ COUNTRY : contains
  COUNTRY }o--o{ DISH : "is an origin of"
  FAMILY }o--o{ DISH : groups
  DISH ||--o{ VARIATION : has
  DISH ||--|{ RECIPE : has
  VARIATION |o--o{ RECIPE : "made by"
  DISH }o--o{ DISH : "related to"
  DISH ||--o| PHOTO : shows
  RECIPE ||--|{ INGREDIENT : uses
```

| Thing | Main fields |
| --- | --- |
| Dish | name, other names, one-line description, story, story sources, origins (none or more), families |
| Variation | name, where it is made, how it is cooked, main flavours, what makes it different |
| Recipe | title, author, source link, video link, total time, difficulty, method summary, dietary labels, ingredients in metric units |
| Photo | file, description, author, licence, source link, what we changed |

### Content rules

- A dish needs a sourced story and at least two recipes.
- Every recipe links to its source. We list the ingredients and summarise the method in our own words. Full steps appear only for recipes we wrote ourselves.
- Every ingredient line must include an ingredient from `content/ingredients.json`, so searching by ingredient stays reliable.
- Dietary labels belong to a recipe, not a dish. They are a guide, and the page tells people to check the full recipe.
- Every photo has a licence that allows our use, and visible credit.
- Imported data is a starting point. A person checks each dish before it is published.
- TheMealDB is credited wherever its data is used.

The build stops if a dish breaks these rules. Links are checked when a dish changes, and all links are checked weekly, so another site going offline does not block unrelated work.

## 6. API

The API is read-only, returns JSON and lives under `/api/v1`.

| Request | Returns |
| --- | --- |
| `GET /dishes` | A page of dishes. Filters: `q`, `region`, `country`, `family`, `diet` (can repeat), `maxMinutes`, `sort`, `page`, `pageSize`. A search also returns `closest`, `understood` and `correction` |
| `GET /suggestions` | Grouped suggestions for `q` |
| `GET /dishes/:slug` | One dish with variations, recipes, photo and related dishes |
| `GET /regions` and `/regions/:slug` | Regions, or one with its countries |
| `GET /countries/:slug` | One country with its region and dishes |
| `GET /families` and `/families/:slug` | Families, or one with its dishes |
| `GET /surprise` | One random dish for each region |

Lists always have the same shape:

```json
{ "data": [], "pagination": { "page": 1, "pageSize": 20, "totalItems": 60, "totalPages": 3 } }
```

So do errors:

```json
{ "error": { "code": "DISH_NOT_FOUND", "message": "We couldn't find that dish." } }
```

An invalid filter returns 400, an unknown address 404, and an unexpected fault 500 with no internal details. `pageSize` has a maximum of 50. A dish matches ingredient, dietary and time filters when one of its recipes meets them all.

## 7. Look and feel

The direction is a **street market**: bold stalls of colour with food on them, surrounded by plenty of white. It should feel lively and still be easy to read at a glance.

### Colour

Colour means place. Each region has one colour, used on its stall and its pages, and always shown with the region's name. Colours are not taken from national flags.

| Region | Colour | Text on it |
| --- | --- | --- |
| Africa | `#1E7A4C` | White |
| The Americas | `#C32F1E` | White |
| South Asia | `#F5B51B` | `#22180F` |
| East and Southeast Asia | `#2A3F93` | White |
| Europe | `#A8245A` | White |
| West and Central Asia | `#0B6673` | White |
| Oceania | `#5B3A8E` | White |

Everything else is white, with a faint texture, and `#22180F` text. Buttons and form borders use the same dark colour.

### Type

Bricolage Grotesque throughout, served from our own site: extra bold for headings, regular for reading and semi-bold for labels. Body text is at least 17px, and lines stay under about 75 characters.

### Food images

- Every dish photo sits in a circle, like a plate.
- Choose photos taken from directly above. A high angle is the second choice, and side-on photos are avoided.
- Crop close to the plate so the food fills the circle, with few props or hands in view.
- Photos can come from anywhere that clearly allows our use, such as Unsplash or Creative Commons. A photo found through a general web search is not enough. Read the photographer's description to confirm it shows the right dish.
- In the homepage stalls the circle sits low, with roughly its bottom third hidden below the edge of the stall. It rises slightly when pointed at or reached by keyboard.
- Elsewhere the whole circle is shown.
- When there is no trustworthy photo, the circle is a plain colour with the dish's name. Never show a different food instead.

### Background

White areas have an extremely faint texture of small flecks, like market wrapping paper. It should go unnoticed unless someone looks for it. It never appears on the coloured stalls or behind form fields, and it must not affect how easily text can be read.

### Layout

- Design for phones first, and give desktop the same care because it is expected to be the main way people visit.
- On desktop the stalls are columns. On phones they stack as full-width bands.
- Comparisons are columns on desktop. On phones they stack, with the same facts in the same order.
- **Nothing jumps.** Opening, searching or refreshing something never moves the rest of the page. Search results and photo credits open over the page, and space for images is reserved before they load.
- One spacing scale, one corner size for controls, and square edges for stalls.

### Movement

Movement only answers something a visitor does, such as a plate rising slightly when pointed at. It is switched off for people who ask their device for less motion.

### Writing

Plain, friendly and specific. Buttons say what they do. Empty results suggest what to try next. British spelling and metric units.

### What we avoid

- Pop-ups, banners and anything that looks like an advert
- Video or sound that plays by itself
- Endless rows of identical cards
- Long life stories before the food
- Decorative animation, gradients and shadows
- Flags or stereotypes standing in for a culture
- Vague marketing claims, or anything on the site that is not true
- Small all-capital labels above headings
- Links that go nowhere

## 8. Quality

| Area | Target |
| --- | --- |
| Speed | Main content visible within 2.5 seconds on a typical mobile connection |
| Images | Modern formats, sized for the screen; those further down load as needed |
| Accessibility | WCAG 2.2 level AA; everything works by keyboard and screen reader |
| Resilience | Browsing and search work without JavaScript |
| Browsers | Current versions of Chrome, Safari, Firefox and Edge |

### Testing

- **Content:** every rule in section 5
- **API:** filters, page limits, missing dishes and invalid requests
- **Browser:** explore a region, search, filter, compare variations, save a favourite, and play a video, on phone and desktop sizes
- **Accessibility:** automatic checks on every page type, plus a manual keyboard check before release

Tests run on every push to GitHub.

### Security

- Treat all input as untrusted: check it, use prepared database queries, and escape it on the page.
- Treat imported recipe data the same way. Only `https` links are accepted.
- Send security headers, including a content security policy, and limit repeated API requests.
- Keep secrets out of the repo, and check dependencies for known problems.

### Privacy

- No accounts, analytics or tracking cookies. Favourites and recent searches never leave the visitor's browser, and recent searches can be cleared from the search bar.
- Videos show a still image and connect to YouTube only when played.
- The privacy notice explains this, including the basic logs a hosting company keeps.

## 9. Hosting

Two free options were compared. The app stays a standard Express app so it can move between them.

| | Vercel | Render |
| --- | --- | --- |
| When nobody visits | Can start slowly after quiet periods; pages can be cached near visitors | Sleeps after 15 minutes, so the next visitor waits |
| Files | Read-only, which suits our catalogue | Changes are lost on restart, which also suits it |
| Later accounts and uploads | Need a separate database | Need a paid plan or a separate database |

**Decision: Vercel**, because it suits a small, read-only, non-commercial site and avoids Render's 15-minute sleep. In step 1 we test that the database file works there and confirm the free plan's rules cover this site. If the site ever becomes commercial, we review the plan.

Sources: [Render free plan](https://render.com/docs/free), [Vercel runtimes](https://vercel.com/docs/functions/runtimes), [Express on Vercel](https://vercel.com/docs/frameworks/backend/express).

## 10. Build order

1. **Rice, start to finish.** Pilau, biryani, jollof rice and paella with real content, database, API, pages and tests. Remove the login pages and untrue homepage claims, update the README, and put a test version on Vercel.
2. **Exploring.** Regions, countries, families, search, filters, "Surprise me" and favourites.
3. **Content.** Grow to about 60 dishes, starting with the least-covered regions.
4. **Launch.** Legal pages, accessibility and speed checks, logo, and domain.

Each step ends with something that works and can be looked at.

### Later

Accounts, uploaded recipes, voting, favourites across devices, and the world map. Accounts and uploads need moderation rules, a database that can be written to, and a fresh look at privacy and security.

## 11. Still open

| Question | Needed by |
| --- | --- |
| How do seven stalls fit neatly on desktop? The prototype has five. | Step 2 |
| Does TheMealDB's free use cover a public site? | Before importing its data |
| Which domain, and a neutral contact address on it? | Launch |
| What does the new logo look like? | Launch |
