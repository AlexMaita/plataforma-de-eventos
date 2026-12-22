import { Inject, Injectable } from '@nestjs/common';
import { Banco } from './banco.js';

/** Toda regra de prazo pergunta a hora aqui. Para usar a hora real, basta outra classe com `agora()` no módulo. */
export abstract class Relogio {
  abstract agora(): Date;
}

/** Fica parado na hora escolhida na tela, até a próxima escolha. */
@Injectable()
export class RelogioDaDemonstracao extends Relogio {
  constructor(@Inject(Banco) private readonly banco: Banco) {
    super();
  }

  agora(): Date {
    const { agora } = this.banco.sql.prepare('SELECT agora FROM relogio').get() as { agora: string };
    return new Date(agora);
  }

  ajustar(hora: Date): void {
    this.banco.sql.prepare('UPDATE relogio SET agora = ?').run(hora.toISOString());
  }
}
