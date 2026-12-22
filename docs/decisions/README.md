# Decisions

Choices that are not obvious from the code, with the reasoning, so they can be changed on purpose rather than by accident.

| Decision | In short |
| --- | --- |
| [Our own dish catalogue](own-dish-catalogue.md) | Recipe APIs are built around single recipes, and miss many cuisines |
| [SQLite for the catalogue](sqlite-for-the-catalogue.md) | A small, read-only catalogue does not need a separate database server |
| [Pages made on the server](pages-made-on-the-server.md) | Content appears quickly and works without JavaScript |
| [One search bar, and no popularity claims](one-search-bar.md) | One place to look for everything, without tracking visitors |
| [Vercel for hosting](vercel-for-hosting.md) | Suits a small, read-only, non-commercial site |
