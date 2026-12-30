import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'test-results/', 'playwright-report/', 'coverage/', 'prototypes/**/lib/'] },
  js.configs.recommended,
  { languageOptions: { globals: globals.node } },
  // Le jeu : scripts classiques du navigateur, pas des modules.
  { files: ['js/**/*.js'], languageOptions: { sourceType: 'script', globals: globals.browser } },
  { files: ['prototypes/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['tests/e2e/**/*.js'], languageOptions: { globals: globals.browser } },
];
