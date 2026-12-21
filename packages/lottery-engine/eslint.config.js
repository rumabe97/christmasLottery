import { defineConfig, globalIgnores } from 'eslint/config';
import { strictTypeScript } from '@christmas-lottery/eslint-config';

export default defineConfig([globalIgnores(['coverage/**']), ...strictTypeScript(import.meta.dirname)]);
