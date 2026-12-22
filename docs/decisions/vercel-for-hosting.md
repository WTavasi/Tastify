# Vercel for hosting

Two free options were compared. Tastify stays a standard Express app, so it can move between them.

| | Vercel | Render |
| --- | --- | --- |
| When nobody visits | Can start slowly after quiet periods; pages can be cached near visitors | Sleeps after 15 minutes, so the next visitor waits |
| Files | Read-only, which suits our catalogue | Changes are lost on restart, which also suits it |
| Later accounts and uploads | Need a separate database | Need a paid plan or a separate database |

We chose Vercel because it suits a small, read-only, non-commercial site and avoids Render's 15-minute sleep.

## Consequences

Before launch we test that the database file works there and confirm that the free plan's rules cover this site. If Tastify ever becomes commercial, we review the plan.

Sources: [Render free plan](https://render.com/docs/free), [Vercel runtimes](https://vercel.com/docs/functions/runtimes), [Express on Vercel](https://vercel.com/docs/frameworks/backend/express).
