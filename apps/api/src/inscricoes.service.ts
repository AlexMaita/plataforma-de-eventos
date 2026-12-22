import { Injectable } from '@nestjs/common';
import type { Projeto } from '@palco/contratos';
import type { NovaInscricao } from '@palco/contratos/entrada';
import { conferirLimite, conferirPrazo } from '@palco/regras';
import { Banco } from './banco.js';
import { Recusa } from './erros.js';
import { nomeDe } from './pessoas.js';
import { Relogio } from './relogio.js';

export interface Inscricao extends Projeto { autor: string; enviadaEm: string }

// O e-mail de contato fica fora de propósito: nenhuma lista precisa dele.
const COLUNAS = 'id, autor, titulo, sinopse, linguagem, espaco_id AS espacoId, horario, estreia, enviada_em AS enviadaEm';
const ler = (linha: unknown): Inscricao => {
  const inscricao = linha as Omit<Inscricao, 'estreia' | 'artista'> & { estreia: number };
  return { ...inscricao, estreia: inscricao.estreia === 1, artista: nomeDe(inscricao.autor) };
};

/** Tira o que só o servidor usa. */
export const paraTodos = ({ autor: _autor, enviadaEm: _enviadaEm, ...projeto }: Inscricao): Projeto => projeto;

@Injectable()
export class InscricoesService {
  constructor(private readonly banco: Banco, private readonly relogio: Relogio) {}

  /** Só o que já tinha chegado na hora do relógio. */
  listar(): Inscricao[] {
    return this.banco.sql.prepare(`SELECT ${COLUNAS} FROM inscricoes WHERE enviada_em <= ? ORDER BY enviada_em, id`).all(this.relogio.agora().toISOString()).map(ler);
  }

  /** Conta e grava sem espera no meio, então dois pedidos juntos não passam pela mesma contagem. */
  inscrever(autor: string, { titulo, sinopse, linguagem, espacoId, horario, contato, estreia }: NovaInscricao): Inscricao {
    const agora = this.relogio.agora();
    conferirPrazo(agora);
    const { quantas } = this.banco.sql.prepare('SELECT count(*) AS quantas FROM inscricoes WHERE autor = ?').get(autor) as { quantas: number };
    conferirLimite(quantas);
    if (!this.banco.sql.prepare('SELECT 1 FROM espacos WHERE id = ?').get(espacoId)) throw new Recusa(404, 'espaco-inexistente', 'Esse espaço não existe. Escolha um da lista.');
    return ler(this.banco.sql
      .prepare(`INSERT INTO inscricoes (autor, titulo, sinopse, linguagem, espaco_id, horario, contato, estreia, enviada_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING ${COLUNAS}`)
      .get(autor, titulo, sinopse, linguagem, espacoId, horario, contato, Number(estreia), agora.toISOString()));
  }
}
