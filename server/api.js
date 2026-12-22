import { Router } from 'express';
import { InvalidFilter, readFilters } from './filters.js';

const fail = (response, status, code, message) => response.status(status).json({ error: { code, message } });

export function createApi(catalogue) {
  const api = Router();

  api.get('/dishes', (request, response) => {
    response.json(catalogue.listDishes(readFilters(request.query, catalogue)));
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

  api.use((request, response) => fail(response, 404, 'NOT_FOUND', "We couldn't find that address."));
  api.use((error, request, response, next) => {
    if (error instanceof InvalidFilter) return fail(response, 400, 'INVALID_FILTER', error.message);
    console.error(error);
    fail(response, 500, 'SERVER_ERROR', 'Something went wrong on our side. Please try again.');
  });
  return api;
}
