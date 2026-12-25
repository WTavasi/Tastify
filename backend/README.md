# Backend

The server, the content and the database. It sends every page and answers the API.

| Folder or file | What it does |
| --- | --- |
| [`content/`](content) | Dishes, regions, countries, families and ingredients, as text files |
| [`database/content.js`](database/content.js) | The rules every dish must follow |
| [`database/schema.sql`](database/schema.sql) | The tables and the full-text index |
| [`database/build.js`](database/build.js) | Checks the content, then builds `build/catalogue.db` |
| [`database/write-database.js`](database/write-database.js) | Writes the content into a database file |
| [`src/index.js`](src/index.js) | Starts the server |
| [`src/app.js`](src/app.js) | Addresses, security headers, caching and errors |
| [`src/api.js`](src/api.js) | The JSON API ([reference](../docs/api.md)) |
| [`src/filters.js`](src/filters.js) | Checks everything that arrives in an address |
| [`src/catalogue.js`](src/catalogue.js) | Every database query |
| [`src/search/`](src/search) | Reading a search, finding matches, suggestions and spelling help |
| [`src/pages/`](src/pages) | Page templates, and the `html` function that escapes text |
| [`src/sitemap.js`](src/sitemap.js) | The sitemap and `robots.txt` for search engines |
| [`src/site-address.js`](src/site-address.js) | The site's own address, for link previews and the sitemap |
| [`src/request-limit.js`](src/request-limit.js) | Limits how many requests one visitor can make in a minute |
| [`scripts/check-links.js`](scripts/check-links.js) | Visits every outside link and lists the broken ones |
| [`tests/`](tests) | Content, search, API and page tests |

To add a dish, see [Adding a dish](../docs/adding-a-dish.md).
