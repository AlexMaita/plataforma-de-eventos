import type { Projeto } from '@palco/contratos';
import { expect, test } from 'vitest';
import { comApi, inscricao, MEIA_NOITE, ULTIMO_SEGUNDO } from './apoio.js';

const { pedir, marcar, programacao } = comApi();
const inscrever = (corpo: unknown, quem = 'odara') => pedir('POST', '/inscricoes', { quem, corpo });

test('201, e o projeto entra no bloco do espaço e do horário', async () => {
  const { status, corpo } = await pedir<Projeto>('POST', '/inscricoes', { quem: 'odara', corpo: inscricao });
  expect(status).toBe(201);
  expect(corpo).toMatchObject({ id: 11, titulo: 'Catraca', artista: 'Odara Quixaba', estreia: true });
  const bloco = (await programacao()).blocos.find((b) => b.espacoId === 2 && b.horario === '21:00');
  expect(bloco?.projetos.map(({ titulo }) => titulo)).toEqual(['Catraca']);
});

test('vazio: 400 com os sete campos', async () => {
  const { status, corpo } = await inscrever({});
  expect(status).toBe(400);
  expect(corpo.campos?.map(({ campo }) => campo)).toEqual(['titulo', 'sinopse', 'linguagem', 'espacoId', 'horario', 'contato', 'estreia']);
  expect(corpo.campos?.every(({ mensagens }) => mensagens.length === 1)).toBe(true);
});

test.each([
  ['estreia em texto', { estreia: 'sim' }, 'estreia'],
  ['e-mail pela metade', { contato: 'odara@' }, 'contato'],
  ['horário fora da lista', { horario: '20:00' }, 'horario'],
  ['linguagem fora da lista', { linguagem: 'cinema' }, 'linguagem'],
])('400 para %s', async (_caso, troca, campo) => {
  const { status, corpo } = await inscrever({ ...inscricao, ...troca });
  expect(status).toBe(400);
  expect(corpo.campos?.map((c) => c.campo)).toEqual([campo]);
});

test('404 para espaço que não existe', async () => {
  const { status, corpo } = await inscrever({ ...inscricao, espacoId: 99 });
  expect(status).toBe(404);
  expect(corpo.erro).toBe('espaco-inexistente');
});

test('aceita no último segundo e recusa à meia-noite', async () => {
  await marcar(ULTIMO_SEGUNDO);
  expect((await inscrever(inscricao)).status).toBe(201);
  await marcar(MEIA_NOITE);
  expect((await inscrever(inscricao, 'bene')).corpo.erro).toBe('inscricoes-encerradas');
});

test('recusa antes de abrir', async () => {
  await marcar('2027-02-28T23:59:59');
  expect((await inscrever(inscricao)).corpo.erro).toBe('inscricoes-nao-abertas');
});

test('a segunda passa, a terceira é 409, e pedidos juntos não furam o limite', async () => {
  // Odara já tem uma na semente.
  const respostas = await Promise.all([1, 2, 3, 4].map(() => inscrever(inscricao)));
  expect(respostas.map(({ status }) => status).sort()).toEqual([201, 409, 409, 409]);
  expect(respostas.find(({ status }) => status === 409)?.corpo.erro).toBe('limite-de-inscricoes');
});

test('quem não é artista recebe 403', async () => {
  expect((await inscrever(inscricao, 'organizacao')).status).toBe(403);
});

test('o e-mail de contato não aparece em nenhuma leitura', async () => {
  const { corpo } = await inscrever(inscricao);
  const leituras = [corpo, (await pedir('GET', '/inscricoes')).corpo, await programacao(), (await pedir('GET', '/avaliacoes', { quem: 'bene' })).corpo];
  expect(JSON.stringify(leituras)).not.toMatch(/@|contato/);
});
