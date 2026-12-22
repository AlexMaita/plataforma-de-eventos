import type { Espaco, Projeto } from '@palco/contratos';

/** Tudo aqui é inventado: pessoas, espaços, projetos e pareceres. A cidade é a fictícia Porto Aroeira. */
export const HORA_INICIAL = '2027-03-15T14:00:00-03:00';

export const ESPACOS: (Espaco & { cadastradoEm: string })[] = [
  { id: 1, nome: 'Galpão Três Rodas', endereco: 'Rua do Curtume, 48', capacidade: 180, dia: '2027-05-15', cadastradoEm: '2027-03-01T09:10:00-03:00' },
  { id: 2, nome: 'Coreto das Andorinhas', endereco: 'Largo da Estação Velha', capacidade: 90, dia: '2027-05-15', cadastradoEm: '2027-03-01T11:30:00-03:00' },
  { id: 3, nome: 'Casa Vira-Lata', endereco: 'Rua das Cigarras, 210', capacidade: 60, dia: '2027-05-15', cadastradoEm: '2027-03-02T15:00:00-03:00' },
  { id: 4, nome: 'Cine Lanterna', endereco: 'Travessa do Açude, 7', capacidade: 240, dia: '2027-05-16', cadastradoEm: '2027-03-02T16:20:00-03:00' },
  { id: 5, nome: 'Pátio do Moinho', endereco: 'Ladeira do Moinho, 15', capacidade: 120, dia: '2027-05-16', cadastradoEm: '2027-03-03T10:00:00-03:00' },
];

export const INSCRICOES: (Omit<Projeto, 'artista'> & { autor: string; enviadaEm: string })[] = [
  { id: 1, autor: 'odara', titulo: 'Baile de lata', linguagem: 'musica', espacoId: 1, horario: '19:00', estreia: false, enviadaEm: '2027-03-04T10:12:00-03:00', sinopse: 'Seis músicos tocam instrumentos feitos de latas de tinta. O público dança no meio da roda.' },
  { id: 2, autor: 'nilo', titulo: 'A sala de espera anda', linguagem: 'teatro', espacoId: 1, horario: '19:00', estreia: true, enviadaEm: '2027-03-05T18:40:00-03:00', sinopse: 'Uma fila que nunca chega ao guichê percorre o galpão, com a plateia dentro dela.' },
  { id: 3, autor: 'davi', titulo: 'Queda em dupla', linguagem: 'circo', espacoId: 1, horario: '19:00', estreia: false, enviadaEm: '2027-03-06T09:05:00-03:00', sinopse: 'Dois acrobatas dividem uma corda só e discutem, no alto, quem desce primeiro.' },
  { id: 4, autor: 'jurema', titulo: 'Correio de poemas', linguagem: 'literatura', espacoId: 2, horario: '15:00', estreia: true, enviadaEm: '2027-03-06T20:15:00-03:00', sinopse: 'Quem passa pelo coreto dita um recado. Ele volta em forma de poema, lido em voz alta.' },
  { id: 5, autor: 'taina', titulo: 'Passo de quem carrega', linguagem: 'danca', espacoId: 1, horario: '17:00', estreia: false, enviadaEm: '2027-03-08T14:30:00-03:00', sinopse: 'Quatro bailarinas dançam com caixas de feira na cabeça e nunca pousam o peso.' },
  { id: 6, autor: 'davi', titulo: 'Sopro de oficina', linguagem: 'musica', espacoId: 1, horario: '17:00', estreia: false, enviadaEm: '2027-03-09T11:00:00-03:00', sinopse: 'Um quinteto de sopros toca com o compressor e a serra da marcenaria ao lado.' },
  { id: 7, autor: 'jurema', titulo: 'Quem perdeu o ônibus', linguagem: 'teatro', espacoId: 3, horario: '21:00', estreia: false, enviadaEm: '2027-03-10T22:45:00-03:00', sinopse: 'Três desconhecidos passam a noite em um ponto e inventam o destino uns dos outros.' },
  { id: 8, autor: 'bene', titulo: 'Fio de prumo', linguagem: 'circo', espacoId: 4, horario: '17:00', estreia: true, enviadaEm: '2027-03-11T16:00:00-03:00', sinopse: 'Um pedreiro monta uma parede enquanto anda sobre a linha que mede o prumo dela.' },
  { id: 9, autor: 'nilo', titulo: 'Dança para teto baixo', linguagem: 'danca', espacoId: 4, horario: '17:00', estreia: false, enviadaEm: '2027-03-12T08:20:00-03:00', sinopse: 'O teto desce um palmo a cada música. A coreografia cabe no espaço que sobra.' },
  { id: 10, autor: 'taina', titulo: 'Vozes do varal', linguagem: 'musica', espacoId: 5, horario: '19:00', estreia: false, enviadaEm: '2027-03-13T19:30:00-03:00', sinopse: 'Um coro de vizinhas canta de janela a janela, com a roupa estendida no meio.' },
];

