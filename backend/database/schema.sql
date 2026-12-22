CREATE TABLE region (slug TEXT PRIMARY KEY, name TEXT NOT NULL, position INTEGER NOT NULL) STRICT;
CREATE TABLE country (slug TEXT PRIMARY KEY, name TEXT NOT NULL, region TEXT NOT NULL REFERENCES region) STRICT;
CREATE TABLE family (slug TEXT PRIMARY KEY, name TEXT NOT NULL, headline TEXT NOT NULL, intro TEXT NOT NULL) STRICT;

CREATE TABLE dish (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  other_names TEXT NOT NULL,   -- JSON list
  summary TEXT NOT NULL,
  facts TEXT NOT NULL,         -- JSON object
  story TEXT NOT NULL,         -- JSON list of paragraphs
  photo TEXT                   -- JSON object, or null when there is no trustworthy photo
) STRICT;

CREATE TABLE dish_country (dish TEXT NOT NULL REFERENCES dish, country TEXT NOT NULL REFERENCES country, position INTEGER NOT NULL, PRIMARY KEY (dish, country)) STRICT;
CREATE TABLE dish_family (dish TEXT NOT NULL REFERENCES dish, family TEXT NOT NULL REFERENCES family, PRIMARY KEY (dish, family)) STRICT;
CREATE TABLE related_dish (dish TEXT NOT NULL REFERENCES dish, related TEXT NOT NULL REFERENCES dish, why TEXT NOT NULL, PRIMARY KEY (dish, related)) STRICT;
CREATE TABLE story_source (dish TEXT NOT NULL REFERENCES dish, title TEXT NOT NULL, url TEXT NOT NULL) STRICT;

CREATE TABLE variation (
  dish TEXT NOT NULL REFERENCES dish, slug TEXT NOT NULL, name TEXT NOT NULL, place TEXT NOT NULL,
  cooked TEXT NOT NULL, tastes TEXT NOT NULL, difference TEXT NOT NULL,
  PRIMARY KEY (dish, slug)
) STRICT;

CREATE TABLE recipe (
  id INTEGER PRIMARY KEY, dish TEXT NOT NULL REFERENCES dish, variation TEXT,
  title TEXT NOT NULL, author TEXT NOT NULL, url TEXT NOT NULL, video TEXT,
  minutes INTEGER, time_note TEXT, serves TEXT NOT NULL, difficulty TEXT NOT NULL, summary TEXT NOT NULL,
  FOREIGN KEY (dish, variation) REFERENCES variation (dish, slug)
) STRICT;
CREATE TABLE recipe_diet (recipe INTEGER NOT NULL REFERENCES recipe, diet TEXT NOT NULL, PRIMARY KEY (recipe, diet)) STRICT;
CREATE TABLE ingredient (recipe INTEGER NOT NULL REFERENCES recipe, position INTEGER NOT NULL, amount TEXT NOT NULL, item TEXT NOT NULL, PRIMARY KEY (recipe, position)) STRICT;

-- Known ingredients, so "basmati" and "long-grain rice" can both be found as rice
CREATE TABLE known_ingredient (
  slug TEXT PRIMARY KEY, name TEXT NOT NULL, also TEXT NOT NULL, -- JSON list
  is_a TEXT REFERENCES known_ingredient, basic INTEGER NOT NULL  -- 1 for water, salt and oil, which are never suggested
) STRICT;
CREATE TABLE recipe_ingredient (recipe INTEGER NOT NULL REFERENCES recipe, ingredient TEXT NOT NULL REFERENCES known_ingredient, PRIMARY KEY (recipe, ingredient)) STRICT;

-- Everything a visitor might type about a dish. Column order matches the weights in server/catalogue.js.
CREATE VIRTUAL TABLE dish_index USING fts5(
  dish UNINDEXED, name, other_names, places, families, recipes, ingredients, story,
  tokenize = 'unicode61 remove_diacritics 2'
);

CREATE INDEX recipe_by_dish ON recipe (dish);
CREATE INDEX dish_country_by_country ON dish_country (country);
CREATE INDEX dish_family_by_family ON dish_family (family);
