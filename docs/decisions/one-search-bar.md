# One search bar, and no popularity claims

One bar searches dishes, ingredients, places, families, recipes and stories. It is at the centre of the homepage and in the header everywhere else, so it is always one step away.

Many recipe sites suggest "trending" searches and sort by rating. We have no accounts and do not track visitors, so we have no honest numbers to show. The bar offers ideas we chose instead, and never calls them popular.

## Considered options

- **Separate searches** for dishes and for ingredients: clearer rules, but visitors have to know which one to use.
- **Showing only dishes with every ingredient**: precise, but with a small catalogue it often finds nothing. Close matches say what they lack instead.

## Consequences

The search has to work out what each word means, so ingredients come from [one checked list](../../backend/content/ingredients.json). "Quick" is set at 45 minutes, which is our choice and can be changed in one place.
