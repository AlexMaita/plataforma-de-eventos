import type { ProjetoParaAvaliar } from '@palco/contratos';
import { describe, expect, test } from 'vitest';
import { AVALIACAO, avaliacao, comApi, MEIA_NOITE, RESULTADO, ULTIMO_SEGUNDO } from './apoio.js';

const { pedir, marcar, programacao } = comApi();
const CORREIO = 4;
const FIO_DE_PRUMO = 8; // inscrito por Benê, que também avalia
const avaliar = (id: number, corpo: unknown = avaliacao, quem = 'bene') => pedir('POST', `/inscricoes/${id}/avaliacoes`, { quem, corpo });
const projeto = async (id: number) => (await programacao()).blocos.flatMap(({ projetos }) => projetos).find((p) => p.id === id)!;

describe('avaliar', () => {
  test('201, e a programação conta um parecer a mais', async () => {
    await marcar(AVALIACAO);
    expect((await projeto(CORREIO)).pareceres).toBe(2);
    expect((await avaliar(CORREIO)).status).toBe(201);
    expect(await projeto(CORREIO)).toMatchObject({ pareceres: 3, pareceresEsperados: 3 });
  });

  test('abre à meia-noite, e não um segundo antes', async () => {
    await marcar(ULTIMO_SEGUNDO);
    expect((await avaliar(CORREIO)).corpo).toMatchObject({ status: 409, erro: 'avaliacao-nao-aberta' });
    await marcar(MEIA_NOITE);
    expect((await avaliar(CORREIO)).status).toBe(201);
  });

  test('409 depois do resultado, no próprio projeto e na segunda vez', async () => {
    await marcar(AVALIACAO);
    expect((await avaliar(FIO_DE_PRUMO)).corpo).toMatchObject({ status: 409, erro: 'conflito-de-interesse' });
    await avaliar(CORREIO);
    expect((await avaliar(CORREIO)).corpo).toMatchObject({ status: 409, erro: 'avaliacao-repetida' });
    await marcar(RESULTADO);
    expect((await avaliar(5)).corpo).toMatchObject({ status: 409, erro: 'resultado-publicado' });
  });

  test('403 para quem não avalia e 404 para projeto que não existe', async () => {
    await marcar(AVALIACAO);
    expect((await avaliar(CORREIO, avaliacao, 'odara')).status).toBe(403);
    expect((await avaliar(99)).status).toBe(404);
  });

  test('nota: 0 e 10 passam, 11 e 7,5 não', async () => {
    await marcar(AVALIACAO);
    expect((await avaliar(CORREIO, { ...avaliacao, merito: 0, acesso: 10 })).status).toBe(201);
    for (const merito of [11, -1, 7.5, '8']) {
      const { status, corpo } = await avaliar(5, { ...avaliacao, merito });
      expect(status).toBe(400);
      expect(corpo.campos).toEqual([{ campo: 'merito', mensagens: ['Dê uma nota inteira de 0 a 10.'] }]);
    }
  });

  test('parecer curto é 400', async () => {
    await marcar(AVALIACAO);
    expect((await avaliar(CORREIO, { ...avaliacao, parecer: 'Gostei.' })).corpo.campos?.[0]?.campo).toBe('parecer');
  });
});

test('a lista diz o que é próprio e o que já foi avaliado', async () => {
  await marcar(AVALIACAO);
  await avaliar(CORREIO);
  const { corpo } = await pedir<ProjetoParaAvaliar[]>('GET', '/avaliacoes', { quem: 'bene' });
  expect(corpo.filter(({ proprio }) => proprio).map(({ titulo }) => titulo)).toEqual(['Fio de prumo']);
  expect(corpo.find(({ id }) => id === CORREIO)?.avaliacao).toEqual(avaliacao);
  expect(corpo.find(({ id }) => id === 5)?.avaliacao).toBeNull();
});
