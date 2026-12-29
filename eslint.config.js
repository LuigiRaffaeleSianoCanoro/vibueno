import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      '**/node_modules/**',
      'hosted/public/_worker.js',
      'hosted/public/approval-app.js',
      'hosted/bundled-templates.mjs',
      'hosted/.wrangler/**',
      '**/.wrangler/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['hosted/client/**/*.js'],
    languageOptions: {
      globals: { ...globals.browser },
    },
  },
];
