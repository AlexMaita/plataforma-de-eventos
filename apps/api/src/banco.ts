import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { AVALIACOES, ESPACOS, HORA_INICIAL, INSCRICOES } from './semente.js';

// As horas ficam em UTC, no formato ISO. Assim a comparação de texto do SQLite é a comparação de tempo.
const TABELAS = `
  CREATE TABLE IF NOT EXISTS relogio (agora TEXT NOT NULL) STRICT;
  CREATE TABLE IF NOT EXISTS espacos (
    id INTEGER PRIMARY KEY, nome TEXT NOT NULL, chave TEXT NOT NULL, endereco TEXT NOT NULL,
    capacidade INTEGER NOT NULL, dia TEXT NOT NULL, cadastrado_em TEXT NOT NULL,
    UNIQUE (chave, dia)
  ) STRICT;
  CREATE TABLE IF NOT EXISTS inscricoes (
    id INTEGER PRIMARY KEY, autor TEXT NOT NULL, titulo TEXT NOT NULL, sinopse TEXT NOT NULL, linguagem TEXT NOT NULL,
    espaco_id INTEGER NOT NULL REFERENCES espacos (id), horario TEXT NOT NULL, contato TEXT NOT NULL,
    estreia INTEGER NOT NULL, enviada_em TEXT NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS avaliacoes (
    inscricao_id INTEGER NOT NULL REFERENCES inscricoes (id), avaliador TEXT NOT NULL,
    merito INTEGER NOT NULL, acesso INTEGER NOT NULL, viabilidade INTEGER NOT NULL, parecer TEXT NOT NULL, feita_em TEXT NOT NULL,
    PRIMARY KEY (inscricao_id, avaliador)
  ) STRICT;
`;

/** O `NOCASE` do SQLite só conhece letra sem acento. "GALPÃO" e "galpão" precisam dar a mesma chave. */
export const chaveDoNome = (nome: string) => nome.toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');

export class Banco {
  readonly sql: DatabaseSync;

  constructor(caminho: string) {
    if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
    this.sql = new DatabaseSync(caminho);
    this.sql.exec(TABELAS);
    if (!this.sql.prepare('SELECT 1 FROM relogio').get()) this.recomecar();
  }

  /** Apaga tudo e põe os dados fictícios do começo. */
  recomecar(): void {
    this.sql.exec('BEGIN; DELETE FROM avaliacoes; DELETE FROM inscricoes; DELETE FROM espacos; DELETE FROM relogio;');
    const utc = (hora: string) => new Date(hora).toISOString();
    this.sql.prepare('INSERT INTO relogio VALUES (?)').run(utc(HORA_INICIAL));
    const espaco = this.sql.prepare('INSERT INTO espacos VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const e of ESPACOS) espaco.run(e.id, e.nome, chaveDoNome(e.nome), e.endereco, e.capacidade, e.dia, utc(e.cadastradoEm));
    const inscricao = this.sql.prepare('INSERT INTO inscricoes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const i of INSCRICOES) inscricao.run(i.id, i.autor, i.titulo, i.sinopse, i.linguagem, i.espacoId, i.horario, `${i.autor}@exemplo.test`, Number(i.estreia), utc(i.enviadaEm));
    const avaliacao = this.sql.prepare('INSERT INTO avaliacoes VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const [id, avaliador, [merito, acesso, viabilidade], parecer, feitaEm] of AVALIACOES) avaliacao.run(id, avaliador, merito, acesso, viabilidade, parecer, utc(feitaEm));
    this.sql.exec('COMMIT');
  }
}
