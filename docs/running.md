# Running Tastify

You need [Node.js](https://nodejs.org) 22.13 or newer. The browser tests also need Google Chrome.

## First time

```bash
git clone https://github.com/WTavasi/Tastify.git
cd Tastify
npm install
npm start
```

Then open <http://localhost:3000>.

## Commands

| Command | What it does |
| --- | --- |
| `npm start` | Builds the catalogue and runs the site |
| `npm run dev` | The same, restarting when server files change |
| `npm run build` | Checks the content and builds the database |
| `npm test` | Tests the content, search, API and pages |
| `npm run test:browser` | Tests the site in Chrome at desktop and phone sizes |
| `npm run lint` | Looks for likely mistakes in the code |
| `npm run format` | Tidies the layout of the code |
| `npm run screenshots` | Retakes the pictures used in the documents |

Each commit tidies and checks the files in it.

## When something goes wrong

| Problem | What to do |
| --- | --- |
| "The catalogue was not built" | Fix the problems listed under it, then build again |
| "address already in use" | Something else is using port 3000. Run `PORT=3001 npm start` |
| A content change does not show | Restart, because the catalogue is built only at the start |
