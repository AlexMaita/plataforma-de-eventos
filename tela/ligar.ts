import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const RAIZ = resolve(import.meta.dirname, '..');
const API = join(RAIZ, 'apps/api/dist/main.js');
const TELA = join(RAIZ, 'apps/front/dist/browser/index.html');

const compilado = existsSync(API) && existsSync(TELA);
console.log(compilado ? 'Conferindo se algo mudou desde a última compilação.' : 'Primeira vez: compilando a API e a tela. Leva cerca de um minuto.');

// O Nx compila só o que mudou. O resto sai do cache dele.
const nx = createRequire(import.meta.url).resolve('nx/bin/nx.js');
const { status } = spawnSync(process.execPath, [nx, 'run-many', '-t', 'build', '-p', 'api,front'], {
  cwd: RAIZ,
  stdio: 'inherit',
  env: { ...process.env, NX_DAEMON: 'false', NODE_OPTIONS: '--max-old-space-size=1536' },
});
if (status !== 0) {
  console.error('A compilação falhou. O motivo está acima.');
  process.exit(1);
}

process.env['PORTA'] = process.env['PORTA_DA_TELA'] || '4251';
await import(pathToFileURL(API).href);
