import type { Criterio, Dia, Fase, Horario, Linguagem } from './edital.js';
import type { NovaAvaliacao, NovoEspaco } from './entrada.js';

export type Papel = 'organizacao' | 'artista' | 'avaliador';
export interface Pessoa { id: string; nome: string; papeis: Papel[] }

export interface Situacao { agora: string; fase: Fase; pessoas: Pessoa[] }

export interface Espaco extends NovoEspaco { id: number }

/** O que qualquer pessoa pode ler. O e-mail de contato não faz parte. */
export interface Projeto {
  id: number;
  titulo: string;
  sinopse: string;
  linguagem: Linguagem;
  estreia: boolean;
  artista: string;
  espacoId: number;
  horario: Horario;
}

export interface Resultado { colocacao: number; nota: number; medias: Record<Criterio, number> }
export type Desempate = 'merito' | 'acesso' | 'antiguidade';

export interface ProjetoNoBloco extends Projeto {
  pareceres: number;
  pareceresEsperados: number;
  /** Nulo antes da data do resultado e quando ninguém avaliou. */
  resultado: Resultado | null;
}

export interface Bloco {
  dia: Dia;
  espacoId: number;
  horario: Horario;
  /** No resultado, em ordem de classificação. Antes, em ordem de inscrição. */
  projetos: ProjetoNoBloco[];
  desempate: Desempate | null;
}

export interface Programacao { fase: Fase; espacos: Espaco[]; blocos: Bloco[] }

export interface ProjetoParaAvaliar extends Projeto { proprio: boolean; avaliacao: NovaAvaliacao | null }

export interface ErroDaApi {
  status: number;
  /** Nome curto, para o código decidir. A mensagem é para a pessoa. */
  erro: string;
  mensagem: string;
  campos?: { campo: string; mensagens: string[] }[];
}
