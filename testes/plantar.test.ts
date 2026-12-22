import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { plantar } from '../e2e/plantar.ts';

const pasta = mkdtempSync(join(tmpdir(), 'plantar-'));
const arquivo = join(pasta, 'main-ABC123.js');
after(() => rmSync(pasta, { recursive: true }));

const defeito = { nome: 'prazo', arquivo: 'main-*.js', trecho: 'a < b', troca: 'a <= b' };

test('troca o trecho e desfaz', () => {
  writeFileSync(arquivo, 'if (a < b) $& fim();');
  const desfazer = plantar(defeito, pasta);
  assert.equal(readFileSync(arquivo, 'utf8'), 'if (a <= b) $& fim();');
  desfazer();
  assert.equal(readFileSync(arquivo, 'utf8'), 'if (a < b) $& fim();');
});

test('para com erro quando o trecho sumiu ou se repete, e não mexe no arquivo', () => {
  for (const [texto, vezes] of [['outra coisa', 0], ['a < b; a < b', 2]] as const) {
    writeFileSync(arquivo, texto);
    assert.throws(() => plantar(defeito, pasta), new RegExp(`"prazo": o trecho aparece ${vezes} vezes`));
    assert.equal(readFileSync(arquivo, 'utf8'), texto);
  }
});

test('para com erro quando o arquivo não existe', () => {
  assert.throws(() => plantar({ ...defeito, arquivo: 'styles-*.css' }, pasta), /npm run build/);
});
