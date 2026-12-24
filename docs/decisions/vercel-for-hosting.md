# Vercel for hosting

Two free options were compared. Tastify stays a standard Express app, so it can move between them.

| | Vercel | Render |
| --- | --- | --- |
| When nobody visits | Can start slowly after quiet periods; pages can be cached near visitors | Sleeps after 15 minutes, so the next visitor waits |
| Files | Read-only, which suits our catalogue | Changes are lost on restart, which also suits it |
| Later accounts and uploads | Need a separate database | Need a paid plan or a separate database |

We chose Vercel because it suits a small, read-only, non-commercial site and avoids Render's 15-minute sleep.

## Consequences

The free plan is for personal, non-commercial use, which covers Tastify: it earns nothing and has no adverts. It allows about 100 GB of downloads and a million page or API requests a month. A site that goes over can be paused. If Tastify ever becomes commercial, we review the plan.

Vercel fixes where a few things live:

- It looks for the app in the main folder, so [`server.js`](../../server.js) is there and only starts the real one.
- It serves photos, styles and scripts itself, from a folder called `public`. Ours is a link to `frontend/public`.
- Those files skip Express, so [`vercel.json`](../../vercel.json) repeats their headers. A test checks that the two match.

Vercel's own build was run on a laptop in December 2026. The database file is included, and the browser tests pass on the result with its files set to read-only.

The [test version](https://tastify-liard.vercel.app) went online the same month. The database works there, every dish page opens, and 114 of the 115 browser tests passed against it. The other found a homepage photo that arrived late. Phones now get smaller photos, and the page fetches the rest of the stalls as soon as it has loaded. From South Africa, a page already saved nearby starts to arrive in about a quarter of a second, and any other in about half a second.

Sources: [Render free plan](https://render.com/docs/free), [Vercel runtimes](https://vercel.com/docs/functions/runtimes), [Express on Vercel](https://vercel.com/docs/frameworks/backend/express), [Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines), [Vercel terms](https://vercel.com/legal/terms).
