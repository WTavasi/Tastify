import { SITE } from './site-address.js';

const PAGES = [
  '/',
  '/dishes',
  '/regions',
  '/families',
  '/about',
  '/credits',
  '/privacy',
  '/terms',
  '/copyright',
];

/** Every page worth finding from a search engine. Places without a dish are left out until they have one. */
export function sitemap(catalogue) {
  const hasDishes = ({ dishCount }) => dishCount > 0;
  const under = (folder, list) => list.map(({ slug }) => `/${folder}/${slug}`);
  const paths = [
    ...PAGES,
    ...under('dishes', catalogue.allCards()),
    ...under('families', catalogue.families),
    ...under('regions', catalogue.regions.filter(hasDishes)),
    ...under('countries', catalogue.countries.filter(hasDishes)),
  ];
  // Slugs hold only letters, numbers and hyphens, so nothing here needs escaping.
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((path) => `<url><loc>${SITE}${path}</loc></url>`),
    '</urlset>',
  ].join('\n');
}

export const robots = `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`;
