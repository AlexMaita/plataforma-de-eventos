import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';

const ler = (arquivo: string) => readFileSync(resolve(import.meta.dirname, '../e2e', arquivo), 'utf8');
const passos = [...ler('jornada.md').matchAll(/^(\d+\. )\*\*(.+?)\.\*\*/gm)].map(([, numero, nome]) => `${numero}${nome}`);

/** Os passos da jornada que não são título de nenhum teste do arquivo. */
const semTeste = (suite: string) => passos.filter((passo) => !new RegExp(`^\\s*(it|test)\\('${passo}'`, 'm').test(suite));

test('a jornada tem sete passos', () => assert.equal(passos.length, 7));

for (const arquivo of ['playwright/jornada.spec.ts', 'cypress/jornada.cy.ts']) {
  test(`${arquivo} tem um teste para cada passo`, () => assert.deepEqual(semTeste(ler(arquivo)), []));
}

test('a conferência acusa o passo que falta', () => {
  assert.deepEqual(semTeste(ler('cypress/jornada.cy.ts').replace("it('5. Avaliar'", "it.skip('5. Avaliar'")), ['5. Avaliar']);
});

test('a suíte por seletores não usa linguagem natural', () => {
  assert.doesNotMatch(ler('cypress/jornada.cy.ts'), /cy\.prompt/);
  assert.match(ler('cypress/linguagem-natural.cy.ts'), /cy\.prompt/);
});
