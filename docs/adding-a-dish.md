# Adding a dish

1. Copy a file in `backend/content/dishes/` and give it the dish's address as its name, such as `pilau.json`.
2. Fill in the dish, its story and sources, its variations and at least two recipes.
   - `related` holds dishes you would suggest yourself, each with a `why`. "You may like" fills up to four from shared families, places and ingredients.
3. Add its photo to `frontend/public/images/dishes/` as WebP files. The homepage stall uses the wide ones, cropped close to the food.
   - Follow [Food images](../DESIGN.md#food-images): from above wherever possible, and compared with others first.
   - If the best photo is not from above, add `"fromAbove": false` to it. Homepage stalls then prefer another dish. The ones shown now are chosen by name in [`pages/index.js`](../backend/src/pages/index.js).
   - A dish with no trustworthy photo has `"photo": null` and shows a plain circle.
   - Squares: `pilau-160.webp`, `pilau-480.webp` and `pilau-800.webp`
   - Wide, three across for every two down: `pilau-wide-640.webp`, `pilau-wide-800.webp` and `pilau-wide-1200.webp`. Phones get the 800 one, so keep it under about 70 KB
4. Run `npm run build`. It lists anything missing or misspelt.
5. Open the dish and read it as a visitor would.

## Rules

- A dish needs a sourced story and at least two recipes.
- Every recipe links to its source. List the ingredients and summarise the method in your own words. Full steps appear only for recipes we wrote ourselves.
- Every ingredient line must include an ingredient from `backend/content/ingredients.json`. Add new ones there, with other names under `also` and a wider kind under `isA`.
- Dietary labels belong to a recipe, not a dish. Vegan also counts as vegetarian, pescatarian and dairy-free, so those need no labels of their own.
- A raw fish dish says that citrus does not cook it, and that it has to be very fresh.
- Every photo needs a licence that allows our use, and a visible credit. [DESIGN.md](../DESIGN.md#food-images) says how to choose one.
- Imported data is only a starting point. A person checks each dish before it is published.
- TheMealDB is credited wherever its data is used.

The build checks these rules where a computer can. Sources, licences and wording need a person.
