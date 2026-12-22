import { Injectable } from '@nestjs/common';
import type { Bloco, Espaco, Programacao } from '@palco/contratos';
import { classificar, faseEm } from '@palco/regras';
import { AvaliacoesService } from './avaliacoes.service.js';
import type { Avaliacao } from './avaliacoes.service.js';
import { EspacosService } from './espacos.service.js';
import { InscricoesService, paraTodos } from './inscricoes.service.js';
import type { Inscricao } from './inscricoes.service.js';
import { PESSOAS } from './pessoas.js';
import { Relogio } from './relogio.js';

const AVALIADORES = PESSOAS.filter(({ papeis }) => papeis.includes('avaliador')).map(({ id }) => id);

@Injectable()
export class ProgramacaoService {
  constructor(private readonly espacos: EspacosService, private readonly inscricoes: InscricoesService, private readonly avaliacoes: AvaliacoesService, private readonly relogio: Relogio) {}

  ler(): Programacao {
    const fase = faseEm(this.relogio.agora());
    const espacos = this.espacos.listar();
    const avaliacoes = this.avaliacoes.listar();
    const disputas = Object.values(Object.groupBy(this.inscricoes.listar(), ({ espacoId, horario }) => `${espacoId} ${horario}`));
    const blocos = disputas.map((disputa) => montarBloco(disputa!, espacos, avaliacoes, fase === 'resultado'));
    return { fase, espacos, blocos };
  }
}

function montarBloco(disputa: Inscricao[], espacos: Espaco[], avaliacoes: Avaliacao[], publicar: boolean): Bloco {
  const { espacoId, horario } = disputa[0]!;
  const notasDe = (id: number) => avaliacoes.filter(({ inscricaoId }) => inscricaoId === id);
  const { ordem, desempate } = classificar(disputa.map(({ id, enviadaEm }) => ({ id, enviadaEm, notas: notasDe(id) })));
  const projetos = disputa.map((inscricao) => {
    const classificado = ordem.find(({ id }) => id === inscricao.id);
    return {
      ...paraTodos(inscricao),
      pareceres: notasDe(inscricao.id).length,
      pareceresEsperados: AVALIADORES.filter((id) => id !== inscricao.autor).length,
      resultado: publicar && classificado ? { colocacao: classificado.colocacao, nota: classificado.nota, medias: classificado.medias } : null,
    };
  });
  const posicao = (projeto: (typeof projetos)[number]) => projeto.resultado?.colocacao ?? Infinity;
  if (publicar) projetos.sort((a, b) => (posicao(a) === posicao(b) ? 0 : posicao(a) - posicao(b)));
  return { dia: espacos.find(({ id }) => id === espacoId)!.dia, espacoId, horario, projetos, desempate: publicar ? desempate : null };
}
