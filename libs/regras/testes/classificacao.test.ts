import { describe, expect, test } from 'vitest';
import { classificar } from '../src/classificacao.js';

const notas = (merito: number, acesso: number, viabilidade: number) => ({ merito, acesso, viabilidade });
const projeto = (id: number, avaliacoes: ReturnType<typeof notas>[], enviadaEm = `2027-03-${String(id).padStart(2, '0')}T10:00:00-03:00`) => ({ id, enviadaEm, notas: avaliacoes });
const ids = (lista: { id: number }[]) => lista.map(({ id }) => id);

describe('nota', () => {
  test('usa os pesos 5, 3 e 2', () => {
    const [unico] = classificar([projeto(1, [notas(9, 7, 8)])]).ordem;
    expect(unico).toEqual({ id: 1, colocacao: 1, nota: 8.2, medias: { merito: 9, acesso: 7, viabilidade: 8 } });
  });
  test('é a média das avaliações, com duas casas', () => {
    const [unico] = classificar([projeto(1, [notas(8, 8, 8), notas(8, 8, 8), notas(9, 8, 8)])]).ordem;
    expect(unico?.nota).toBe(8.17);
    expect(unico?.medias.merito).toBe(8.33);
  });
  test('vai de 0 a 10', () => {
    const { ordem } = classificar([projeto(1, [notas(0, 0, 0)]), projeto(2, [notas(10, 10, 10)])]);
    expect(ordem.map(({ nota }) => nota)).toEqual([10, 0]);
  });
});

describe('ordem e desempate', () => {
  test('nota maior fica na frente, sem falar em desempate', () => {
    const { ordem, desempate } = classificar([projeto(1, [notas(7, 7, 7)]), projeto(2, [notas(8, 7, 7)])]);
    expect(ids(ordem)).toEqual([2, 1]);
    expect(desempate).toBeNull();
  });
  test('nota igual: decide o mérito', () => {
    const { ordem, desempate } = classificar([projeto(1, [notas(8, 8, 9)]), projeto(2, [notas(9, 7, 8)])]);
    expect(ordem.map(({ nota }) => nota)).toEqual([8.2, 8.2]);
    expect(ids(ordem)).toEqual([2, 1]);
    expect(desempate).toBe('merito');
  });
  test('nota e mérito iguais: decide o acesso', () => {
    const { ordem, desempate } = classificar([projeto(1, [notas(8, 6, 9)]), projeto(2, [notas(8, 8, 6)])]);
    expect(ordem.map(({ nota }) => nota)).toEqual([7.6, 7.6]);
    expect(ids(ordem)).toEqual([2, 1]);
    expect(desempate).toBe('acesso');
  });
  test('tudo igual: decide quem se inscreveu primeiro', () => {
    const { ordem, desempate } = classificar([projeto(1, [notas(8, 8, 8)], '2027-03-20T10:00:00-03:00'), projeto(2, [notas(8, 8, 8)], '2027-03-20T09:59:59-03:00')]);
    expect(ids(ordem)).toEqual([2, 1]);
    expect(desempate).toBe('antiguidade');
  });
  test('o empate vale no número publicado, e não nas casas que ninguém vê', () => {
    // As médias são 8,1666 e 8,1714. As duas saem como 8,17, e quem decide é o mérito.
    const menor = projeto(1, [notas(9, 7, 8), notas(9, 7, 8), notas(9, 8, 6)]);
    const maior = projeto(2, [...Array(5).fill(notas(8, 8, 9)), ...Array(2).fill(notas(8, 9, 7))]);
    const { ordem, desempate } = classificar([maior, menor]);
    expect(ordem.map(({ nota }) => nota)).toEqual([8.17, 8.17]);
    expect(ids(ordem)).toEqual([1, 2]);
    expect(desempate).toBe('merito');
  });
  test('projeto sem avaliação fica fora da ordem', () => {
    expect(ids(classificar([projeto(1, []), projeto(2, [notas(5, 5, 5)])]).ordem)).toEqual([2]);
    expect(classificar([]).ordem).toEqual([]);
  });
});
