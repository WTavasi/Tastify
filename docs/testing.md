# Testing

```bash
npm test
npm run test:browser
```

GitHub runs both on every push and pull request, along with the lint and layout checks and a check for known problems in dependencies.

Every Monday, GitHub also visits each outside link and emails the repository's owner if a recipe, source, photo or video has gone. Some sites refuse automatic visits, so those are listed separately and need checking by hand. GitHub pauses the weekly check after 60 days without changes to the repository, and it can be switched back on in the **Actions** tab.

## Results

Measured on 24 and 25 December 2026, with 60 dishes, on a MacBook.

| Check | Result |
| --- | --- |
| Content, search, API and page tests | 156 passed |
| Browser tests, at desktop and phone sizes | 136 passed |
| Automatic accessibility checks (WCAG 2.2 AA rules in axe) | No problems found on 35 addresses at both sizes |
| Time to answer a search or suggestion request | About 4 to 7 ms, with the browser and server on the same computer |
| Homepage download, before compression | 982 KB on desktop and 634 KB on a phone, mostly photos |
| Main photo on a phone, on a simulated slow connection | On the live site, about 2.3 seconds on the homepage, 1.6 on a dish page and 2.1 on the list of dishes (middle of three tries) |
| JavaScript on the homepage, before compression | 28 KB |
| Moving stalls | 60 frames a second, including with the processor slowed to a quarter of its speed |

## What is covered

| Tests | What they check |
| --- | --- |
| [Content](../backend/tests/content.test.js) | Each content rule catches a dish that breaks it |
| [Catalogue](../backend/tests/catalogue.test.js) | Every region has a dish, every dish can be found by name, dietary labels, and every link inside the site |
| [Suggestions](../backend/tests/suggestions.test.js) | "You may like" ranks matches sensibly, gives a reason for each and never repeats a dish |
| [Vercel](../backend/tests/vercel.test.js) | Vercel finds the public files and sends them with the same headers as the app |
| [Request limit](../backend/tests/request-limit.test.js) | Too many requests are refused, visitors are counted separately, and the count starts again |
| [Outside links](../backend/tests/check-links.test.js) | Broken, working and unclear answers are told apart |
| [Sharing](../backend/tests/sharing.test.js) | Every page in the sitemap opens and has a preview picture, and searches stay out of search engines |
| [Search](../backend/tests/search.test.js) | Ingredients, times, dietary needs, close matches, spelling and suggestions |
| [Site](../backend/tests/site.test.js) | Every page and API request, bad input, security headers and caching |
| [Browser](../frontend/tests/site.spec.js) | Search by keyboard, filters and the back button, the moving stalls and tiles, favourites, narrow phones, credits, videos, keyboard use, high contrast mode, and use without JavaScript |

The search and site tests use a [fixed set of four dishes](../backend/tests/four-dishes.js), so they stay the same as the catalogue grows. The table's other tests use the real one.

Opening suggestions, filters, credits or a video is also checked to move nothing else on the page.

## What the tests do not show

- Speed on a real phone. The slow connection is simulated, at 1.6 megabits a second with a processor four times slower
- Browsers other than Chrome
- A person using a screen reader. The names and announcements it would use are checked, but nobody has yet listened to the whole site with one
- Playing a real YouTube video. The tests use a stand-in
- Whether outside recipe links still work today. The weekly check does that
