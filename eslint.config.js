import nx from '@nx/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import ts from 'typescript-eslint';

/** Quem pode usar quem. O front não alcança as regras: quem decide é o servidor. */
const FRONTEIRAS = [
  { sourceTag: 'tipo:contrato', onlyDependOnLibsWithTags: [] },
  { sourceTag: 'tipo:regra', onlyDependOnLibsWithTags: ['tipo:contrato'] },
  { sourceTag: 'tipo:api', onlyDependOnLibsWithTags: ['tipo:contrato', 'tipo:regra'] },
  { sourceTag: 'tipo:front', onlyDependOnLibsWithTags: ['tipo:contrato'], bannedExternalImports: ['@nestjs/*', 'class-validator', 'class-transformer'] },
  { sourceTag: 'tipo:e2e', onlyDependOnLibsWithTags: ['tipo:contrato'] },
];

export default defineConfig(
  globalIgnores(['**/dist/', '.nx/', '.angular/', '.claude/', 'relatorio-playwright/']),
  ts.configs.recommended,
  {
    files: ['**/*.ts'],
    plugins: { '@nx': nx },
    rules: {
      '@nx/enforce-module-boundaries': ['error', { depConstraints: FRONTEIRAS }],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'separate-type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    // O NestJS e o class-transformer leem o tipo do parâmetro em tempo de execução. A importação precisa ficar.
    files: ['apps/api/src/**/*.ts'],
    rules: { '@typescript-eslint/consistent-type-imports': 'off' },
  },
);
