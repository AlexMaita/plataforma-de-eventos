import { LIMITES, porExtenso, PRAZOS } from '@palco/contratos';
import { faseEm } from './fases.js';

/** O pedido está bem escrito, mas o edital não permite. */
export class RegraViolada extends Error {
  constructor(readonly regra: string, mensagem: string) {
    super(mensagem);
  }
}

const ULTIMO_SEGUNDO = new Date(new Date(PRAZOS.encerramento).getTime() - 1000);

/** Vale para espaço e para projeto. */
export function conferirPrazo(agora: Date): void {
  const fase = faseEm(agora);
  if (fase === 'antes') throw new RegraViolada('inscricoes-nao-abertas', `As inscrições abrem em ${porExtenso(PRAZOS.abertura)}.`);
  if (fase !== 'inscricoes') throw new RegraViolada('inscricoes-encerradas', `As inscrições foram até ${porExtenso(ULTIMO_SEGUNDO)}.`);
}

export function conferirLimite(jaInscritas: number): void {
  if (jaInscritas < LIMITES.inscricoesPorPessoa) return;
  throw new RegraViolada('limite-de-inscricoes', `O edital aceita ${LIMITES.inscricoesPorPessoa} inscrições por pessoa, e você já fez ${jaInscritas}.`);
}

export function conferirAvaliacao({ agora, autor, avaliador, jaAvaliou }: { agora: Date; autor: string; avaliador: string; jaAvaliou: boolean }): void {
  const fase = faseEm(agora);
  if (fase === 'resultado') throw new RegraViolada('resultado-publicado', 'O resultado já saiu, e as notas não mudam mais.');
  if (fase !== 'avaliacao') throw new RegraViolada('avaliacao-nao-aberta', `A avaliação começa em ${porExtenso(PRAZOS.encerramento)}, depois que as inscrições fecham.`);
  if (autor === avaliador) throw new RegraViolada('conflito-de-interesse', 'Você inscreveu este projeto. Há conflito de interesse, e outra pessoa precisa avaliar.');
  if (jaAvaliou) throw new RegraViolada('avaliacao-repetida', 'Você já avaliou este projeto. O edital aceita uma avaliação por pessoa.');
}
