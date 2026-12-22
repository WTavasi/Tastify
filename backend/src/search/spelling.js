import { wordsIn } from './text.js';

/** How many letters must be added, removed, changed or swapped to turn one word into another. */
function distance(a, b) {
  let older = [];
  let old = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(old[j] + 1, row[j - 1] + 1, old[j - 1] + change);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        row[j] = Math.min(row[j], older[j - 2] + 1);
    }
    older = old;
    old = row;
  }
  return old[b.length];
}

/** Makes a function that finds the nearest known word, or null when nothing is close enough to be a typing slip. */
export function speller(names) {
  const known = [...new Set(names.flatMap(wordsIn))].filter((word) => word.length > 3);
  return (word) => {
    if (word.length < 4) return null;
    const allowed = word.length < 7 ? 1 : 2;
    const [best] = known
      .filter((each) => Math.abs(each.length - word.length) <= allowed)
      .map((each) => [each, distance(word, each)])
      .filter(([, steps]) => steps <= allowed)
      .sort((a, b) => a[1] - b[1] || Number(b[0][0] === word[0]) - Number(a[0][0] === word[0]));
    return best?.[0] ?? null;
  };
}
