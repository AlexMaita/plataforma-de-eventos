import { describe, expect, test } from 'vitest';
import { conferirAvaliacao, conferirLimite, conferirPrazo } from '../src/permissoes.js';

const as = (hora: string) => new Date(`${hora}-03:00`);

describe('prazo das inscrições', () => {
  test('aceita no primeiro e no último segundo', () => {
    expect(() => conferirPrazo(as('2027-03-01T00:00:00'))).not.toThrow();
    expect(() => conferirPrazo(as('2027-03-31T23:59:59'))).not.toThrow();
  });
  test('à meia-noite recusa e diz até quando foi', () => {
    expect(() => conferirPrazo(as('2027-04-01T00:00:00'))).toThrow('As inscrições foram até 31 de março de 2027, 23h59.');
  });
  test('antes de abrir, diz quando abre', () => {
    expect(() => conferirPrazo(as('2027-02-28T23:59:59'))).toThrow('As inscrições abrem em 1º de março de 2027, 0h.');
  });
});

test('a segunda inscrição passa e a terceira não', () => {
  expect(() => conferirLimite(1)).not.toThrow();
  expect(() => conferirLimite(2)).toThrow(expect.objectContaining({ regra: 'limite-de-inscricoes' }));
});

describe('quem pode avaliar, e quando', () => {
  const caso = { agora: as('2027-04-05T10:00:00'), autor: 'odara', avaliador: 'bene', jaAvaliou: false };
  const regra = (nome: string) => expect.objectContaining({ regra: nome });

  test('aceita outra pessoa durante a avaliação', () => expect(() => conferirAvaliacao(caso)).not.toThrow());
  test('aceita assim que as inscrições fecham', () => expect(() => conferirAvaliacao({ ...caso, agora: as('2027-04-01T00:00:00') })).not.toThrow());
  test('recusa com as inscrições abertas', () => expect(() => conferirAvaliacao({ ...caso, agora: as('2027-03-31T23:59:59') })).toThrow(regra('avaliacao-nao-aberta')));
  test('recusa depois do resultado', () => expect(() => conferirAvaliacao({ ...caso, agora: as('2027-04-15T09:00:00') })).toThrow(regra('resultado-publicado')));
  test('recusa o próprio projeto', () => expect(() => conferirAvaliacao({ ...caso, autor: 'bene' })).toThrow(regra('conflito-de-interesse')));
  test('recusa a segunda avaliação', () => expect(() => conferirAvaliacao({ ...caso, jaAvaliou: true })).toThrow(regra('avaliacao-repetida')));
});
