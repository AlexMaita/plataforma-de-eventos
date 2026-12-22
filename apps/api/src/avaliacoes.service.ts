import { Injectable } from '@nestjs/common';
import type { ProjetoParaAvaliar } from '@palco/contratos';
import type { NovaAvaliacao } from '@palco/contratos/entrada';
import { conferirAvaliacao } from '@palco/regras';
import { Banco } from './banco.js';
import { Recusa } from './erros.js';
import { InscricoesService, paraTodos } from './inscricoes.service.js';
import { Relogio } from './relogio.js';

export interface Avaliacao extends NovaAvaliacao { inscricaoId: number; avaliador: string }

@Injectable()
export class AvaliacoesService {
  constructor(private readonly banco: Banco, private readonly relogio: Relogio, private readonly inscricoes: InscricoesService) {}

  /** Só as que já tinham chegado na hora do relógio. */
  listar(): Avaliacao[] {
    return this.banco.sql
      .prepare('SELECT inscricao_id AS inscricaoId, avaliador, merito, acesso, viabilidade, parecer FROM avaliacoes WHERE feita_em <= ? ORDER BY feita_em')
      .all(this.relogio.agora().toISOString()) as unknown as Avaliacao[];
  }

  listarPara(avaliador: string): ProjetoParaAvaliar[] {
    const minhas = new Map(this.listar().filter((a) => a.avaliador === avaliador).map(({ inscricaoId, avaliador: _avaliador, ...avaliacao }) => [inscricaoId, avaliacao]));
    return this.inscricoes.listar().map((inscricao) => ({ ...paraTodos(inscricao), proprio: inscricao.autor === avaliador, avaliacao: minhas.get(inscricao.id) ?? null }));
  }

  avaliar(avaliador: string, inscricaoId: number, nova: NovaAvaliacao): NovaAvaliacao {
    const inscricao = this.inscricoes.listar().find(({ id }) => id === inscricaoId);
    if (!inscricao) throw new Recusa(404, 'projeto-inexistente', 'Esse projeto não existe. Volte para a lista e escolha outro.');
    const agora = this.relogio.agora();
    const jaAvaliou = this.banco.sql.prepare('SELECT 1 FROM avaliacoes WHERE inscricao_id = ? AND avaliador = ?').get(inscricaoId, avaliador) !== undefined;
    conferirAvaliacao({ agora, autor: inscricao.autor, avaliador, jaAvaliou });
    const { merito, acesso, viabilidade, parecer } = nova;
    this.banco.sql.prepare('INSERT INTO avaliacoes VALUES (?, ?, ?, ?, ?, ?, ?)').run(inscricaoId, avaliador, merito, acesso, viabilidade, parecer, agora.toISOString());
    return nova;
  }
}
