import { resolve } from 'node:path';
import { ligarApi } from './montar.js';

const porta = Number(process.env['PORTA']) || 4252;
const banco = process.env['PALCO_BANCO'] || resolve(import.meta.dirname, '../../../.dados/palco.sqlite');

try {
  await ligarApi({ porta, banco, pastaDaTela: resolve(import.meta.dirname, '../../front/dist/browser') });
  console.log(`Palco Aberto em http://127.0.0.1:${porta}`);
} catch (erro) {
  const ocupada = (erro as NodeJS.ErrnoException).code === 'EADDRINUSE';
  console.error(ocupada ? `A porta ${porta} já está em uso. Feche o que está nela ou escolha outra em PORTA_DA_TELA.` : erro);
  process.exit(1);
}
