import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();
/** Passa pelo lint uma importação como se ela estivesse naquele arquivo. */
async function importar(arquivo: string, pacote: string) {
  const [resultado] = await eslint.lintText(`import { coisa } from '${pacote}';\nconsole.log(coisa);\n`, { filePath: arquivo });
  return resultado!.messages.filter((m) => m.ruleId === '@nx/enforce-module-boundaries').map((m) => m.message);
}

test('o front não alcança as regras do edital', async () => {
  const [mensagem] = await importar('apps/front/src/raiz.ts', '@palco/regras');
  assert.match(mensagem ?? '', /tipo:front/);
});

test('o front não traz a validação do servidor', async () => {
  assert.equal((await importar('apps/front/src/raiz.ts', 'class-validator')).length, 1);
});

test('os contratos não dependem das regras', async () => {
  assert.equal((await importar('libs/contratos/src/index.ts', '@palco/regras')).length, 1);
});

test('o caminho permitido passa', async () => {
  assert.deepEqual(await importar('apps/front/src/raiz.ts', '@palco/contratos'), []);
  assert.deepEqual(await importar('apps/api/src/main.ts', '@palco/regras'), []);
});
