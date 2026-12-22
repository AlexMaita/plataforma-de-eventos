import { HttpErrorResponse } from '@angular/common/http';
import { computed, signal } from '@angular/core';
import type { ErroDaApi } from '@palco/contratos';
import type { Observable } from 'rxjs';
import { firstValueFrom } from 'rxjs';

type Estado = 'parado' | 'enviando' | 'certo' | 'falhou';

/** O mesmo caminho para os três formulários: parado, enviando, certo ou falhou. */
export class Envio {
  readonly estado = signal<Estado>('parado');
  readonly recado = signal('');
  readonly enviando = computed(() => this.estado() === 'enviando');
  /** Motivos que o servidor deu, por campo. */
  readonly campos = signal<Record<string, string>>({});

  async mandar<T>(pedido: Observable<T>, recadoDeSucesso: (resposta: T) => string): Promise<boolean> {
    this.estado.set('enviando');
    this.campos.set({});
    try {
      this.recado.set(recadoDeSucesso(await firstValueFrom(pedido)));
      this.estado.set('certo');
      return true;
    } catch (erro) {
      const { mensagem, campos = [] } = erroDaApi(erro);
      this.campos.set(Object.fromEntries(campos.map(({ campo, mensagens }) => [campo, mensagens.join(' ')])));
      this.recado.set(mensagem);
      this.estado.set('falhou');
      return false;
    }
  }

  voltarAoInicio(): void {
    this.estado.set('parado');
    this.campos.set({});
  }
}

export function erroDaApi(erro: unknown): ErroDaApi {
  const corpo: unknown = erro instanceof HttpErrorResponse ? erro.error : null;
  if (corpo && typeof corpo === 'object' && 'mensagem' in corpo) return corpo as ErroDaApi;
  const status = erro instanceof HttpErrorResponse ? erro.status : 0;
  return { status, erro: 'sem-resposta', mensagem: 'O servidor não respondeu. Veja no terminal se ele continua ligado e tente de novo.' };
}

/** Leva o foco depois que o Angular redesenha a tela. */
export function focar(raiz: HTMLElement, seletor: string): void {
  setTimeout(() => raiz.querySelector<HTMLElement>(seletor)?.focus());
}
