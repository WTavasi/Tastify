# Roadmap

Each step ends with something that works and can be looked at.

| Step | What it covers | Status |
| --- | --- | --- |
| 1. Rice, start to finish | Four dishes with real content, database, API, pages and tests | Done, except putting the test version on Vercel, which is ready to do |
| 2. Exploring | Regions, countries, families, search, filters, "Surprise me" and favourites | Done |
| 3. Content | About 60 dishes, starting with the least-covered regions | 53 so far, in 14 families, with at least one for every region |
| 4. Launch | Legal pages, accessibility and speed checks, logo and domain | Not started |

## Still open

| Question | Needed by |
| --- | --- |
| Does TheMealDB's free use cover a public site? | Before importing its data |
| Does the site run on Vercel itself as it does in Vercel's build on a laptop? | Test version |
| Which domain, and a neutral contact address on it? | Launch |
| What does the new logo look like? | Launch |

## Planned for launch

- A weekly check of all outside links, so a recipe going offline is noticed
- A limit on repeated API requests
- A privacy notice that also explains the basic logs a hosting company keeps
- A manual keyboard and screen reader check
- Removing the `noindex` header from `vercel.json`, which keeps the test version out of search engines
- Main content visible within 2.5 seconds on a typical mobile connection

## Later

Accounts, uploaded recipes, voting, favourites across devices, and a world map. Accounts and uploads need moderation rules, a database that can be written to, and a fresh look at privacy and security.
