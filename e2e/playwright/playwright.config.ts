import { defineConfig } from '@playwright/test';

const ENDERECO = 'http://127.0.0.1:4252';

/** Usa o Chrome já instalado. Um teste por vez, porque todos mexem no mesmo servidor. */
export default defineConfig({
  testDir: '.',
  outputDir: '../../resultados-playwright',
  workers: 1,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: { baseURL: ENDERECO, channel: 'chrome', locale: 'pt-BR', trace: 'retain-on-failure' },
  webServer: {
    command: 'node --disable-warning=ExperimentalWarning ../../apps/api/dist/main.js',
    url: ENDERECO,
    env: { PORTA: '4252', PALCO_BANCO: ':memory:' },
    reuseExistingServer: false,
  },
});