type Linha = [inscricao: number, avaliador: string, notas: [merito: number, acesso: number, viabilidade: number], parecer: string, feitaEm: string];

// Benê ainda tem projetos para avaliar. As notas de Baile de lata e A sala de espera anda empatam em 8,23.
export const AVALIACOES: Linha[] = [
  [1, 'zuleide', [9, 7, 8], 'Som próprio, feito com quase nada. A roda precisa de espaço para cadeira de rodas.', '2027-04-02T10:00:00-03:00'],
  [1, 'ivo', [10, 6, 7], 'O repertório é novo e o risco de barulho está previsto. Falta dizer como a vizinhança será avisada.', '2027-04-03T15:20:00-03:00'],
  [1, 'bene', [8, 9, 8], 'Convida quem nunca foi a um show. Os instrumentos já estão prontos.', '2027-04-08T09:00:00-03:00'],
  [2, 'zuleide', [8, 8, 9], 'A plateia entende a regra sem explicação. Pouco cenário, montagem rápida.', '2027-04-02T10:40:00-03:00'],
  [2, 'ivo', [8, 9, 8], 'Funciona com público de qualquer idade. O texto ainda repete a mesma ideia no fim.', '2027-04-03T16:00:00-03:00'],
  [2, 'bene', [8, 8, 9], 'Ideia clara, elenco pequeno e ensaio marcado no próprio galpão.', '2027-04-08T09:30:00-03:00'],
  [3, 'zuleide', [7, 8, 6], 'O número é bonito, mas o ponto de fixação da corda não foi vistoriado.', '2027-04-02T11:10:00-03:00'],
  [3, 'ivo', [8, 7, 7], 'Boa dupla. A discussão no alto precisa de microfone para chegar ao fundo.', '2027-04-04T10:00:00-03:00'],
  [3, 'bene', [7, 7, 7], 'Técnica segura e roteiro curto demais para o horário pedido.', '2027-04-08T10:00:00-03:00'],
  [4, 'zuleide', [8, 10, 9], 'Leva poesia para quem está só passando. Não depende de som nem de luz.', '2027-04-02T14:00:00-03:00'],
  [4, 'ivo', [7, 9, 9], 'Simples e bem planejado. A leitura precisa de um plano para dia de chuva.', '2027-04-04T11:00:00-03:00'],
  [5, 'zuleide', [7, 9, 8], 'Fala do trabalho da feira com quem vive dele. A descrição da música ficou vaga.', '2027-04-03T09:00:00-03:00'],
  [5, 'ivo', [8, 8, 7], 'Pesquisa séria de movimento. As caixas pedem ensaio a mais no piso do galpão.', '2027-04-04T14:00:00-03:00'],
  [6, 'zuleide', [8, 6, 7], 'Arranjos cuidadosos. O barulho das máquinas pode afastar parte do público.', '2027-04-03T09:40:00-03:00'],
  [6, 'ivo', [7, 7, 8], 'Quinteto experiente. Falta dizer quem opera a serra durante a apresentação.', '2027-04-04T15:00:00-03:00'],
  [7, 'zuleide', [8, 7, 8], 'Diálogo rápido e cenário mínimo. O final aberto combina com o horário.', '2027-04-03T10:30:00-03:00'],
  [8, 'zuleide', [8, 7, 7], 'Imagem forte e fácil de guardar. A parede precisa de tempo de desmontagem.', '2027-04-03T11:00:00-03:00'],
  [8, 'ivo', [8, 7, 7], 'Número original. O prazo de montagem está apertado para a sala.', '2027-04-04T16:00:00-03:00'],
  [9, 'zuleide', [8, 9, 4], 'Ótima ideia para sala pequena, mas o teto móvel não tem orçamento.', '2027-04-03T11:30:00-03:00'],
  [9, 'ivo', [8, 7, 7], 'Coreografia inventiva. Seria bom ter uma versão com o teto parado.', '2027-04-04T17:00:00-03:00'],
  [10, 'zuleide', [9, 9, 9], 'O bairro inteiro participa. O pátio já tem as janelas e o eco certo.', '2027-04-02T16:00:00-03:00'],
  [10, 'ivo', [9, 8, 9], 'Coro afinado e ideia bem resolvida para o lugar.', '2027-04-04T18:00:00-03:00'],
  [10, 'bene', [8, 9, 9], 'Gente que mora ali cantando para quem mora ali. Montagem de uma hora.', '2027-04-08T11:00:00-03:00'],
];
