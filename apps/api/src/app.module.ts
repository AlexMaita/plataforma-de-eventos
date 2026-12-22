import { Module } from '@nestjs/common';
import type { DynamicModule } from '@nestjs/common';
import { AvaliacoesController } from './avaliacoes.controller.js';
import { AvaliacoesService } from './avaliacoes.service.js';
import { Banco } from './banco.js';
import { DemonstracaoController } from './demonstracao.controller.js';
import { EspacosController } from './espacos.controller.js';
import { EspacosService } from './espacos.service.js';
import { InscricoesController } from './inscricoes.controller.js';
import { InscricoesService } from './inscricoes.service.js';
import { ProgramacaoController } from './programacao.controller.js';
import { ProgramacaoService } from './programacao.service.js';
import { Relogio, RelogioDaDemonstracao } from './relogio.js';

@Module({})
export class AppModule {
  static com(banco: Banco): DynamicModule {
    return {
      module: AppModule,
      controllers: [DemonstracaoController, EspacosController, InscricoesController, AvaliacoesController, ProgramacaoController],
      providers: [
        { provide: Banco, useValue: banco },
        RelogioDaDemonstracao,
        { provide: Relogio, useExisting: RelogioDaDemonstracao },
        EspacosService,
        InscricoesService,
        AvaliacoesService,
        ProgramacaoService,
      ],
    };
  }
}
