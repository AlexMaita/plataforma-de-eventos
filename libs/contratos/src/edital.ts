export type Fase = 'antes' | 'inscricoes' | 'avaliacao' | 'resultado';

/** O encerramento é a primeira hora em que já não se aceita inscrição. */
export const PRAZOS = {
  abertura: '2027-03-01T00:00:00-03:00',
  encerramento: '2027-04-01T00:00:00-03:00',
  resultado: '2027-04-15T09:00:00-03:00',
} as const;

export const DIAS = ['2027-05-15', '2027-05-16'] as const;
export type Dia = (typeof DIAS)[number];

export const HORARIOS = ['15:00', '17:00', '19:00', '21:00'] as const;
export type Horario = (typeof HORARIOS)[number];

export const LINGUAGENS = ['musica', 'teatro', 'danca', 'circo', 'literatura'] as const;
export type Linguagem = (typeof LINGUAGENS)[number];
export const NOME_DA_LINGUAGEM: Record<Linguagem, string> = {
  musica: 'Música',
  teatro: 'Teatro',
  danca: 'Dança',
  circo: 'Circo',
  literatura: 'Literatura',
};

export const CRITERIOS = ['merito', 'acesso', 'viabilidade'] as const;
export type Criterio = (typeof CRITERIOS)[number];
export const NOME_DO_CRITERIO: Record<Criterio, string> = {
  merito: 'Mérito artístico',
  acesso: 'Acesso do público',
  viabilidade: 'Viabilidade',
};
/** Somam 10. Com notas de 0 a 10, cada avaliação vale de 0 a 100 pontos. */
export const PESOS: Record<Criterio, number> = { merito: 5, acesso: 3, viabilidade: 2 };

export const LIMITES = {
  nome: { min: 3, max: 60 },
  endereco: { min: 5, max: 120 },
  capacidade: { min: 40, max: 5000 },
  titulo: { min: 3, max: 60 },
  sinopse: { min: 20, max: 400 },
  nota: { min: 0, max: 10 },
  parecer: { min: 20, max: 600 },
  inscricoesPorPessoa: 2,
} as const;

/** Endereços da tela. O front usa como rotas, e a API usa para saber o que responder com a página. */
export const PAGINAS = { programacao: '', espaco: 'espacos', inscricao: 'inscrever', avaliacao: 'avaliar' } as const;
