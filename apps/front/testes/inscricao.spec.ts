import { PaginaInscricao } from '../src/paginas/inscricao';
import { abrir, ESPACOS } from './apoio';

async function aberta(quem = 'odara') {
  const pagina = await abrir(PaginaInscricao, { quem });
  await pagina.responder('/api/espacos', ESPACOS);
  return pagina;
}
async function preenchida() {
  const pagina = await aberta();
  await pagina.escrever('#titulo', 'Catraca');
  await pagina.escrever('#sinopse', 'Uma catraca de ônibus vira parceira de dança.');
  await pagina.clicar('#linguagem-danca');
  await pagina.escrever('#espaco', '2');
  await pagina.escrever('#horario', '21:00');
  await pagina.escrever('#contato', 'odara@exemplo.test');
  await pagina.clicar('#estreia');
  return pagina;
}

describe('formulário de inscrição', () => {
  it('vazio: um erro por campo obrigatório e nenhum pedido', async () => {
    const { raiz, clicar, textos, servidor } = await aberta();
    expect([...raiz.querySelectorAll('[required]:not([type=radio])')].map(({ id }) => id)).toEqual(['titulo', 'sinopse', 'espaco', 'horario', 'contato']);
    expect(textos('.erro')).toEqual([]);
    await clicar('button[type=submit]');
    expect(textos('.erro')).toHaveLength(6);
    servidor.expectNone({ method: 'POST' });
  });

  it('a prévia acompanha o texto e a cor da linguagem', async () => {
    const { escrever, clicar, achar, textos } = await aberta();
    await escrever('#titulo', 'Catraca');
    await clicar('#linguagem-musica');
    expect(achar('app-folha').getAttribute('data-linguagem')).toBe('musica');
    await clicar('#linguagem-danca');
    expect(achar('app-folha').getAttribute('data-linguagem')).toBe('danca');
    expect(textos('app-folha h4, app-folha .artista, app-folha .selos')).toEqual(['Dança', 'Catraca', 'Odara Quixaba']);
  });

  it('envia com os tipos certos, trava, avisa e limpa', async () => {
    const { clicar, achar, responder, textos } = await preenchida();
    await clicar('button[type=submit]');
    expect(achar<HTMLFieldSetElement>('form fieldset').disabled).toBe(true);
    const { body } = await responder('/api/inscricoes', { id: 11, titulo: 'Catraca' });
    expect(body).toEqual({ titulo: 'Catraca', sinopse: 'Uma catraca de ônibus vira parceira de dança.', linguagem: 'danca', espacoId: 2, horario: '21:00', contato: 'odara@exemplo.test', estreia: true });
    expect(textos('[role=status]')[0]).toContain('Inscrição 11 recebida: Catraca.');
    expect(achar('[role=status] a').getAttribute('href')).toBe('/');
    expect(achar<HTMLInputElement>('#titulo').value).toBe('');
    expect(textos('.erro')).toEqual([]);
  });

  it('motivo do servidor aparece no campo certo', async () => {
    const { clicar, achar, responder, textos } = await preenchida();
    await clicar('button[type=submit]');
    await responder('/api/inscricoes', { status: 400, erro: 'campos-invalidos', mensagem: 'Confira os campos marcados.', campos: [{ campo: 'contato', mensagens: ['Esse e-mail não serve.'] }] }, { status: 400, statusText: 'Bad Request' });
    expect(achar('#erro-contato').textContent).toBe('Esse e-mail não serve.');
    expect(textos('[role=alert]')).toEqual(['Confira os campos marcados.']);
    expect(achar<HTMLInputElement>('#titulo').value).toBe('Catraca');
  });

  it('avisa quem não é artista, sem travar o botão', async () => {
    const { textos, achar } = await aberta('organizacao');
    expect(textos('.impedimento')).toEqual(['Quem está usando não pode enviar daqui. Escolha uma artista.']);
    expect(achar<HTMLButtonElement>('button[type=submit]').disabled).toBe(false);
  });
});
