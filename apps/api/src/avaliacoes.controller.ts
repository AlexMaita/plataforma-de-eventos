import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import type { Pessoa, ProjetoParaAvaliar } from '@palco/contratos';
import { NovaAvaliacao } from '@palco/contratos/entrada';
import { AvaliacoesService } from './avaliacoes.service.js';
import { Quem } from './pessoas.js';

@Controller()
export class AvaliacoesController {
  constructor(private readonly avaliacoes: AvaliacoesService) {}

  /** Os projetos, com a situação de cada um para quem está avaliando. */
  @Get('avaliacoes')
  listar(@Quem('avaliador') pessoa: Pessoa): ProjetoParaAvaliar[] {
    return this.avaliacoes.listarPara(pessoa.id);
  }

  @Post('inscricoes/:id/avaliacoes')
  avaliar(@Quem('avaliador') pessoa: Pessoa, @Param('id', ParseIntPipe) id: number, @Body() nova: NovaAvaliacao): NovaAvaliacao {
    return this.avaliacoes.avaliar(pessoa.id, id, nova);
  }
}
