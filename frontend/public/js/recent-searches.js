import { readList, writeList } from './stored-list.js';

const KEY = 'recent-searches';
const LIMIT = 4;

export const recentSearches = () => readList(KEY).slice(0, LIMIT);

// Nothing is said if saving fails: recent searches are a convenience.
export function rememberSearch(text) {
  const search = text?.trim();
  if (!search) return;
  const others = recentSearches().filter((each) => each.toLowerCase() !== search.toLowerCase());
  writeList(KEY, [search, ...others].slice(0, LIMIT));
}

export const forgetSearches = () => writeList(KEY, []);
