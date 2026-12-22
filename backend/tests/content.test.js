import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent, checkContent } from '../database/content.js';

const real = loadContent('backend/content');
const broken = (change) => {
  const copy = structuredClone(real);
  change(
    copy.dishes.find((d) => d.slug === 'pilau'),
    copy,
  );
  return checkContent(copy).join('\n');
};

test('the real catalogue follows every rule', () => {
  assert.deepEqual(checkContent(real), []);
});

const rules = [
  ['needs two recipes', (d) => d.recipes.pop(), /pilau: needs at least two recipes/],
  [
    'needs a story',
    (d) => {
      d.story = [];
    },
    /pilau: needs a story/,
  ],
  [
    'needs story sources',
    (d) => {
      d.sources = [];
    },
    /pilau: needs at least one story source/,
  ],
  [
    'accepts only https links',
    (d) => {
      d.recipes[0].url = 'http://example.com';
    },
    /must be an https link/,
  ],
  [
    'rejects script links',
    (d) => {
      d.sources[0].url = 'javascript:alert(1)';
    },
    /must be an https link/,
  ],
  [
    'needs a photo licence',
    (d) => {
      delete d.photo.licence;
    },
    /photo needs licence/,
  ],
  [
    'needs the photo files to exist',
    (d) => {
      d.photo.file = 'missing';
    },
    /photo file missing-160\.webp not found/,
  ],
  [
    'needs known origins',
    (d) => {
      d.origins = ['atlantis'];
    },
    /unknown country "atlantis"/,
  ],
  [
    'needs known families',
    (d) => {
      d.families = ['soups'];
    },
    /unknown family "soups"/,
  ],
  [
    'needs known related dishes',
    (d) => {
      d.related = [{ slug: 'nope', why: 'x' }];
    },
    /unknown related dish "nope"/,
  ],
  [
    'needs known variations',
    (d) => {
      d.recipes[0].variation = 'nope';
    },
    /unknown variation "nope"/,
  ],
  [
    'needs known dietary labels',
    (d) => {
      d.recipes[0].diets = ['keto'];
    },
    /unknown dietary label "keto"/,
  ],
  [
    'needs ingredients',
    (d) => {
      d.recipes[0].ingredients = [];
    },
    /needs ingredients/,
  ],
  [
    'needs known ingredients',
    (d) => {
      d.recipes[0].ingredients = [['1', 'unobtainium']];
    },
    /unknown ingredient "unobtainium"/,
  ],
  [
    'needs a time or a reason',
    (d) => {
      d.recipes[0].minutes = null;
    },
    /needs minutes or a timeNote/,
  ],
  [
    'needs a valid video id',
    (d) => {
      d.recipes[0].video = '"><script>';
    },
    /video must be a YouTube id/,
  ],
  [
    'rejects repeated addresses',
    (d, c) => c.dishes.push(structuredClone(d)),
    /pilau: address is used twice/,
  ],
];
for (const [name, change, message] of rules)
  test(`a dish ${name}`, () => assert.match(broken(change), message));
