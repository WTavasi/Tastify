import { checkContent, loadContent } from './content.js';
import { writeDatabase } from './write-database.js';

const OUTPUT = 'build/catalogue.db';
const content = loadContent('backend/content');

const problems = checkContent(content);
if (problems.length) {
  console.error(`The catalogue was not built. Please fix:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

writeDatabase(content, OUTPUT);
console.log(`Built ${OUTPUT} with ${content.dishes.length} dishes.`);
