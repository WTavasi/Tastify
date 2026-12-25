import express from 'express';
import { createApi, tooManyRequests } from './api.js';
import { PUBLIC } from './asset-version.js';
import { InvalidFilter, readFilters } from './filters.js';
import * as pages from './pages/index.js';
import { requestLimit } from './request-limit.js';
import { robots, sitemap } from './sitemap.js';
import { createSearch } from './search/index.js';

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

/** `behindProxy` is only for hosts that write the visitor's address themselves, as Vercel does. */
export function createApp(catalogue, { requestsPerMinute = 300, behindProxy = false } = {}) {
  const search = createSearch(catalogue);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', behindProxy);
  app.use((request, response, next) => {
    response.set(SECURITY_HEADERS);
    next();
  });
  // Browsers check styles and scripts for changes every time. Photos and fonts rarely change.
  app.use(['/css', '/js'], (request, response, next) => {
    response.set('Cache-Control', 'no-cache');
    next();
  });
  app.use(['/fonts', '/images'], (request, response, next) => {
    response.set('Cache-Control', 'public, max-age=86400');
    next();
  });
  app.use(express.static(PUBLIC, { index: false, cacheControl: false }));

  // The catalogue only changes when the site is deployed, so shared caches may keep pages.
  app.use((request, response, next) => {
    response.set('Cache-Control', 'public, max-age=0, s-maxage=86400, must-revalidate');
    next();
  });
  // Searches cost the most work. The API and the list of dishes share one count.
  app.use(
    ['/api/v1', '/dishes'],
    requestLimit(requestsPerMinute, (request, response) =>
      request.baseUrl === '/api/v1'
        ? tooManyRequests(response)
        : response.send(pages.tooManyRequests()),
    ),
  );
  app.use('/api/v1', createApi(catalogue, search));

  app.get('/', (request, response) => response.send(pages.home(catalogue)));
  app.get('/dishes', (request, response) => {
    const filters = readFilters(request.query, catalogue);
    response.send(pages.dishes({ filters, results: search.find(filters), catalogue }));
  });
  app.get('/surprise', (request, response) => {
    const slug = catalogue.surprise(String(request.query.after ?? ''));
    response.set('Cache-Control', 'no-store');
    response.redirect(slug ? `/dishes/${slug}` : '/dishes');
  });
  app.get('/favourites', (request, response) => response.send(pages.favourites(catalogue)));
  app.get('/regions', (request, response) => response.send(pages.regions(catalogue)));
  app.get('/regions/:slug', (request, response, next) => {
    const region = catalogue.getRegion(request.params.slug);
    region ? response.send(pages.region(region)) : next();
  });
  app.get('/countries/:slug', (request, response, next) => {
    const country = catalogue.getCountry(request.params.slug);
    country ? response.send(pages.country(country)) : next();
  });
  app.get('/families', (request, response) => response.send(pages.families(catalogue.families)));
  app.get('/dishes/:slug', (request, response, next) => {
    const dish = catalogue.getDish(request.params.slug);
    dish ? response.send(pages.dish(dish)) : next();
  });
  app.get('/families/:slug', (request, response, next) => {
    const family = catalogue.getFamily(request.params.slug);
    family ? response.send(pages.family(family)) : next();
  });
  app.get('/credits', (request, response) =>
    response.send(pages.credits(catalogue.photoCredits())),
  );

  app.get('/robots.txt', (request, response) => response.type('text').send(robots));
  app.get('/sitemap.xml', (request, response) =>
    response.type('application/xml').send(sitemap(catalogue)),
  );
  app.get('/about', (request, response) => response.send(pages.about()));
  app.get('/privacy', (request, response) => response.send(pages.privacy()));
  app.get('/terms', (request, response) => response.send(pages.terms()));
  app.get('/copyright', (request, response) => response.send(pages.copyright()));

  app.use((request, response) => response.status(404).send(pages.notFound()));
  app.use((error, request, response, next) => {
    response.set('Cache-Control', 'no-store');
    if (error instanceof InvalidFilter)
      return response.status(400).send(pages.badSearch(error.message));
    // Express marks faults caused by the request itself, such as a malformed address.
    if (error.status >= 400 && error.status < 500)
      return response.status(404).send(pages.notFound());
    console.error(error);
    response.status(500).send(pages.fault());
  });
  return app;
}
