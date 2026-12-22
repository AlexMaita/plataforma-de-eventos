import { describe, expect, test } from 'vitest';
import { faseEm } from '../src/fases.js';

describe('fase decidida pela hora', () => {
  test.each([
    ['2027-02-28T23:59:59-03:00', 'antes'],
    ['2027-03-01T00:00:00-03:00', 'inscricoes'],
    ['2027-03-31T23:59:59-03:00', 'inscricoes'],
    ['2027-04-01T00:00:00-03:00', 'avaliacao'],
    ['2027-04-15T08:59:59-03:00', 'avaliacao'],
    ['2027-04-15T09:00:00-03:00', 'resultado'],
  ])('%s é %s', (hora, fase) => expect(faseEm(new Date(hora))).toBe(fase));

  test('a mesma hora escrita em outro fuso dá a mesma fase', () => {
    expect(faseEm(new Date('2027-04-01T02:59:59Z'))).toBe('inscricoes');
    expect(faseEm(new Date('2027-04-01T03:00:00Z'))).toBe('avaliacao');
  });
});
