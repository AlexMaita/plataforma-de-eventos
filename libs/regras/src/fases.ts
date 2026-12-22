import { PRAZOS } from '@palco/contratos';
import type { Fase } from '@palco/contratos';

export function faseEm(agora: Date): Fase {
  if (agora < new Date(PRAZOS.abertura)) return 'antes';
  if (agora < new Date(PRAZOS.encerramento)) return 'inscricoes';
  if (agora < new Date(PRAZOS.resultado)) return 'avaliacao';
  return 'resultado';
}
