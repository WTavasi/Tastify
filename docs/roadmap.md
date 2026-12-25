# Roadmap

Each step ends with something that works and can be looked at.

| Step | What it covers | Status |
| --- | --- | --- |
| 1. Rice, start to finish | Four dishes with real content, database, API, pages and tests | Done, with a [test version](https://tastify-liard.vercel.app) on Vercel |
| 2. Exploring | Regions, countries, families, search, filters, "Surprise me" and favourites | Done |
| 3. Content | About 60 dishes, starting with the least-covered regions | Done, with 60 dishes in 14 families and at least one for every region |
| 4. Launch | Legal pages, accessibility and speed checks, logo and domain | Started. The privacy, terms and copyright pages, the request limit and the weekly link check are done |

## Still open

| Question | Needed by |
| --- | --- |
| Does TheMealDB's free use cover a public site? | Before importing its data |
| Which domain, and a neutral contact address on it? | Launch |
| What does the new logo look like? | Launch |

## Planned for launch

- A private way to get in touch, to replace the GitHub link on the privacy, terms and copyright pages
- A person listening to the site with a screen reader. Keyboard use, names and announcements have been checked
- Removing the `noindex` header from `vercel.json`, which keeps the test version out of search engines
- Changing the address in `backend/src/site-address.js` once there is a domain, which updates link previews and the sitemap

## Later

Accounts, uploaded recipes, voting, favourites across devices, and a world map. Accounts and uploads need moderation rules, a database that can be written to, and a fresh look at privacy and security.
