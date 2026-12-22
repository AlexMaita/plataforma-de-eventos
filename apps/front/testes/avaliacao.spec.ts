import type { ProjetoParaAvaliar } from '@palco/contratos';
import { PaginaAvaliacao } from '../src/paginas/avaliacao';
import { abrir, projeto } from './apoio';

const lista: ProjetoParaAvaliar[] = [
  { ...projeto(4), proprio: false, avaliacao: null },
  { ...projeto(8), proprio: true, avaliacao: null },
  { ...projeto(9), proprio: false, avaliacao: { merito: 8, acesso: 7, viabilidade: 6, parecer: 'Parecer já enviado antes.' } },
];

describe('tela de avaliação', () => {
  it('explica quando quem está usando não avalia', async () => {
    const { textos, servidor } = await abrir(PaginaAvaliacao, { quem: 'odara', fase: 'avaliacao' });
    expect(textos('.aviso p')[0]).toContain('Odara Quixaba não avalia.');
    servidor.expectNone('/api/avaliacoes');
  });

  it('mostra a situação de cada projeto', async () => {
    const { responder, textos, clicar } = await abrir(PaginaAvaliacao, { quem: 'bene', fase: 'avaliacao' });
    await responder('/api/avaliacoes', lista);
    expect(textos('.fila span')).toEqual(['Falta avaliar', 'Seu projeto', 'Avaliado']);
    await clicar('#projeto-8');
    expect(textos('.impedimento')[0]).toContain('Este projeto é seu.');
    await clicar('#projeto-9');
    expect(textos('.feita dd')).toEqual(['8', '7', '6']);
  });

  it('mostra no campo o que o servidor recusou e depois registra', async () => {
    const { responder, clicar, escrever, textos } = await abrir(PaginaAvaliacao, { quem: 'bene', fase: 'avaliacao' });
    await responder('/api/avaliacoes', lista);
    await clicar('#projeto-4');
    await clicar('button[type=submit]');
    await responder('/api/inscricoes/4/avaliacoes', { status: 400, erro: 'campos-invalidos', mensagem: 'Confira.', campos: [{ campo: 'merito', mensagens: ['Dê uma nota.'] }] }, { status: 400, statusText: 'Bad Request' });
    expect(textos('.erro')).toEqual(['Dê uma nota.']);

    for (const nota of ['#merito-9', '#acesso-7', '#viabilidade-0']) await clicar(nota);
    await escrever('#parecer', 'Proposta clara e possível.');
    await clicar('button[type=submit]');
    const nova = { merito: 9, acesso: 7, viabilidade: 0, parecer: 'Proposta clara e possível.' };
    expect((await responder('/api/inscricoes/4/avaliacoes', nova)).body).toEqual(nova);
    await responder('/api/avaliacoes', lista);
    expect(textos('[role=status]')).toEqual(['Avaliação de Projeto 4 registrada.']);
  });
});
