import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { cpus, platform, release, totalmem } from 'node:os';
import { resolve } from 'node:path';
import type { Defeito } from './plantar.ts';
import { plantar } from './plantar.ts';

const RAIZ = resolve(import.meta.dirname, '..');
const FRONT = 'apps/front/dist/browser/main-*.js';
const ESTILO = 'apps/front/dist/browser/styles-*.css';
const REGRAS = 'libs/regras/dist';

const DEFEITOS: Defeito[] = [
  { nome: 'Prazo aceita a meia-noite', arquivo: `${REGRAS}/fases.js`, trecho: 'agora < new Date(PRAZOS.encerramento)', troca: 'agora <= new Date(PRAZOS.encerramento)' },
  { nome: 'Avaliador pode dar nota ao próprio projeto', arquivo: `${REGRAS}/permissoes.js`, trecho: 'if (autor === avaliador)', troca: 'if (false)' },
  { nome: 'Desempate olha o acesso antes do mérito', arquivo: `${REGRAS}/classificacao.js`, trecho: 'b.merito - a.merito || b.acesso - a.acesso', troca: 'b.acesso - a.acesso || b.merito - a.merito' },
  { nome: 'Formulário não limpa depois do envio', arquivo: FRONT, trecho: '&&this.formulario().reset(', troca: '&&(' },
  { nome: 'Foco não vai para o primeiro erro', arquivo: FRONT, trecho: 'this.formulario.invalid)return ', troca: 'this.formulario.invalid)return 0;' },
  { nome: 'Rótulo solto do campo', arquivo: FRONT, trecho: '["for","nome"]', troca: '["for","nome-antigo"]' },
  { nome: 'Erro sem ligação com o campo', arquivo: FRONT, trecho: '"aria-describedby","erro-nome"', troca: '"data-erro","erro-nome"' },
  { nome: 'Horários somem do poste', arquivo: ESTILO, trecho: '.hora h2{padding:', troca: '.hora h2{visibility:hidden;padding:' },
  { nome: 'Nota quebra em duas linhas', arquivo: ESTILO, trecho: '.nota b{white-space:nowrap}', troca: '.nota b{width:1.5em}' },
];

/** Mudanças que não estragam nada para quem usa. Suíte que falha aqui deu alarme falso. */
const INOFENSIVAS: Defeito[] = [
  { nome: 'O id do campo muda', arquivo: FRONT, trecho: '["for","titulo"],["id","titulo"', troca: '["for","titulo-do-projeto"],["id","titulo-do-projeto"' },
  { nome: 'O texto do rótulo muda', arquivo: FRONT, trecho: '"T\\xEDtulo"', troca: '"Nome do projeto"' },
];

const SUITES = {
  playwright: { arquivo: 'e2e/playwright/jornada.spec.ts', comando: 'npx playwright test -c e2e/playwright/playwright.config.ts --reporter=list', falha: /^\s*(?:x|✘)\s+\d+ .*› (\d\. .+?) \(/gm },
  cypress: { arquivo: 'e2e/cypress/jornada.cy.ts', comando: 'node e2e/cypress/rodar.ts jornada.cy.ts', falha: /^\s+\d+\) (\d\. .+)$/gm },
};
type Suite = keyof typeof SUITES;
const NOMES = Object.keys(SUITES) as Suite[];

function rodar(suite: Suite): { segundos: number; falharam: string[] } {
  const { comando, falha } = SUITES[suite];
  const inicio = performance.now();
  const { status, stdout, stderr } = spawnSync(comando, { cwd: RAIZ, shell: true, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } });
  const segundos = Math.round((performance.now() - inicio) / 100) / 10;
  const falharam = [...new Set([...stdout.matchAll(falha)].map(([, passo]) => passo!.trim()))];
  // Saída com erro e sem teste acusado quer dizer que a suíte não chegou a rodar.
  if ((status !== 0) !== (falharam.length > 0)) throw new Error(`${suite} terminou com ${status} e ${falharam.length} falhas.\n${stdout}\n${stderr}`);
  return { segundos, falharam };
}

function experimentar(casos: Defeito[]) {
  return casos.map((caso) => {
    const desfazer = plantar(caso, RAIZ);
    try {
      const acusou = Object.fromEntries(NOMES.map((suite) => [suite, rodar(suite).falharam]));
      console.log(caso.nome, JSON.stringify(acusou));
      return { nome: caso.nome, ...acusou };
    } finally {
      desfazer();
    }
  });
}

const versao = (pacote: string) => JSON.parse(readFileSync(resolve(RAIZ, pacote, 'package.json'), 'utf8')).version as string;
const linhas = (arquivo: string) => readFileSync(resolve(RAIZ, arquivo), 'utf8').split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length;

const suites = Object.fromEntries(NOMES.map((suite) => {
  const voltas = [1, 2, 3].map(() => rodar(suite));
  if (voltas.some(({ falharam }) => falharam.length)) throw new Error(`${suite} falhou sem defeito plantado. Conserte antes de comparar.`);
  const segundos = voltas.map((v) => v.segundos).sort((a, b) => a - b);
  console.log(suite, segundos);
  return [suite, { linhas: linhas(SUITES[suite].arquivo), segundos, mediana: segundos[1] }];
}));

const medicao = {
  dia: new Date().toISOString().slice(0, 10),
  maquina: { processador: cpus()[0]?.model.trim(), memoriaGB: Math.round(totalmem() / 2 ** 30), sistema: `${platform()} ${release()}`, node: process.version },
  versoes: { playwright: versao('node_modules/@playwright/test'), cypress: versao('e2e/cypress/node_modules/cypress') },
  suites,
  defeitos: experimentar(DEFEITOS),
  inofensivas: experimentar(INOFENSIVAS),
};
writeFileSync(resolve(RAIZ, 'e2e/medicao.json'), `${JSON.stringify(medicao, null, 2)}\n`);
console.log('Medição gravada em e2e/medicao.json');
