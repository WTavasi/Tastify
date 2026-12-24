# Roadmap

Each step ends with something that works and can be looked at.

| Step | What it covers | Status |
| --- | --- | --- |
| 1. Rice, start to finish | Four dishes with real content, database, API, pages and tests | Done, with a [test version](https://tastify-liard.vercel.app) on Vercel |
| 2. Exploring | Regions, countries, families, search, filters, "Surprise me" and favourites | Done |
| 3. Content | About 60 dishes, starting with the least-covered regions | 53 so far, in 14 families, with at least one for every region |
| 4. Launch | Legal pages, accessibility and speed checks, logo and domain | Not started |

## Still open

| Question | Needed by |
| --- | --- |
| Does TheMealDB's free use cover a public site? | Before importing its data |
| Which domain, and a neutral contact address on it? | Launch |
| What does the new logo look like? | Launch |

## Planned for launch

- A weekly check of all outside links, so a recipe going offline is noticed
- A limit on repeated API requests
- A privacy notice that also explains the basic logs a hosting company keeps
- A manual keyboard and screen reader check
- Removing the `noindex` header from `vercel.json`, which keeps the test version out of search engines
- Main content visible within 2.5 seconds on a slow mobile connection. On the test version, the main photo takes about 1.4 seconds on a dish page, 3.6 on the list of dishes and 6 on the homepage
- Homepage photos that are always ready before their stall slides into view. On the test version, one was sometimes late when skipping quickly between regions

## Later

Accounts, uploaded recipes, voting, favourites across devices, and a world map. Accounts and uploads need moderation rules, a database that can be written to, and a fresh look at privacy and security.
