import { CRITERIOS, PESOS } from '@palco/contratos';
import type { Criterio, Desempate, Resultado } from '@palco/contratos';

export type Notas = Record<Criterio, number>;
export interface Concorrente { id: number; enviadaEm: string; notas: Notas[] }
export interface Classificado extends Resultado { id: number }

/** Média em centésimos, com uma divisão só. O empate é comparado nesse número, que é o publicado. */
const media = (valores: number[], centesimos: number) => Math.round((valores.reduce((a, b) => a + b, 0) * centesimos) / valores.length);
const pontos = (notas: Notas) => CRITERIOS.reduce((soma, criterio) => soma + notas[criterio] * PESOS[criterio], 0);

function medir({ id, enviadaEm, notas }: Concorrente) {
  return {
    id,
    enviadaEm: Date.parse(enviadaEm),
    nota: media(notas.map(pontos), 10), // de 0 a 100 pontos, então um ponto vale dez centésimos
    merito: media(notas.map((n) => n.merito), 100),
    acesso: media(notas.map((n) => n.acesso), 100),
    viabilidade: media(notas.map((n) => n.viabilidade), 100),
  };
}
type Medido = ReturnType<typeof medir>;

/** A ordem do edital: nota, depois mérito, depois acesso, depois quem se inscreveu primeiro. */
function comparar(a: Medido, b: Medido): number {
  return b.nota - a.nota || b.merito - a.merito || b.acesso - a.acesso || a.enviadaEm - b.enviadaEm || a.id - b.id;
}

function oQueDecidiu(primeiro: Medido, segundo: Medido): Desempate | null {
  if (primeiro.nota !== segundo.nota) return null;
  if (primeiro.merito !== segundo.merito) return 'merito';
  if (primeiro.acesso !== segundo.acesso) return 'acesso';
  return 'antiguidade';
}

/** Projeto sem avaliação fica fora da ordem. */
export function classificar(concorrentes: Concorrente[]): { ordem: Classificado[]; desempate: Desempate | null } {
  const medidos = concorrentes.filter(({ notas }) => notas.length > 0).map(medir).sort(comparar);
  const [primeiro, segundo] = medidos;
  return {
    ordem: medidos.map(({ id, nota, merito, acesso, viabilidade }, i) => ({
      id, colocacao: i + 1, nota: nota / 100, medias: { merito: merito / 100, acesso: acesso / 100, viabilidade: viabilidade / 100 },
    })),
    desempate: primeiro && segundo ? oQueDecidiu(primeiro, segundo) : null,
  };
}
