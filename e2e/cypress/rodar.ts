import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const AQUI = import.meta.dirname;
if (!existsSync(resolve(AQUI, 'node_modules/cypress'))) {
  console.error('O Cypress fica em uma instalação separada. Rode antes: npm run cypress:instalar');
  process.exit(1);
}

const { default: cypress } = await import('cypress');

// A API roda em outro processo, como no Playwright. Ela escreve o endereço quando está pronta.
const api = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', resolve(AQUI, '../../apps/api/dist/main.js')], {
  env: { ...process.env, PORTA: '4252', PALCO_BANCO: ':memory:' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const pronta = await Promise.race([once(api.stdout, 'data').then(() => true), once(api, 'exit').then(() => false)]);
if (!pronta) process.exit(1);

const chave = process.env['CYPRESS_RECORD_KEY'];
// Sem argumento, roda os dois arquivos.
const spec = process.argv[2] && resolve(AQUI, process.argv[2]);
const resultado = await cypress.run({ project: AQUI, browser: 'chrome', ...(spec ? { spec } : {}), ...(chave ? { record: true, key: chave } : {}) });
api.kill();

// `failures` quer dizer que o Cypress nem começou. `totalFailed` conta os testes que falharam.
process.exit('failures' in resultado ? resultado.failures : resultado.totalFailed);
