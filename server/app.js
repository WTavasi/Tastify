import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApi } from './api.js';
import { InvalidFilter, readFilters } from './filters.js';
import * as pages from './pages.js';

const PUBLIC = fileURLToPath(new URL('../public', import.meta.url));

const SECURITY_HEADERS = {
  'Content-Security-Policy': [
    "default-src 'self'",
    'frame-src https://www.youtube-nocookie.com',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

export function createApp(catalogue) {
  const app = express();
  app.disable('x-powered-by');
  app.use((request, response, next) => {
    response.set(SECURITY_HEADERS);
    next();
  });
  app.use(express.static(PUBLIC, { index: false, maxAge: '1h' }));

  // The catalogue only changes when the site is deployed, so shared caches may keep pages.
  app.use((request, response, next) => {
    response.set('Cache-Control', 'public, max-age=0, s-maxage=86400, must-revalidate');
    next();
  });
  app.use('/api/v1', createApi(catalogue));

  app.get('/', (request, response) => response.send(pages.home(catalogue)));
  app.get('/dishes', (request, response) => {
    const { q, page } = readFilters(request.query, catalogue);
    response.send(pages.dishes({ q, ...catalogue.listDishes({ q, page }) }));
  });
  app.get('/dishes/:slug', (request, response, next) => {
    const dish = catalogue.getDish(request.params.slug);
    dish ? response.send(pages.dish(dish)) : next();
  });
  app.get('/families/:slug', (request, response, next) => {
    const family = catalogue.getFamily(request.params.slug);
    family ? response.send(pages.family(family)) : next();
  });
  app.get('/credits', (request, response) => response.send(pages.credits(catalogue.photoCredits())));

  app.use((request, response) => response.status(404).send(pages.notFound()));
  app.use((error, request, response, next) => {
    response.set('Cache-Control', 'no-store');
    if (error instanceof InvalidFilter) return response.status(400).send(pages.badSearch(error.message));
    // Express marks faults caused by the request itself, such as a malformed address.
    if (error.status >= 400 && error.status < 500) return response.status(404).send(pages.notFound());
    console.error(error);
    response.status(500).send(pages.fault());
  });
  return app;
}
