import { createApp } from './app.js';
import { openCatalogue } from './catalogue.js';

const port = process.env.PORT ?? 3000;
createApp(openCatalogue('build/catalogue.db')).listen(port, () => {
  console.log(`Tastify is running at http://localhost:${port}`);
});
