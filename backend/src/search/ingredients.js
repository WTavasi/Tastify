import { wordsIn } from './text.js';

const forms = (phrase) => [
  phrase,
  `${phrase}s`,
  phrase.replace(/s$/, ''),
  phrase.replace(/es$/, ''),
];

/**
 * Makes a function that spots known ingredients in text and returns their slugs, plus whatever text was left.
 * Longer names win, so "beef stock" is stock and not beef.
 */
export function ingredientFinder(ingredients) {
  const known = new Map();
  for (const { slug, name, also = [] } of ingredients) {
    for (const phrase of [name, ...also]) {
      for (const form of forms(wordsIn(phrase).join(' ')))
        if (!known.has(form)) known.set(form, slug);
    }
  }
  const phrases = [...known.keys()].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(?<= )(?:${phrases.join('|')})(?= )`, 'g');

  return (text) => {
    const found = new Set();
    const rest = ` ${wordsIn(text).join(' ')} `.replace(pattern, (phrase) => {
      found.add(known.get(phrase));
      return '';
    });
    return { found: [...found], rest: wordsIn(rest) };
  };
}
