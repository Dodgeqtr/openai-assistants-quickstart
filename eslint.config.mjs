import { defineConfig, globalIgnores } from 'eslint/config';
import next from '@next/eslint-plugin-next';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

// Next's framework plugin with current, compatible TypeScript and Hook rules.
// The full Next preset still includes plugins restricted to retired ESLint 9.
export default defineConfig([
  ...tseslint.configs.recommended,
  { ...next.configs['core-web-vitals'], files: ['app/**/*.{ts,tsx}'] },
  { ...reactHooks.configs.flat.recommended, files: ['app/**/*.{ts,tsx}'] },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
