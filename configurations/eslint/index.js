// The workspace's shared lint layer: typescript-eslint at its strict, type-checked level plus
// the size and complexity limits of docs/reference/standards/clean-code.md § 7. Each surface
// puts its framework's own recommended config first and this after it.
import tseslint from 'typescript-eslint';

/** Limits a reviewer should never have to argue about. */
export const limits = {
  rules: {
    complexity: ['error', 10],
    'max-depth': ['error', 3],
    'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
    'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    'max-params': ['error', 4],
    'max-nested-callbacks': ['error', 3]
  }
};

/** Typed, strict rules for every TypeScript file of the calling package. */
export function strictTypeScript(tsconfigRootDir) {
  return [
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
    {
      languageOptions: { parserOptions: { projectService: true, tsconfigRootDir } },
      rules: {
        '@typescript-eslint/consistent-type-imports': 'error',
        '@typescript-eslint/no-non-null-assertion': 'error',
        '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }]
      }
    },
    limits,
    {
      // Config files are plain JavaScript run by tools, outside the typed project.
      files: ['**/*.js', '**/*.mjs'],
      ...tseslint.configs.disableTypeChecked
    },
    {
      // Tests describe many cases in one function; their length is not a smell.
      files: ['**/*.test.ts', '**/*.test.tsx', '**/e2e/**'],
      rules: { 'max-lines-per-function': 'off', 'max-nested-callbacks': 'off' }
    }
  ];
}
