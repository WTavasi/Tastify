export const DIETS = ['vegetarian', 'vegan', 'pescatarian', 'dairy-free', 'gluten-free'];

/** Labels that also satisfy another one: a vegan recipe suits a vegetarian, and has no dairy. */
const COVERED_BY = {
  vegetarian: ['vegan'],
  pescatarian: ['vegetarian', 'vegan'],
  'dairy-free': ['vegan'],
};
export const suits = (diet) => [diet, ...(COVERED_BY[diet] ?? [])];
