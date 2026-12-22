import type { Espaco, Situacao } from '@palco/contratos';
import { describe, expect, test } from 'vitest';
import { comApi, espaco, MEIA_NOITE, ULTIMO_SEGUNDO } from './apoio.js';

const { pedir, marcar } = comApi();
const cadastrar = (corpo: unknown, quem = 'organizacao') => pedir('POST', '/espacos', { quem, corpo });
const nomes = async () => (await pedir<Espaco[]>('GET', '/espacos')).corpo.map(({ nome }) => nome);

describe('cadastrar espaço', () => {
  test('201 com o espaço, que passa a aparecer na lista', async () => {
    const { status, corpo } = await pedir<Espaco>('POST', '/espacos', { quem: 'organizacao', corpo: { ...espaco, nome: '  Salão Canário ' } });
    expect(status).toBe(201);
    expect(corpo).toEqual({ id: 6, ...espaco });
    expect(await nomes()).toContain('Salão Canário');
  });

  test('vazio: 400 com um motivo para cada campo', async () => {
    const { status, corpo } = await cadastrar({});
    expect(status).toBe(400);
    expect(corpo).toMatchObject({ status: 400, erro: 'campos-invalidos', mensagem: 'Confira os campos marcados.' });
    expect(corpo.campos).toEqual([
      { campo: 'nome', mensagens: ['Escreva o nome com 3 a 60 letras.'] },
      { campo: 'endereco', mensagens: ['Escreva o endereço com 5 a 120 letras.'] },
      { campo: 'capacidade', mensagens: ['Informe a capacidade em número inteiro.'] },
      { campo: 'dia', mensagens: ['Escolha um dos dias do evento.'] },
    ]);
  });

  test.each([
    ['só espaços no nome', { nome: '     ' }, 'nome'],
    ['capacidade em texto', { capacidade: '80' }, 'capacidade'],
    ['capacidade quebrada', { capacidade: 80.5 }, 'capacidade'],
    ['dia fora do evento', { dia: '2027-05-17' }, 'dia'],
    ['campo que não existe', { cor: 'azul' }, 'cor'],
  ])('400 para %s', async (_caso, troca, campo) => {
    const { status, corpo } = await cadastrar({ ...espaco, ...troca });
    expect(status).toBe(400);
    expect(corpo.campos?.map((c) => c.campo)).toEqual([campo]);
  });

  test('capacidade: 40 passa e 39 não', async () => {
    expect((await cadastrar({ ...espaco, capacidade: 40 })).status).toBe(201);
    const { status, corpo } = await cadastrar({ ...espaco, nome: 'Outro salão', capacidade: 39 });
    expect(status).toBe(400);
    expect(corpo.campos).toEqual([{ campo: 'capacidade', mensagens: ['O edital pede lugar para 40 pessoas ou mais.'] }]);
  });

  test('409 para o mesmo nome no mesmo dia, mesmo em maiúsculas com acento', async () => {
    const { status, corpo } = await cadastrar({ ...espaco, nome: 'GALPÃO TRÊS  RODAS' });
    expect(status).toBe(409);
    expect(corpo.erro).toBe('espaco-repetido');
    expect((await cadastrar({ ...espaco, nome: 'Galpão Três Rodas', dia: '2027-05-16' })).status).toBe(201);
  });

  test('aceita no último segundo e recusa à meia-noite', async () => {
    await marcar(ULTIMO_SEGUNDO);
    expect((await cadastrar(espaco)).status).toBe(201);
    await marcar(MEIA_NOITE);
    const { status, corpo } = await cadastrar({ ...espaco, nome: 'Outro salão' });
    expect(status).toBe(409);
    expect(corpo).toMatchObject({ erro: 'inscricoes-encerradas', mensagem: 'As inscrições foram até 31 de março de 2027, 23h59.' });
  });
});

describe('quem está usando', () => {
  test('403 para o papel errado, antes de olhar os campos', async () => {
    const { status, corpo } = await cadastrar({}, 'odara');
    expect(status).toBe(403);
    expect(corpo.mensagem).toBe('Só a organização pode fazer isso. Troque quem está usando.');
  });
  test('400 sem pessoa e com pessoa fora da lista', async () => {
    expect((await pedir('POST', '/espacos', { corpo: espaco })).corpo.erro).toBe('pessoa-desconhecida');
    expect((await cadastrar(espaco, 'ninguem')).status).toBe(400);
  });
});

describe('relógio da demonstração', () => {
  test('a hora escolhida muda a fase e o que já existia', async () => {
    const { corpo } = await pedir<Situacao>('PUT', '/relogio', { corpo: { agora: '2027-02-20T10:00:00-03:00' } });
    expect(corpo).toMatchObject({ agora: '2027-02-20T13:00:00.000Z', fase: 'antes' });
    expect(await nomes()).toEqual([]);
  });
  test.each(['amanhã', '2027-02-30T10:00:00-03:00', ''])('400 para "%s", e o relógio não muda', async (agora) => {
    const { status, corpo } = await pedir('PUT', '/relogio', { corpo: { agora } });
    expect(status).toBe(400);
    expect(corpo.campos?.[0]?.campo).toBe('agora');
    expect((await pedir<Situacao>('GET', '/situacao')).corpo.agora).toBe('2027-03-15T17:00:00.000Z');
  });
  test('recomeçar tira o que foi cadastrado e volta a hora', async () => {
    await cadastrar(espaco);
    await marcar(MEIA_NOITE);
    const { corpo } = await pedir<Situacao>('POST', '/recomecar');
    expect(corpo).toMatchObject({ agora: '2027-03-15T17:00:00.000Z', fase: 'inscricoes' });
    expect(await nomes()).not.toContain('Salão Canário');
  });
});
