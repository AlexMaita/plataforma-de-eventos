import type { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { HttpResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Edital } from './edital';
import { erroDaApi } from './envio';

export interface Linha { numero: number; metodo: string; caminho: string; quem: string; status: number; regra: string; ms: number }

/** As últimas respostas da API, para mostrar o que acontece atrás da tela. */
@Injectable({ providedIn: 'root' })
export class Bastidores {
  private total = 0;
  readonly linhas = signal<Linha[]>([]);

  anotar(linha: Omit<Linha, 'numero'>): void {
    this.linhas.update((antes) => [{ numero: ++this.total, ...linha }, ...antes].slice(0, 12));
  }
}

/** Todo pedido diz quem está usando, e toda resposta vira uma linha nos bastidores. */
export const identificarERegistrar: HttpInterceptorFn = (pedido, seguir) => {
  const bastidores = inject(Bastidores);
  const quem = inject(Edital).quem();
  const inicio = performance.now();
  const anotar = (status: number, regra: string) =>
    bastidores.anotar({ metodo: pedido.method, caminho: pedido.url, quem, status, regra, ms: Math.round(performance.now() - inicio) });
  return seguir(pedido.clone({ setHeaders: { 'x-pessoa': quem } })).pipe(tap({
    next: (evento) => { if (evento instanceof HttpResponse) anotar(evento.status, ''); },
    error: (erro: HttpErrorResponse) => anotar(erro.status, erroDaApi(erro).erro),
  }));
};
