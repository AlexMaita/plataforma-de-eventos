import type { ErroDaApi, Programacao } from '@palco/contratos';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { ligarApi } from '../dist/montar.js';

/** A API de verdade, em porta livre e com banco em memória. Recomeça antes de cada teste. */
export function comApi() {
  let endereco = '';
  let desligar = async () => {};

  beforeAll(async () => {
    const app = await ligarApi({ porta: 0, banco: ':memory:' });
    endereco = await app.getUrl();
    desligar = () => app.close();
  });
  beforeEach(async () => { await pedir('POST', '/recomecar'); });
  afterAll(() => desligar());

  async function pedir<T = ErroDaApi>(metodo: string, caminho: string, { quem, corpo, cabecalhos }: { quem?: string; corpo?: unknown; cabecalhos?: Record<string, string> } = {}) {
    const resposta = await fetch(`${endereco}/api${caminho}`, {
      method: metodo,
      headers: { ...(corpo !== undefined && { 'content-type': 'application/json' }), ...(quem && { 'x-pessoa': quem }), ...cabecalhos },
      ...(corpo !== undefined && { body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) }),
    });
    return { status: resposta.status, corpo: (await resposta.json()) as T, cabecalhos: resposta.headers };
  }

  return {
    pedir,
    marcar: (hora: string) => pedir('PUT', '/relogio', { corpo: { agora: `${hora}-03:00` } }),
    programacao: async () => (await pedir<Programacao>('GET', '/programacao')).corpo,
    endereco: () => endereco,
  };
}

export const ULTIMO_SEGUNDO = '2027-03-31T23:59:59';
export const MEIA_NOITE = '2027-04-01T00:00:00';
export const AVALIACAO = '2027-04-05T10:00:00';
export const RESULTADO = '2027-04-15T09:00:00';

export const espaco = { nome: 'Salão Canário', endereco: 'Rua do Cais, 12', capacidade: 120, dia: '2027-05-15' };
export const inscricao = {
  titulo: 'Catraca', sinopse: 'Uma catraca de ônibus vira parceira de dança.', linguagem: 'danca',
  espacoId: 2, horario: '21:00', contato: 'odara@exemplo.test', estreia: true,
};
export const avaliacao = { merito: 9, acesso: 7, viabilidade: 8, parecer: 'Proposta clara e possível no espaço pedido.' };
