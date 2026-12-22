import { HttpClient, httpResource } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import type { Fase, Papel, Situacao } from '@palco/contratos';
import { firstValueFrom } from 'rxjs';

const GUARDADO = 'palco.quem';
const QUEM_ENVIA: Record<Papel, string> = { organizacao: 'a organização', artista: 'uma artista', avaliador: 'alguém da avaliação' };
const FORA_DA_FASE: Partial<Record<Fase, string>> = {
  inscricoes: 'As inscrições não estão abertas nesta data. O servidor vai recusar.',
  avaliacao: 'A avaliação não está aberta nesta data. O servidor vai recusar.',
};

/** A hora, a fase e quem está usando. Toda tela lê daqui. */
@Injectable({ providedIn: 'root' })
export class Edital {
  private readonly http = inject(HttpClient);

  readonly situacao = httpResource<Situacao>(() => '/api/situacao');
  readonly fase = computed(() => (this.situacao.hasValue() ? this.situacao.value().fase : null));
  readonly pessoas = computed(() => (this.situacao.hasValue() ? this.situacao.value().pessoas : []));

  readonly quem = signal(sessionStorage.getItem(GUARDADO) ?? 'organizacao');
  readonly pessoa = computed(() => this.pessoas().find(({ id }) => id === this.quem()));

  trocarPessoa(id: string): void {
    sessionStorage.setItem(GUARDADO, id);
    this.quem.set(id);
  }

  /** A tela avisa e deixa enviar. Quem recusa é o servidor. */
  impedimento(papel: Papel, fase: Fase): string {
    if (!this.pessoa()?.papeis.includes(papel)) return `Quem está usando não pode enviar daqui. Escolha ${QUEM_ENVIA[papel]}.`;
    return this.fase() === fase ? '' : (FORA_DA_FASE[fase] ?? '');
  }

  async ajustarHora(agora: string): Promise<void> {
    this.situacao.set(await firstValueFrom(this.http.put<Situacao>('/api/relogio', { agora })));
  }

  async recomecar(): Promise<void> {
    this.situacao.set(await firstValueFrom(this.http.post<Situacao>('/api/recomecar', null)));
  }
}
