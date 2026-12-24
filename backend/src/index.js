import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openCatalogue } from './catalogue.js';

const file = fileURLToPath(new URL('../../build/catalogue.db', import.meta.url));
const port = process.env.PORT ?? 3000;
createApp(openCatalogue(file)).listen(port, () => {
  console.log(`Tastify is running at http://localhost:${port}`);
});
