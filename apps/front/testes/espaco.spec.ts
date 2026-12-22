import { PaginaEspaco } from '../src/paginas/espaco';
import { abrir, ESPACOS } from './apoio';

async function preenchida() {
  const pagina = await abrir(PaginaEspaco);
  await pagina.responder('/api/espacos', ESPACOS);
  await pagina.escrever('#nome', '  Salão Canário ');
  await pagina.escrever('#endereco', 'Rua do Cais, 12');
  await pagina.escrever('#capacidade', '40');
  await pagina.escrever('#dia', '2027-05-15');
  return pagina;
}

describe('formulário de espaço', () => {
  it('vazio: um erro por campo, foco no primeiro e nenhum pedido', async () => {
    const { raiz, clicar, textos, achar, servidor, responder } = await abrir(PaginaEspaco);
    await responder('/api/espacos', ESPACOS);
    expect([...raiz.querySelectorAll('[aria-required=true]')].map(({ id }) => id)).toEqual(['nome', 'endereco', 'capacidade', 'dia']);
    await clicar('button[type=submit]');
    expect(textos('.erro')).toHaveLength(4);
    expect(achar('#nome').getAttribute('aria-describedby')).toBe('erro-nome');
    expect(achar('#nome').getAttribute('aria-invalid')).toBe('true');
    servidor.expectNone({ method: 'POST' });
  });

  it.each(['39', '40.5', '5001'])('capacidade %s não passa', async (valor) => {
    const { escrever, clicar, textos, servidor } = await preenchida();
    await escrever('#capacidade', valor);
    await clicar('button[type=submit]');
    expect(textos('.erro')).toEqual([expect.stringContaining('40 pessoas ou mais')]);
    servidor.expectNone({ method: 'POST' });
  });

  it('trava durante o envio, avisa que deu certo e limpa', async () => {
    const { clicar, achar, responder, textos } = await preenchida();
    await clicar('button[type=submit]');
    expect(achar<HTMLFieldSetElement>('form fieldset').disabled).toBe(true);
    expect(achar('button[type=submit]').textContent).toBe('Enviando');

    const novo = { nome: 'Salão Canário', endereco: 'Rua do Cais, 12', capacidade: 40, dia: '2027-05-15' };
    const { method, body, headers } = await responder('/api/espacos', { id: 6, ...novo });
    expect([method, body, headers.get('x-pessoa')]).toEqual(['POST', novo, 'organizacao']);
    await responder('/api/espacos', ESPACOS); // a lista ao lado é lida de novo

    expect(textos('[role=status]')).toEqual(['Salão Canário está cadastrado para sábado, com 40 lugares.']);
    expect(achar<HTMLInputElement>('#nome').value).toBe('');
    expect(achar<HTMLFieldSetElement>('form fieldset').disabled).toBe(false);
    expect(textos('.erro')).toEqual([]);
  });

  it('recusa do servidor: mostra o motivo e mantém o que foi digitado', async () => {
    const { clicar, achar, responder, textos } = await preenchida();
    await clicar('button[type=submit]');
    await responder('/api/espacos', { status: 409, erro: 'inscricoes-encerradas', mensagem: 'As inscrições foram até ontem.' }, { status: 409, statusText: 'Conflict' });
    expect(textos('[role=alert]')).toEqual(['As inscrições foram até ontem.']);
    expect(achar<HTMLInputElement>('#endereco').value).toBe('Rua do Cais, 12');
  });

  it('motivo do servidor aparece no campo certo', async () => {
    const { clicar, achar, responder } = await preenchida();
    await clicar('button[type=submit]');
    await responder('/api/espacos', { status: 400, erro: 'campos-invalidos', mensagem: 'Confira.', campos: [{ campo: 'endereco', mensagens: ['Falta o número.'] }] }, { status: 400, statusText: 'Bad Request' });
    expect(achar('#erro-endereco').textContent).toBe('Falta o número.');
    expect(achar('#endereco').getAttribute('aria-invalid')).toBe('true');
  });
});
