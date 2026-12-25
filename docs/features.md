# Feature tour

## Pages

| Page | Address | What it shows |
| --- | --- | --- |
| Home | `/` | Search, a stall for each region, what Tastify is, food families, and one dish made two ways |
| Regions | `/regions` | Every region with its countries |
| Region | `/regions/africa` | Its countries and dishes |
| Country | `/countries/kenya` | Its dishes |
| Families | `/families`, `/families/rice` | What the dishes share, compared side by side |
| Dish | `/dishes/jollof-rice` | Story, variations, recipes, videos and "You may like" |
| Favourites | `/favourites` | Dishes saved in this browser |
| Surprise me | `/surprise` | Opens a dish chosen at random |
| Search results | `/dishes` | Matches, close matches, filters and sorting |
| Photo credits | `/credits` | Every photographer and licence |
| About | `/about` | What Tastify is, how dishes are chosen and where stories come from |
| Privacy, terms and copyright | `/privacy`, `/terms`, `/copyright` | What happens to visitors' information, what to expect, and who owns what |
| Not found | any other address | What happened, with links to the dishes and regions |

## The market street

![The homepage stalls, with South Asia open in the middle](images/home.jpg)

The homepage stalls move slowly past. Each one opens as it reaches the middle and shows a line about its dish. Each region has four dishes, which take turns out of sight as the stalls move by themselves. They slow to a stop when pointed at, and can be dragged, swiped, stepped through or paused. They start paused for people who ask their device for less motion.

Further down, the food family tiles show more of their dishes while pointed at, and "Same dish, different cooks" sets two versions of a dish side by side, with five dishes to choose from. The chooser is plain HTML and CSS, so it works without JavaScript.

## You may like

Every dish page ends with other dishes to try, each with the reason. Dishes we picked by hand come first. The rest are found from what two dishes share: a family, a country or region, or less common ingredients, such as saffron. Nothing about the visitor is used.

## Search

![Suggestions grouped into dishes, ingredients and more](images/suggestions.jpg)

One bar looks through dish names, places, families, variations, recipes and their authors, ingredients and stories.

- **Suggestions while typing**, grouped into dishes, ingredients, places and more
- **Several ingredients at once**, such as "rice, beef, onions"
- **Everyday wording** for time and dietary needs, such as "45-minute meals" or "gluten free". "Quick" means 45 minutes or less
- **Likely spellings** when nothing matches, such as jollof for "jollff"
- **Recent searches**, kept only in the browser and easy to clear
- **Ideas to try**, chosen by us and never described as popular

| Key | What it does |
| --- | --- |
| `/`, or Cmd/Ctrl + K | Goes to the search bar |
| Up and Down | Choose a suggestion |
| Enter | Opens the chosen suggestion, or searches for what was typed |
| Escape | Closes the suggestions |

## Results

![Results for rice, beef and onions, with close matches below](images/results.jpg)

Full matches come first. Close matches follow and say what each one lacks. Results can be filtered by cooking time, dietary label and region, and sorted by best match, quickest or A to Z.

The address holds the whole search, such as `/dishes?q=pilau&maxMinutes=45`, so results can be shared, bookmarked and gone back to.

<img src="images/phone-filters.jpg" width="260" alt="Filters in a drawer on a phone">

On phones the filters open in a drawer over the page.

## Exploring places

![The Africa page, with its countries and dishes](images/region.jpg)

Each region has its own colour, which follows it on to its countries and dishes. Regions without dishes yet are listed as still to come.

## Dish pages

![The jollof rice page](images/dish.jpg)

A dish page has a short story with its sources, the ways people make it, and recipes side by side. Each recipe lists its ingredients and links to the author's full instructions. Videos connect to YouTube only when played.

## Comparing a family

![Rice dishes compared side by side](images/family.jpg)

The same facts line up across every dish, so differences are easy to spot.

## Favourites

![Two saved dishes on the Favourites page](images/favourites.jpg)

Press Favourite on a dish page to keep it. Favourites stay in that browser, newest first, and open tabs agree with each other. The page arrives with every dish hidden and the browser shows the saved ones, so the server never learns what anyone saved. A dish removed by mistake stays on the page until it is next opened, so it can be put back.

## Surprise me

Opens a dish chosen at random, from the homepage or the end of a dish page. It never gives the same dish twice in a row.

## For everyone

- Every page works by keyboard, and all but Favourites work without JavaScript
- Opening something never moves the rest of the page
- Movement is switched off for people who ask their device for less of it
- No accounts, adverts, analytics or tracking
