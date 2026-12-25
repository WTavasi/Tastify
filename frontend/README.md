# Frontend

Everything sent to the browser. Pages arrive finished from the server, so each script here makes something quicker rather than possible.

| File | What it does |
| --- | --- |
| [`public/css/main.css`](public/css/main.css) | All styles, following [DESIGN.md](../DESIGN.md) |
| [`public/js/main.js`](public/js/main.js) | Starts the modules below |
| [`public/js/family-tiles.js`](public/js/family-tiles.js) | Shows more of a family's dishes in its homepage tile |
| [`public/js/moving-stalls.js`](public/js/moving-stalls.js) | Moves the homepage stalls and changes their dishes out of sight, with dragging, keyboard control and pause |
| [`public/js/search-bar.js`](public/js/search-bar.js) | Suggestions while typing, and keyboard control |
| [`public/js/recent-searches.js`](public/js/recent-searches.js) | Remembers the last few searches in this browser only |
| [`public/js/favourites.js`](public/js/favourites.js) | Saves dishes in this browser and shows them on the Favourites page |
| [`public/js/stored-list.js`](public/js/stored-list.js) | Reads and writes lists in the browser's storage, even when it is full or off |
| [`public/js/live-filters.js`](public/js/live-filters.js) | Updates results and the address without a page reload |
| [`public/js/credits-panel.js`](public/js/credits-panel.js) | Opens photo credits over the page |
| [`public/js/click-to-play.js`](public/js/click-to-play.js) | Connects to YouTube only when a video is played |
| [`public/js/dom.js`](public/js/dom.js) | A small helper for making elements safely |
| [`tests/`](tests) | Browser and accessibility tests, at desktop and phone sizes |
| [`scripts/screenshots.js`](scripts/screenshots.js) | Retakes the pictures used in the documents, and the one shown when the site is shared |

There is no bundler: browsers load these modules as they are.
