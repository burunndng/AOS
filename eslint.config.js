import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

const LUCIDE_MESSAGE =
  'Lucide icons are banned in AuraOS. Use SacredGeometryIcons (components/visualizations/SacredGeometryIcons) or SacredNavIcons (components/shared/SacredNavIcons) instead.';

export default [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'coverage/**',
      'android/**',
      'WebApp/**',
      'public/**',
      '.kimi/**',
      '.dual-graph/**',
    ],
  },
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs,cjs}'],
    linterOptions: {
      reportUnusedDisableDirectives: 'off',
    },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      'react-hooks': reactHooks,
    },
    rules: {
      // Existing UI files still contain the legacy icon imports. Keep the
      // migration visible without making the first lint run unusable; use
      // `lint:strict` once the legacy inventory reaches zero.
      'no-restricted-imports': [
        'warn',
        {
          paths: [{ name: 'lucide-react', message: LUCIDE_MESSAGE }],
          patterns: [{ group: ['lucide-react/*'], message: LUCIDE_MESSAGE }],
        },
      ],
    },
  },
];
