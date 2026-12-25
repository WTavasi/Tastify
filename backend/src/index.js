import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openCatalogue } from './catalogue.js';

const file = fileURLToPath(new URL('../../build/catalogue.db', import.meta.url));
const port = process.env.PORT ?? 3000;
const app = createApp(openCatalogue(file), {
  requestsPerMinute: Number(process.env.REQUESTS_PER_MINUTE ?? 300),
  behindProxy: Boolean(process.env.VERCEL),
});
app.listen(port, () => {
  console.log(`Tastify is running at http://localhost:${port}`);
});
