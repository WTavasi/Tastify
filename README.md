# Tastify

**A global food discovery platform: explore dishes from every corner of the world, then jump straight to the recipes, videos and preparation methods behind them.**

Tastify started as a coursework project for *Internet Application Programming* and is being grown into a fuller showcase of client-side web development. It is built deliberately with **vanilla HTML, CSS and JavaScript** (no frameworks), so the code itself demonstrates the underlying web platform concepts: DOM manipulation, events, asynchronous data fetching, modules and state.

> **Status:** 🚧 In active development. The static landing, recipes and authentication pages are in place; the discovery features below are on the roadmap.

---

## Table of Contents

- [Features](#features)
- [Concepts Demonstrated](#concepts-demonstrated)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Author](#author)

---

## Features

### Current
- Responsive landing page with hero section, recipe categories, testimonials, partner organisations and newsletter sign-up
- Recipes page shell with shared navigation and footer
- Sign-up and log-in pages

### Planned
- 🌍 **Discover by cuisine and region:** browse dishes from around the world by country, region or cuisine
- 🔎 **Search and filters:** by ingredient, dish name, dietary preference and preparation time
- 📖 **Recipe detail views:** ingredients, step-by-step methods and links to the original source
- ▶️ **Video tutorials:** embedded preparation videos where available
- ❤️ **Favourites:** save dishes locally and pick up where you left off

## Concepts Demonstrated

| Area | Where it shows up |
| --- | --- |
| Semantic HTML & accessibility | Page structure, landmark elements, `alt` text, form labelling |
| Modular CSS | Stylesheets split into base, layout and page-specific partials (`css/`) |
| ES Modules | `<script type="module">` entry point with feature modules under `js/` |
| DOM manipulation | Querying, creating and updating elements; rendering lists from data |
| Events | Delegation, form handling and validation, keyboard interaction |
| Asynchronous JavaScript | `fetch`, `async`/`await` and error handling against public recipe APIs |
| Client-side state & storage | `localStorage` for favourites and preferences |
| Progressive enhancement | Pages remain usable before and without JavaScript-driven features |

*(Rows beyond the module entry point and modular CSS describe work in progress; see the [Roadmap](#roadmap).)*

## Tech Stack

- **HTML5**
- **CSS3**: Flexbox, Grid, transitions
- **JavaScript (ES2020+)**: native ES modules, no build step
- **Planned data sources**: public recipe APIs (e.g. [TheMealDB](https://www.themealdb.com/api.php)) and embedded video

## Project Structure

```
Tastify/
├── index.html                  # Landing page (site entry point)
├── pages/                      # Secondary pages
│   ├── recipes.html
│   ├── register.html
│   └── login.html
├── css/
│   ├── main.css                # Stylesheet entry point (@imports the partials below)
│   ├── base.css                # Reset, typography, links, buttons, form controls
│   ├── layout.css              # Container, navigation bar, footer
│   └── pages/                  # Page-specific styles
│       ├── home.css
│       └── auth.css
├── js/
│   ├── main.js                 # JavaScript entry point (ES module)
│   ├── api/                    # Data fetching (external APIs, local JSON)
│   ├── components/             # Reusable UI pieces that render to the DOM
│   └── utils/                  # Small, pure helper functions
├── data/                       # Static/local JSON data (e.g. cuisines, regions)
├── assets/
│   ├── icons/                  # Logo, avatar, social media icons
│   └── images/
│       ├── hero/               # Large background images
│       ├── categories/         # Recipe category thumbnails
│       ├── partners/           # Partner organisation logos
│       └── illustrations/
├── .editorconfig               # Shared editor formatting rules
├── .gitattributes              # Line-ending normalisation
├── .gitignore
└── README.md
```

**Conventions**
- File and folder names are `lowercase-kebab-case`.
- Paths always use forward slashes (`/`) so they work on every OS and web server.
- Each page links only `css/main.css` and `js/main.js`; new styles and scripts are added as partials/modules and imported from those entry points.

## Getting Started

No build tools or dependencies are needed, just a browser and a local web server. A server is required, not just opening the file, because ES modules and `fetch` don't work over `file://`.

1. **Clone the repository**

   ```bash
   git clone https://github.com/WTavasi/Tastify.git
   ```

   ```bash
   cd Tastify
   ```

2. **Start a local server** (pick one)

   ```bash
   python3 -m http.server 8000
   ```

   ```bash
   npx serve .
   ```

   Or use the **Live Server** extension in VS Code.

3. **Open** <http://localhost:8000> in your browser.

## Roadmap

- [x] Static landing page, recipes shell and authentication pages
- [x] Repository restructure: modular CSS, ES module entry point, organised assets
- [ ] Shared header/footer rendered from a single JS component
- [ ] Integrate a public recipe API and render results dynamically
- [ ] Browse by cuisine / region with a world-food discovery view
- [ ] Search with debounced input and filters
- [ ] Recipe detail view with ingredients, method, source link and embedded video
- [ ] Favourites persisted in `localStorage`
- [ ] Client-side form validation for sign-up, log-in and newsletter
- [ ] Responsive/mobile navigation and accessibility audit
- [ ] Deploy to GitHub Pages

## Contributing

This is primarily a personal portfolio project, but suggestions and issues are welcome. Feel free to open an issue or a pull request.

## Author

**Wyclef Tavasi**: [GitHub @WTavasi](https://github.com/WTavasi)
