/** "Jën" and "jen" should find the same dish, so both sides of a search go through this. */
export const searchText = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/** The words in some text, without punctuation. */
export const wordsIn = (text) => searchText(text).match(/[\p{L}\p{N}]+/gu) ?? [];
