import { Router } from 'express';
import { InvalidFilter, readFilters, readSearch } from './filters.js';

const fail = (response, status, code, message) =>
  response.status(status).json({ error: { code, message } });

export const tooManyRequests = (response) =>
  fail(
    response,
    429,
    'TOO_MANY_REQUESTS',
    'That was a lot of requests. Please try again in a minute.',
  );

export function createApi(catalogue, search) {
  const api = Router();

  api.get('/dishes', (request, response) => {
    response.json(search.find(readFilters(request.query, catalogue)));
  });
  api.get('/suggestions', (request, response) => {
    response.json({ data: search.suggest(readSearch(request.query)) });
  });
  api.get('/regions', (request, response) => {
    response.json({ data: catalogue.regions });
  });
  api.get('/regions/:slug', (request, response) => {
    const data = catalogue.getRegion(request.params.slug);
    if (!data) return fail(response, 404, 'REGION_NOT_FOUND', "We couldn't find that region.");
    response.json({ data });
  });
  api.get('/countries/:slug', (request, response) => {
    const country = catalogue.getCountry(request.params.slug);
    if (!country) return fail(response, 404, 'COUNTRY_NOT_FOUND', "We couldn't find that country.");
    const { slug, name } = country.region;
    response.json({ data: { ...country, region: { slug, name } } });
  });
  api.get('/dishes/:slug', (request, response) => {
    const data = catalogue.getDish(request.params.slug);
    if (!data) return fail(response, 404, 'DISH_NOT_FOUND', "We couldn't find that dish.");
    response.json({ data });
  });
  api.get('/families', (request, response) => {
    response.json({ data: catalogue.families });
  });
  api.get('/families/:slug', (request, response) => {
    const data = catalogue.getFamily(request.params.slug);
    if (!data) return fail(response, 404, 'FAMILY_NOT_FOUND', "We couldn't find that family.");
    response.json({ data });
  });

  api.use((request, response) =>
    fail(response, 404, 'NOT_FOUND', "We couldn't find that address."),
  );
  api.use((error, request, response, next) => {
    if (error instanceof InvalidFilter) return fail(response, 400, 'INVALID_FILTER', error.message);
    console.error(error);
    fail(response, 500, 'SERVER_ERROR', 'Something went wrong on our side. Please try again.');
  });
  return api;
}
