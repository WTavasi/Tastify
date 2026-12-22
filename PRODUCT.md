# Product

Who Tastify is for, what it does and what must stay true. How it looks is in [DESIGN.md](DESIGN.md), and why choices were made is in [the decisions](docs/decisions/README.md).

## Purpose

Tastify is a place to explore the world's food. Visitors find a dish, learn where it comes from, compare the different ways people make it, and follow links to full recipes and videos.

It is also a portfolio piece that shows a complete web application: server, API, database and plain JavaScript in the browser, without a front-end framework.

## Who uses it, and how

| Visitor wants to | What they do |
| --- | --- |
| Discover something new | Scans the stalls on the homepage and opens a dish |
| Explore a place | Opens a region, then a country, then a dish |
| See how one idea changes around the world | Opens a family, such as rice, and compares its dishes |
| Compare ways of making one dish | Opens jollof rice and compares the Ghanaian and Nigerian variations |
| Find a dish they know | Types its name, a country or a family into search |
| Use what's in the kitchen | Types ingredients, such as "rice, beef, onions" |
| Narrow the choices | Filters by region, dietary need or cooking time |
| Cook it | Reads the ingredients and summary, then opens the full recipe or plays the video |
| Come back to it | Saves the dish as a favourite in that browser |
| Try something unplanned | Presses "Surprise me" |

## What must stay true

1. **Dishes come first.** A dish has a story, variations and recipes. It is never just one recipe.
2. **The world's food is treated evenly**, including cuisines that recipe sites often miss.
3. **Origins are described, not judged.** Sharing an origin is never a verdict on who made a dish first.
4. **Quality, speed and simple navigation** matter more than the number of features.
5. **Credit is always given** to recipe authors and photographers. Full steps stay on the author's own site.
6. **Everything on the site is true.** No invented reviews, partners, "trending" lists or visitor numbers.
7. **Visitors are not tracked.** Recent searches and favourites stay in their own browser.

## Version one

- About 60 checked dishes covering every region, each with at least two recipes
- Browsing by region, country and family, plus search, filters and "Surprise me"
- Dish pages that compare variations side by side
- Favourites saved in the visitor's own browser
- Privacy notice, terms of use, copyright notice and photo credits

What is finished and what comes next is in the [roadmap](docs/roadmap.md).

## Not in version one

- Accounts, sign-up and login
- Uploading recipes, voting, ratings and comments
- Newsletters, testimonials or partner claims
- Adverts, analytics or tracking
- An admin page
- A world map, which may come later only if it does not slow the site down
