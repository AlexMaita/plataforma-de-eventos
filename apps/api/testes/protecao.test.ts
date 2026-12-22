import { request } from 'node:http';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { ligarApi } from '../dist/montar.js';
import { comApi, espaco } from './apoio.js';

const { pedir, endereco } = comApi();

describe('proteção da API', () => {
  test('recusa pedido vindo de outra página', async () => {
    const { status, corpo } = await pedir('POST', '/espacos', { quem: 'organizacao', corpo: espaco, cabecalhos: { origin: 'https://outro.test' } });
    expect(status).toBe(403);
    expect(corpo.erro).toBe('origem-recusada');
  });

  test('recusa endereço que não é deste computador', async () => {
    const status = await new Promise((pronto) => request(`${endereco()}/api/situacao`, { headers: { host: 'palco.test' } }, (r) => { r.resume(); pronto(r.statusCode); }).end());
    expect(status).toBe(403);
  });

  test('JSON quebrado é 400, corpo grande é 413 e endereço errado é 404, no mesmo formato', async () => {
    expect((await pedir('POST', '/espacos', { quem: 'organizacao', corpo: '{"nome":' })).corpo).toEqual({ status: 400, erro: 'pedido-invalido', mensagem: 'O corpo do pedido precisa ser um JSON válido.' });
    expect((await pedir('POST', '/espacos', { quem: 'organizacao', corpo: { nome: 'a'.repeat(11_000) } })).corpo.status).toBe(413);
    expect((await pedir('GET', '/nada')).corpo).toEqual({ status: 404, erro: 'pedido-invalido', mensagem: 'Não há nada neste endereço.' });
  });
});

describe('entrega da tela', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'palco-'));
  let app: Awaited<ReturnType<typeof ligarApi>>;
  let raiz = '';
  beforeAll(async () => {
    writeFileSync(join(pasta, 'index.html'), '<title>Palco Aberto</title>');
    app = await ligarApi({ porta: 0, banco: ':memory:', pastaDaTela: pasta });
    raiz = await app.getUrl();
  });
  afterAll(async () => { await app.close(); rmSync(pasta, { recursive: true }); });

  test.each(['/', '/espacos', '/inscrever', '/avaliar'])('%s responde com a página e a política de conteúdo', async (caminho) => {
    const resposta = await fetch(raiz + caminho);
    expect(resposta.status).toBe(200);
    expect(await resposta.text()).toContain('Palco Aberto');
    expect(resposta.headers.get('content-security-policy')).toBe("default-src 'self'");
  });

  test.each(['/nada', '/package.json', '/..%2fpackage.json'])('%s é 404', async (caminho) => {
    expect((await fetch(raiz + caminho)).status).toBe(404);
  });
});
