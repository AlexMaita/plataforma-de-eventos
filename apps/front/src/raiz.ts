import { ApplicationRef, Component, inject, viewChild } from '@angular/core';
import type { ElementRef } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PAGINAS } from '@palco/contratos';
import { filter, skip } from 'rxjs';
import { Edital } from './estado/edital';
import { erroDaApi } from './estado/envio';
import { ListaDosBastidores } from './partes/bastidores';
import { Controles } from './partes/controles';

@Component({
  selector: 'app-raiz',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Controles, ListaDosBastidores],
  templateUrl: './raiz.html',
})
export class Raiz {
  protected readonly edital = inject(Edital);
  protected readonly erro = erroDaApi;
  protected readonly menu = [
    { caminho: PAGINAS.programacao, nome: 'Programação' },
    { caminho: PAGINAS.espaco, nome: 'Cadastrar espaço' },
    { caminho: PAGINAS.inscricao, nome: 'Inscrever projeto' },
    { caminho: PAGINAS.avaliacao, nome: 'Avaliar' },
  ];
  private readonly conteudo = viewChild.required<ElementRef<HTMLElement>>('conteudo');

  constructor() {
    const aplicacao = inject(ApplicationRef);
    inject(Router).events.pipe(filter((evento) => evento instanceof NavigationEnd), skip(1)).subscribe(() => {
      // Sem isto, a página aparece antes de os campos se ligarem ao modelo, e o que for digitado nesse instante some.
      aplicacao.tick();
      // Quem usa leitor de tela precisa saber que a página mudou. A primeira carga fica como está.
      this.irAoConteudo();
    });
  }

  protected irAoConteudo(): void {
    this.conteudo().nativeElement.focus();
  }
}
