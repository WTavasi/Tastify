const KEY = 'recent-searches';
const LIMIT = 4;

/** Kept only in this browser. Storage can be full or switched off, and search must still work. */
export function recentSearches() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved)
      ? saved.filter((each) => typeof each === 'string').slice(0, LIMIT)
      : [];
  } catch {
    return [];
  }
}

const save = (searches) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(searches));
  } catch {
    // Nothing to do: recent searches are a convenience.
  }
};

export function rememberSearch(text) {
  const search = text?.trim();
  if (!search) return;
  const others = recentSearches().filter((each) => each.toLowerCase() !== search.toLowerCase());
  save([search, ...others].slice(0, LIMIT));
}

export const forgetSearches = () => save([]);
