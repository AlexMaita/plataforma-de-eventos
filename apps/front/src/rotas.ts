import type { Routes } from '@angular/router';
import { PAGINAS } from '@palco/contratos';
import { PaginaAvaliacao } from './paginas/avaliacao';
import { PaginaEspaco } from './paginas/espaco';
import { PaginaInscricao } from './paginas/inscricao';
import { PaginaProgramacao } from './paginas/programacao';

export const ROTAS: Routes = [
  { path: PAGINAS.programacao, pathMatch: 'full', component: PaginaProgramacao, title: 'Programação, Palco Aberto' },
  { path: PAGINAS.espaco, component: PaginaEspaco, title: 'Cadastrar espaço, Palco Aberto' },
  { path: PAGINAS.inscricao, component: PaginaInscricao, title: 'Inscrever projeto, Palco Aberto' },
  { path: PAGINAS.avaliacao, component: PaginaAvaliacao, title: 'Avaliar projetos, Palco Aberto' },
  { path: '**', redirectTo: PAGINAS.programacao },
];
