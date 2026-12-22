import { Body, Controller, Get, HttpCode, Inject, Post, Put } from '@nestjs/common';
import type { Situacao } from '@palco/contratos';
import { NovaHora } from '@palco/contratos/entrada';
import { faseEm } from '@palco/regras';
import { Banco } from './banco.js';
import { PESSOAS } from './pessoas.js';
import { RelogioDaDemonstracao } from './relogio.js';

/** O que existe só para demonstrar: escolher a hora, listar as pessoas inventadas e recomeçar. */
@Controller()
export class DemonstracaoController {
  constructor(@Inject(RelogioDaDemonstracao) private readonly relogio: RelogioDaDemonstracao, @Inject(Banco) private readonly banco: Banco) {}

  @Get('situacao')
  situacao(): Situacao {
    const agora = this.relogio.agora();
    return { agora: agora.toISOString(), fase: faseEm(agora), pessoas: PESSOAS };
  }

  @Put('relogio')
  ajustar(@Body() { agora }: NovaHora): Situacao {
    this.relogio.ajustar(new Date(agora));
    return this.situacao();
  }

  @Post('recomecar')
  @HttpCode(200)
  recomecar(): Situacao {
    this.banco.recomecar();
    return this.situacao();
  }
}
