# API reference

The API is read-only, returns JSON and lives under `/api/v1`. Try it at <http://localhost:3000/api/v1/dishes> while Tastify is running.

| Request | Returns |
| --- | --- |
| `GET /dishes` | A page of dishes, filtered as below |
| `GET /dishes/:slug` | One dish with its variations, recipes, photo and `related` dishes, each with the reason (`why`) it is suggested |
| `GET /suggestions?q=` | Grouped search suggestions |
| `GET /regions` | All regions |
| `GET /regions/:slug` | One region with its countries and dishes |
| `GET /countries/:slug` | One country with its region and dishes |
| `GET /families` | All families |
| `GET /families/:slug` | One family with its dishes |

## Filters for `/dishes`

| Filter | Value |
| --- | --- |
| `q` | What to search for, up to 80 characters |
| `region`, `country`, `family` | A slug, such as `africa`, `kenya` or `rice` |
| `diet` | A dietary label, such as `gluten-free`. Can be repeated |
| `maxMinutes` | A whole number of minutes |
| `sort` | `relevance` (default), `quickest` or `name` |
| `page`, `pageSize` | Whole numbers. `pageSize` is 20 unless set, and at most 50 |

A dish matches ingredients, dietary labels and time when **one** of its recipes meets them all.

## Answers

Lists of dishes come in pages:

```json
{ "data": [], "pagination": { "page": 1, "pageSize": 20, "totalItems": 4, "totalPages": 1 } }
```

They also include `closest` (near matches, with what each `has` and `lacks`), `understood` (how the search was read) and `correction` (a likely spelling, or `null`).

## Errors

```json
{ "error": { "code": "DISH_NOT_FOUND", "message": "We couldn't find that dish." } }
```

| Status | When |
| --- | --- |
| 400 | A filter is unknown, repeated or out of range |
| 404 | The address or item does not exist |
| 429 | More than 300 requests in a minute from one address. `Retry-After` says how many seconds to wait |
| 500 | Something unexpected went wrong. No internal details are given |
