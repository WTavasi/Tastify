---
name: Tastify
description: A street market of the world's food. Bold stalls of colour, food up close and plenty of white.
colors:
  ink: "#22180F"
  paper: "#FFFFFF"
  hint: "#6B6157"
  highlight: "#F5B51B"
  africa: "#1E7A4C"
  americas: "#C32F1E"
  south-asia: "#F5B51B"
  east-and-southeast-asia: "#2A3F93"
  europe: "#A8245A"
  west-and-central-asia: "#0B6673"
  oceania: "#5B3A8E"
typography:
  fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
  title: { fontSize: "clamp(2.75rem, 6vw, 5.5rem)", fontWeight: 800 }
  heading: { fontSize: "1.75rem", fontWeight: 800 }
  body: { fontSize: "1.0625rem", fontWeight: 400, lineHeight: 1.55 }
  label: { fontSize: "1.0625rem", fontWeight: 600 }
shape:
  corner: "6px"
  border: "2px solid ink"
---

# Design

The visual system: colour, type, photos, layout and what to avoid. The styles themselves are in [main.css](frontend/public/css/main.css).

The direction is a **street market**: bold stalls of colour with food on them, surrounded by plenty of white. It should feel lively and still be easy to read at a glance.

## Principles

Tastify follows Apple's [design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles), adapted to a website about food. It keeps its own look and does not copy Apple's.

| Principle | What it means here |
| --- | --- |
| Purpose | Dishes come first. A feature that does not help someone explore food is left out |
| Agency | Visitors choose their own way in, the back button always works, and filters are easy to clear |
| Responsibility | No tracking. Videos contact YouTube only when played, and dietary labels say they are only a guide |
| Familiarity | Search, filters and links behave as people expect, and the same way on every page |
| Flexibility | Mouse, touch, keyboard and screen reader all work, on phones and desktops, with or without JavaScript |
| Simplicity | Few words, a clear order and nothing that does not earn its place |
| Craft | Edges line up, nothing jumps, and every control is tested |
| Delight | The food and the market colours give the site its character, and never get in the way |

From Apple's detailed guidance:

- Every button, and every link outside a sentence, is at least 44 by 44 pixels.
- Everything pressed shows it at once.
- Anything done by swiping or dragging can also be done with a button.
- Movement has a reason, can be stopped, and is never the only way to learn something.
- Colour is never the only signal.

## Colour

Colour means place. Each region has one colour, used on its stall and its pages, and always shown with the region's name. A family tile takes the colour of the dish in its photo, and names both. Colours are not taken from national flags.

| Region | Colour | Text on it |
| --- | --- | --- |
| Africa | `#1E7A4C` | White |
| The Americas | `#C32F1E` | White |
| South Asia | `#F5B51B` | `#22180F` |
| East and Southeast Asia | `#2A3F93` | White |
| Europe | `#A8245A` | White |
| West and Central Asia | `#0B6673` | White |
| Oceania | `#5B3A8E` | White |

Everything else is white, with a faint texture, and `#22180F` text. Buttons and form borders use the same dark colour. The one shared accent is the South Asia yellow, used to highlight the search bar and the chosen suggestion, always together with a dark outline.

## Type

Bricolage Grotesque throughout, served from our own site: extra bold for headings, regular for reading and semi-bold for labels. Body text is at least 17px, and lines stay under about 75 characters.

## Search bar

- One joined piece: the border and the highlight go round the whole bar, never round one part of it.
- From left to right: search icon, what you type, a `/` hint on desktop, and the Search button inside the border.
- On the homepage it is centred under the heading, with four ideas to try. On every other page the same bar sits in the header.
- Suggestions open over the page, the same width as the bar, in groups divided by a thin line.
- On phones it takes the full width and the `/` hint is left out.

## Food images

- A dish photo sits in a whole circle, like a plate.
- Choose photos taken from directly above. A high angle is the second choice, and only when it is well lit, sharp and appealing. Side-on photos are avoided.
- The photo must show what makes the dish itself, with its main parts in view. A pretty photo that leaves them out is not used.
- Compare several photos for every dish before choosing, from more than one library. Try each one as a circle and as a wide stall photo.
- Crop close to the plate so the food fills the circle, with few props or hands in view.
- Photos can come from anywhere that clearly allows our use, such as Pexels, Unsplash or Creative Commons. A photo found through a general web search is not enough. Read the photographer's description to confirm it shows the right dish.
- The homepage stalls are the exception. Their photos are wide and fill the shopfront's window from edge to edge.
- When there is no trustworthy photo, the circle is a plain colour with the dish's name. Never show a different food instead.

## Background

White areas have an extremely faint texture of small flecks, like market wrapping paper. It should go unnoticed unless someone looks for it. It never appears on the coloured stalls or behind form fields, and it must not affect how easily text can be read.

## Layout

- Design for phones first, and give desktop the same care because it is expected to be the main way people visit.
- Comparisons are columns on desktop. On phones they stack, with the same facts in the same order.
- **Nothing jumps.** Opening, searching or refreshing something never moves the rest of the page. Search results and photo credits open over the page, and space for images is reserved before they load.
- One spacing scale, one corner size for controls, and square edges for stalls.

## Stalls

The homepage stalls stand in one row, like shopfronts on a market street.

- Each has its region's colour and words above, and a window on the food below, meeting in a straight edge.
- The stall in the middle is open wide. Its neighbours are narrower, so there is always more to see on both sides.
- As a stall opens, one line about its dish fades in. The space for it is always kept.
- On phones the open stall takes most of the screen, with a sliver of its neighbours on each side.
- Controls sit centred underneath: back, one dot for each region, next, and pause. On phones the dots are left out once there are more than five regions.

## Movement

Movement helps people see what is there, or answers something they did. It is never only decoration.

- The stalls are the one thing that keeps moving by itself. They travel from left to right at a steady, slow pace, about eight seconds for each region.
- They slow to a stop when pointed at, and wait while someone uses the keyboard on them or types in the search bar. They gather pace again afterwards.
- People can drag, swipe, use the arrow keys, or press Pause.
- A stall changes its dish only while it moves by itself, and only when it is as far from view as it can get. Moving the stalls by hand never changes them, so people can go back to what they just saw.
- A family tile on the homepage shows more of its dishes while pointed at. On phones it does so twice as it reaches the middle of the screen, then rests. The colour changes with the dish's region.
- Plates behave like plates: they turn into place as they scroll in, and turn a little when pointed at.
- They start paused for people who ask their device for less motion, and other movement is switched off.

## Writing

Plain, friendly and specific. Buttons say what they do. Empty results suggest what to try next. British spelling and metric units.

## What we avoid

- Pop-ups, banners and anything that looks like an advert
- Video or sound that plays by itself
- Endless rows of identical cards
- Long life stories before the food
- Movement with no purpose, gradients and shadows
- Flags or stereotypes standing in for a culture
- Vague marketing claims, or anything on the site that is not true
- Small all-capital labels above headings
- Links that go nowhere
