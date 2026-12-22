import { expect, test } from 'vitest';
import { AVALIACAO, avaliacao, comApi, RESULTADO } from './apoio.js';

const { pedir, marcar, programacao } = comApi();
const bloco = async (espacoId: number, horario: string) => (await programacao()).blocos.find((b) => b.espacoId === espacoId && b.horario === horario)!;

test('projetos do mesmo espaço e horário ficam no mesmo bloco, em ordem de chegada', async () => {
  const disputado = await bloco(1, '19:00');
  expect(disputado.dia).toBe('2027-05-15');
  expect(disputado.projetos.map(({ titulo }) => titulo)).toEqual(['Baile de lata', 'A sala de espera anda', 'Queda em dupla']);
});

test('antes do resultado, só a contagem de pareceres', async () => {
  await marcar(AVALIACAO);
  const { blocos } = await programacao();
  expect(blocos.flatMap(({ projetos }) => projetos).every(({ resultado }) => resultado === null)).toBe(true);
  expect(blocos.every(({ desempate }) => desempate === null)).toBe(true);
  expect(JSON.stringify(blocos)).not.toContain('"nota"');
  expect((await bloco(1, '19:00')).projetos[0]).toMatchObject({ pareceres: 2, pareceresEsperados: 3 });
});

test('no resultado, a ordem, a nota e o critério que desempatou', async () => {
  await marcar(RESULTADO);
  const galpao = await bloco(1, '19:00');
  expect(galpao.projetos.map(({ titulo, resultado }) => [titulo, resultado?.colocacao, resultado?.nota, resultado?.medias.merito])).toEqual([
    ['Baile de lata', 1, 8.23, 9],
    ['A sala de espera anda', 2, 8.23, 8],
    ['Queda em dupla', 3, 7.2, 7.33],
  ]);
  expect(galpao.desempate).toBe('merito');
  const cine = await bloco(4, '17:00');
  expect(cine.projetos.map(({ titulo, resultado }) => [titulo, resultado?.nota])).toEqual([['Dança para teto baixo', 7.5], ['Fio de prumo', 7.5]]);
  expect(cine.desempate).toBe('acesso');
  expect((await bloco(2, '15:00')).desempate).toBeNull();
});

test('uma avaliação nova pode desfazer o empate', async () => {
  await marcar(AVALIACAO);
  await pedir('POST', '/inscricoes/9/avaliacoes', { quem: 'bene', corpo: { ...avaliacao, merito: 3, acesso: 3, viabilidade: 3 } });
  await marcar(RESULTADO);
  const cine = await bloco(4, '17:00');
  expect(cine.projetos.map(({ titulo }) => titulo)).toEqual(['Fio de prumo', 'Dança para teto baixo']);
  expect(cine.desempate).toBeNull();
});

test('projeto sem avaliação vai para o fim do bloco, sem nota', async () => {
  await pedir('POST', '/inscricoes', { quem: 'odara', corpo: { titulo: 'Catraca', sinopse: 'Uma catraca de ônibus vira parceira de dança.', linguagem: 'danca', espacoId: 1, horario: '17:00', contato: 'odara@exemplo.test', estreia: true } });
  await marcar(RESULTADO);
  const { projetos } = await bloco(1, '17:00');
  expect(projetos.at(-1)).toMatchObject({ titulo: 'Catraca', pareceres: 0, resultado: null });
});

test('voltar o relógio mostra o edital como estava', async () => {
  await marcar('2027-03-05T12:00:00');
  expect((await programacao()).blocos.flatMap(({ projetos }) => projetos).map(({ titulo }) => titulo)).toEqual(['Baile de lata']);
});
