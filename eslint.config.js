import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'test-results/', 'playwright-report/', 'coverage/', 'js/lib/'] },
  js.configs.recommended,
  { languageOptions: { globals: globals.node } },
  { files: ['js/**/*.js', 'prototypes/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['tests/e2e/**/*.js'], languageOptions: { globals: globals.browser } },
];
