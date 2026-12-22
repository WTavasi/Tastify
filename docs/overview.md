# Overview

## From a dish file to a finished page

```mermaid
flowchart LR
  F[Dish files] --> V[Checks]
  V -->|a rule is broken| X[Build stops and<br>lists what to fix]
  V --> D[(SQLite<br>catalogue)]
  D --> S[Node.js and<br>Express]
  S -->|finished pages| B[Browser]
  S -->|JSON API| B
  B --> L[(Recent searches,<br>kept in the browser)]
```

1. **Each dish is a text file** in `backend/content/dishes/`, with its story, sources, variations, recipes and photo credit.
2. **A build step checks every file** and creates one SQLite database. If anything is missing, it stops and lists what to fix.
3. **The server reads the database** and sends finished pages, so content appears quickly and works without JavaScript.
4. **JavaScript then adds the quicker touches:** suggestions while typing, filters without a page reload, credits in a panel and videos that load only when played.

The catalogue changes only when the site is deployed, so the database is opened read-only.

## How a search is understood

Someone types `rice, beef, 45-minute meals`:

1. "45-minute" is read as a time limit.
2. "rice" and "beef" are recognised as ingredients. "Meals" adds nothing, so it is ignored.
3. Tastify looks for dishes with **one recipe** that uses both and takes 45 minutes or less.
4. It says how it understood the search, then shows the matches. Dishes that lack something follow, saying what they lack.

The details are in [Architecture](architecture.md#search).

## The main parts

| Part | Choice | Why |
| --- | --- | --- |
| Server | Node.js with Express | One small app serves pages and API |
| Database | SQLite, read-only | [Nothing extra to run or wait for](decisions/sqlite-for-the-catalogue.md) |
| Pages | JavaScript templates on the server | [Fast, and they work without JavaScript](decisions/pages-made-on-the-server.md) |
| Browser | Plain HTML, CSS and JavaScript modules | No framework or bundler needed |
