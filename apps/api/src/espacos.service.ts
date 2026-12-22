import { Injectable } from '@nestjs/common';
import type { Espaco } from '@palco/contratos';
import type { NovoEspaco } from '@palco/contratos/entrada';
import { conferirPrazo, RegraViolada } from '@palco/regras';
import { Banco, chaveDoNome } from './banco.js';
import { Relogio } from './relogio.js';

const COLUNAS = 'id, nome, endereco, capacidade, dia';

@Injectable()
export class EspacosService {
  constructor(private readonly banco: Banco, private readonly relogio: Relogio) {}

  /** Só o que já existia na hora do relógio. */
  listar(): Espaco[] {
    return this.banco.sql.prepare(`SELECT ${COLUNAS} FROM espacos WHERE cadastrado_em <= ? ORDER BY id`).all(this.relogio.agora().toISOString()) as unknown as Espaco[];
  }

  cadastrar({ nome, endereco, capacidade, dia }: NovoEspaco): Espaco {
    const agora = this.relogio.agora();
    conferirPrazo(agora);
    const chave = chaveDoNome(nome);
    if (this.banco.sql.prepare('SELECT 1 FROM espacos WHERE chave = ? AND dia = ?').get(chave, dia)) {
      throw new RegraViolada('espaco-repetido', `"${nome}" já está cadastrado nesse dia.`);
    }
    return this.banco.sql
      .prepare(`INSERT INTO espacos (nome, chave, endereco, capacidade, dia, cadastrado_em) VALUES (?, ?, ?, ?, ?, ?) RETURNING ${COLUNAS}`)
      .get(nome, chave, endereco, capacidade, dia, agora.toISOString()) as unknown as Espaco;
  }
}
