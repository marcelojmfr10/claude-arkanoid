import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: {
      sourceType: 'module',
      globals: globals.browser,
    },
  },
  {
    // Still a classic script whose top-level names are used by other files.
    // Remove this block once the file has exports.
    files: [ 'assets/spritesheet.js' ],
    languageOptions: { sourceType: 'script' },
    rules: { 'no-unused-vars': [ 'error', { vars: 'local' } ] },
  },
];
