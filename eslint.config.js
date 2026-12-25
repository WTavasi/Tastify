import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default [
  { ignores: ['build/', 'prototype/', 'playwright-report/', 'test-results/'] },
  js.configs.recommended,
  prettier,
  {
    rules: {
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      // Express recognises an error handler by its four arguments, used or not.
      'no-unused-vars': ['error', { args: 'after-used', argsIgnorePattern: '^next$' }],
    },
  },
  {
    files: ['backend/**', '*.js'],
    languageOptions: { globals: globals.node },
  },
  { files: ['frontend/public/**'], languageOptions: { globals: globals.browser } },
  // Browser tests and pictures run in Node and hand small functions to the page.
  {
    files: ['frontend/tests/**', 'frontend/scripts/**'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
