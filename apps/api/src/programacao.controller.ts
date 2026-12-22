import { Controller, Get } from '@nestjs/common';
import type { Programacao } from '@palco/contratos';
import { ProgramacaoService } from './programacao.service.js';

@Controller('programacao')
export class ProgramacaoController {
  constructor(private readonly programacao: ProgramacaoService) {}

  @Get()
  ler(): Programacao {
    return this.programacao.ler();
  }
}
