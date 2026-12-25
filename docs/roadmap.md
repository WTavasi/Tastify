# Roadmap

Each step ends with something that works and can be looked at.

| Step | What it covers | Status |
| --- | --- | --- |
| 1. Rice, start to finish | Four dishes with real content, database, API, pages and tests | Done, with a [test version](https://tastify-liard.vercel.app) on Vercel |
| 2. Exploring | Regions, countries, families, search, filters, "Surprise me" and favourites | Done |
| 3. Content | About 60 dishes, starting with the least-covered regions | Done, with 60 dishes in 14 families and at least one for every region |
| 4. Launch | Legal pages, accessibility and speed checks, logo and domain | Started. The privacy, terms and copyright pages are written |

## Still open

| Question | Needed by |
| --- | --- |
| Does TheMealDB's free use cover a public site? | Before importing its data |
| Which domain, and a neutral contact address on it? | Launch |
| What does the new logo look like? | Launch |

## Planned for launch

- A weekly check of all outside links, so a recipe going offline is noticed
- A limit on repeated API requests
- A private way to get in touch, to replace the GitHub link on the privacy, terms and copyright pages
- A manual keyboard and screen reader check
- Removing the `noindex` header from `vercel.json`, which keeps the test version out of search engines
- A little more speed on the homepage. On a simulated slow phone connection, the live site's main photo takes 2.1 to 3.1 seconds. The goal is 2.5

## Later

Accounts, uploaded recipes, voting, favourites across devices, and a world map. Accounts and uploads need moderation rules, a database that can be written to, and a fresh look at privacy and security.
