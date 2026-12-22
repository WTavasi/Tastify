/** Lists of words kept only in this browser. Storage can be full, switched off or edited by hand. */
export function readList(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved.filter((each) => typeof each === 'string') : [];
  } catch {
    return [];
  }
}

/** Gives false when the browser would not keep the list. */
export function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
