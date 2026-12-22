import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

// Os passos estão em ../jornada.md. Aqui cada elemento é achado pelo papel e pelo nome que um leitor de tela anuncia.

const abrir = (page: Page, pagina: string) => page.getByRole('link', { name: pagina, exact: true }).click();
const usarComo = (page: Page, pessoa: string) => page.getByLabel('Quem está usando').selectOption(pessoa);
const enviar = (page: Page, botao: string) => page.getByRole('button', { name: botao, exact: true }).click();
async function mudarData(page: Page, data: string, marca: string) {
  await page.getByRole('group', { name: 'Que dia é hoje' }).getByRole('button', { name: data, exact: true }).click();
  await expect(page.getByText(`O relógio marca ${marca}.`)).toBeVisible();
}

async function preencherProjeto(page: Page) {
  await page.getByLabel('Título').fill('Catraca');
  await page.getByLabel('Sinopse').fill('Uma catraca de ônibus vira parceira de dança.');
  await page.getByRole('radio', { name: 'Dança' }).check();
  await page.getByLabel('Espaço').selectOption('Coreto das Andorinhas, sábado, 90 lugares');
  await page.getByLabel('Horário').selectOption('21:00');
  await page.getByLabel('E-mail de contato').fill('odara@exemplo.test');
}

async function darNotas(page: Page, projeto: string, notas: Record<string, string>, parecer: string) {
  await page.getByRole('button', { name: projeto }).click();
  for (const [criterio, nota] of Object.entries(notas)) {
    await page.getByRole('group', { name: criterio }).getByRole('radio', { name: nota, exact: true }).check();
  }
  await page.getByLabel('Parecer').fill(parecer);
  await enviar(page, 'Enviar avaliação');
}

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/recomecar');
  await page.goto('/');
});

test('1. Enviar vazio', async ({ page }) => {
  const enviados: string[] = [];
  page.on('request', (pedido) => { if (pedido.method() === 'POST') enviados.push(pedido.url()); });
  await abrir(page, 'Cadastrar espaço');
  await enviar(page, 'Cadastrar espaço');

  const erros = {
    'Nome do espaço': /3 a 60 letras/,
    'Endereço': /5 a 120 letras/,
    'Quantas pessoas cabem': /40 pessoas ou mais/,
    'Dia em que abre': /um dos dias/,
  };
  for (const [campo, erro] of Object.entries(erros)) await expect(page.getByLabel(campo)).toHaveAccessibleDescription(erro);
  await expect(page.getByLabel('Nome do espaço')).toBeFocused();
  expect(enviados).toEqual([]);
});

test('2. Cadastrar espaço', async ({ page }) => {
  await abrir(page, 'Cadastrar espaço');
  await page.getByLabel('Nome do espaço').fill('Salão Canário');
  await page.getByLabel('Endereço').fill('Rua do Cais, 12');
  await page.getByLabel('Quantas pessoas cabem').fill('40');
  await page.getByLabel('Dia em que abre').selectOption('sábado, 15 de maio');
  await enviar(page, 'Cadastrar espaço');

  await expect(page.getByText('Salão Canário está cadastrado para sábado, com 40 lugares.')).toBeVisible();
  await expect(page.getByLabel('Nome do espaço')).toHaveValue('');
  await abrir(page, 'Programação');
  await expect(page.getByRole('group', { name: 'Salão Canário, 15h' })).toContainText('Livre');
});

test('3. Inscrever projeto', async ({ page }) => {
  await usarComo(page, 'Odara Quixaba (artista)');
  await abrir(page, 'Inscrever projeto');
  await preencherProjeto(page);
  const previa = page.getByRole('complementary', { name: 'Prévia da folha' });
  await expect(previa.getByRole('heading', { name: 'Catraca' })).toBeVisible();
  await expect(previa).toContainText('Dança');
  await enviar(page, 'Inscrever projeto');

  await expect(page.getByText('Inscrição 11 recebida: Catraca.')).toBeVisible();
  await expect(page.getByLabel('Título')).toHaveValue('');
  await page.getByRole('link', { name: 'Ver na programação' }).click();
  await expect(page.getByRole('group', { name: 'Coreto das Andorinhas, 21h' }).getByRole('heading', { name: 'Catraca' })).toBeVisible();
});

test('4. Depois do prazo', async ({ page }) => {
  await usarComo(page, 'Odara Quixaba (artista)');
  await abrir(page, 'Inscrever projeto');
  await preencherProjeto(page);
  await mudarData(page, '1 abr 0h, encerrou', '1º de abril de 2027, 0h');
  await enviar(page, 'Inscrever projeto');

  await expect(page.getByRole('alert')).toHaveText('As inscrições foram até 31 de março de 2027, 23h59.');
  await expect(page.getByLabel('Título')).toHaveValue('Catraca');
});

test('5. Avaliar', async ({ page }) => {
  await mudarData(page, '5 abr avaliação', '5 de abril de 2027, 10h');
  await usarComo(page, 'Benê Sarandi (artista e avaliação)');
  await abrir(page, 'Avaliar');
  await darNotas(page, 'Correio de poemas', { 'Mérito': '9', 'Acesso': '7', 'Viabilidade': '8' }, 'Poesia para quem passa, sem depender de som.');

  await expect(page.getByRole('button', { name: 'Correio de poemas' })).toContainText('Avaliado');
  await abrir(page, 'Programação');
  await expect(page.getByRole('group', { name: 'Coreto das Andorinhas, 15h' })).toContainText('3 de 3 pareceres');
});

test('6. Projeto próprio', async ({ page }) => {
  await mudarData(page, '5 abr avaliação', '5 de abril de 2027, 10h');
  await usarComo(page, 'Benê Sarandi (artista e avaliação)');
  await abrir(page, 'Avaliar');
  await darNotas(page, 'Fio de prumo', { 'Mérito': '10', 'Acesso': '10', 'Viabilidade': '10' }, 'Gosto muito do meu próprio número.');

  await expect(page.getByRole('alert')).toContainText('conflito de interesse');
  await expect(page.getByRole('button', { name: 'Fio de prumo' })).toContainText('Seu projeto');
});

test('7. Resultado com desempate', async ({ page }) => {
  await mudarData(page, '15 abr resultado', '15 de abril de 2027, 9h');
  const bloco = page.getByRole('group', { name: 'Galpão Três Rodas, 19h' });
  await expect(bloco.getByRole('heading', { level: 4 })).toHaveText(['Baile de lata', 'A sala de espera anda', 'Queda em dupla']);
  await expect(bloco.getByText('8,23', { exact: true })).toHaveCount(2);
  await expect(bloco).toContainText('Decidiu o mérito artístico: 9,00 a 8,00.');
});
