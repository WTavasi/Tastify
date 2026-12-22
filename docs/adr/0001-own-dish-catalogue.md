# Keep our own dish catalogue instead of calling a recipe API live

Tastify is organised around dishes, each with several recipes, but public recipe APIs are organised around single recipes. The free source we tested, TheMealDB, also covers few African cuisines and labels countries inconsistently. So we will keep our own catalogue in our own database, filled from cleaned imported data and dishes we write up ourselves, and serve it through our own API.

## Considered Options

- **Call TheMealDB directly from the browser**: simplest, but has no concept of a dish with several recipes and leaves the coverage gaps unfixed.
- **Only hand-written dishes**: best quality, but too slow to reach a useful size.

## Consequences

TheMealDB's [terms](https://www.themealdb.com/terms_of_use.php) (last updated 1 July 2025 or 7 January 2025, the date format is ambiguous) allow copying and modifying content returned by its official API endpoints, and ask for credit. They describe free use as being for development projects, and separately require permission for third-party content. Before launch we must confirm that a public website is covered, and treat recipe text and photos that came from other sites with care.
