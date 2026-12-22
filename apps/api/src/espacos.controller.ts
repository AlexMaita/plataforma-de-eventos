import { Body, Controller, Get, Post } from '@nestjs/common';
import type { Espaco, Pessoa } from '@palco/contratos';
import { NovoEspaco } from '@palco/contratos/entrada';
import { EspacosService } from './espacos.service.js';
import { Quem } from './pessoas.js';

@Controller('espacos')
export class EspacosController {
  constructor(private readonly espacos: EspacosService) {}

  @Get()
  listar(): Espaco[] {
    return this.espacos.listar();
  }

  @Post()
  cadastrar(@Quem('organizacao') _pessoa: Pessoa, @Body() novo: NovoEspaco): Espaco {
    return this.espacos.cadastrar(novo);
  }
}
