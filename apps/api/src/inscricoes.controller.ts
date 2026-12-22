import { Body, Controller, Get, Post } from '@nestjs/common';
import type { Pessoa, Projeto } from '@palco/contratos';
import { NovaInscricao } from '@palco/contratos/entrada';
import { InscricoesService, paraTodos } from './inscricoes.service.js';
import { Quem } from './pessoas.js';

@Controller('inscricoes')
export class InscricoesController {
  constructor(private readonly inscricoes: InscricoesService) {}

  @Get()
  listar(): Projeto[] {
    return this.inscricoes.listar().map(paraTodos);
  }

  @Post()
  inscrever(@Quem('artista') pessoa: Pessoa, @Body() nova: NovaInscricao): Projeto {
    return paraTodos(this.inscricoes.inscrever(pessoa.id, nova));
  }
}
