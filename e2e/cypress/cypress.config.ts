import { defineConfig } from 'cypress';

export default defineConfig({
  projectId: process.env['CYPRESS_PROJECT_ID'],
  // O teste em linguagem natural lê isto para saber se pode rodar. A chave em si não vai para o navegador.
  expose: { temChave: Boolean(process.env['CYPRESS_RECORD_KEY']) },
  screenshotsFolder: 'capturas',
  e2e: {
    baseUrl: 'http://127.0.0.1:4252',
    specPattern: '*.cy.ts',
    supportFile: false,
  },
});
