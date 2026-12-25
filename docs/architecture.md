# Architecture

How the parts that are not obvious actually work.

## Folders

```
backend/
  content/     dishes, regions, countries, families and ingredients, as text files
  database/    content checks, table definitions and the build step
  src/         Express app, API, catalogue queries
    search/    reading what was typed, suggestions and spelling help
    pages/     page templates
  tests/       content, search, API and page tests
frontend/
  public/      styles, browser JavaScript, font and photos
  scripts/     retakes the pictures used in these documents
  tests/       browser and accessibility tests
docs/          these documents
server.js      where Vercel starts the app
vercel.json    Vercel's settings
public         a link to frontend/public, for Vercel
```

`backend` and `frontend` are one app with one `package.json`, started by one command.

## Data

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

[`catalogue.js`](../backend/src/catalogue.js) is the only file that knows how dishes are stored. Everything it returns is plain data.

## Search

1. **Reading.** [`read-query.js`](../backend/src/search/read-query.js) takes out times and dietary needs, then recognises ingredients. The longest name wins, so "basmati rice" is one ingredient, not two. Anything left is looked up as words.
2. **Matching.** Words go to SQLite's full-text index. A match in a dish's name counts most and a match in its story counts least. Accents are ignored.
3. **One recipe must fit.** Ingredients, dietary needs and time are checked together against each recipe. A dish with one quick recipe and another with beef is not a quick beef dish.
4. **Close matches.** For two or more ingredients, dishes that use at least half of them are shown with what they lack.
5. **Spelling.** When nothing matches, unknown words are compared with every known name.

In the browser, [`search-bar.js`](../frontend/public/js/search-bar.js) waits for a 200ms pause, cancels any older request and shows the groups. It follows the standard combobox pattern, so screen readers announce the list and the chosen suggestion.

## Filters without a page reload

[`live-filters.js`](../frontend/public/js/live-filters.js) asks the server for the same page the form would have opened and swaps in its results. There is one template for results, and the page works the same without JavaScript. The address is updated each time, so the back button and shared links work.

## Caching

- **Styles and scripts:** the page links to them with a code made from their contents, and browsers check them every time. A new page can never be shown with an old stylesheet.
- **Photos and fonts:** kept for a day.
- **Pages and API responses:** a shared cache may keep them until the next deployment. Browsers always check for a newer copy.

## Sharing and search engines

- Each page names its own address, and carries the title, text and photo that chat and social apps show for a link. A dish shows its own photo, a region, country or family shows its first dish, and other pages show a picture of the homepage.
- `/sitemap.xml` lists every page worth finding, and is made from the catalogue. Searches, favourites and error pages ask search engines to leave them out.
- Recipes are not marked up as recipes for search engines, because the full recipes belong to other sites.
- The site's address is kept in one file, [`site-address.js`](../backend/src/site-address.js).

## Security and privacy

- Page templates escape all text unless it was made by another template.
- Database queries are prepared, and filters are checked against known values first.
- A content security policy allows scripts and styles only from Tastify itself, and frames only from YouTube's privacy-enhanced player.
- Unexpected errors are logged on the server and never shown to visitors.
- One visitor can make 300 API requests and dish searches a minute. Vercel may run several copies of the server, and each keeps its own count, so this softens misuse but is not a firm ceiling. Pages from the shared cache are not counted.
- There are no accounts, cookies or analytics.
