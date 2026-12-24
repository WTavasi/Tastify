import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadContent } from '../database/content.js';
import { writeDatabase } from '../database/write-database.js';
import { openCatalogue } from '../src/catalogue.js';

const DISHES = ['biryani', 'jollof-rice', 'paella', 'pilau'];

/** A small catalogue that stays the same as real dishes are added, so tests can name exact results. */
export function fourDishes() {
  const content = loadContent('backend/content');
  const folder = mkdtempSync(join(tmpdir(), 'four-dishes-'));
  process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, 'catalogue.db');
  const isKept = ({ slug }) => DISHES.includes(slug);
  const dishes = content.dishes
    .filter(isKept)
    .map((dish) => ({ ...dish, related: dish.related.filter(isKept) }));
  writeDatabase({ ...content, dishes }, file);
  return openCatalogue(file);
}
