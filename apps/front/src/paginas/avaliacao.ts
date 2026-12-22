import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import type { Criterio, ProjetoParaAvaliar } from '@palco/contratos';
import { CRITERIOS, LIMITES, NOME_DA_LINGUAGEM, NOME_DO_CRITERIO, PESOS } from '@palco/contratos';
import type { NovaAvaliacao } from '@palco/contratos/entrada';
import { Edital } from '../estado/edital';
import { Envio, focar } from '../estado/envio';

const SEM_NOTAS: Partial<Record<Criterio, number>> = {};

/** Aqui não há conferência na tela: os motivos de cada campo vêm da resposta 400 do servidor. */
@Component({
  selector: 'app-avaliacao',
  templateUrl: './avaliacao.html',
})
export class PaginaAvaliacao {
  private readonly http = inject(HttpClient);
  protected readonly edital = inject(Edital);
  private readonly pagina = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly podeAvaliar = computed(() => this.edital.pessoa()?.papeis.includes('avaliador') ?? false);
  protected readonly quem = computed(() => this.edital.pessoa()?.nome ?? '');
  protected readonly projetos = httpResource<ProjetoParaAvaliar[]>(() => (this.edital.situacao.value() && this.podeAvaliar() && this.edital.quem() ? '/api/avaliacoes' : undefined));

  protected readonly criterios = CRITERIOS.map((id) => ({ id, nome: NOME_DO_CRITERIO[id], peso: PESOS[id] }));
  protected readonly escala = Array.from({ length: LIMITES.nota.max + 1 }, (_, nota) => nota);
  protected readonly nomes = NOME_DA_LINGUAGEM;

  protected readonly escolhido = signal<number | null>(null);
  protected readonly projeto = computed(() => this.projetos.value()?.find(({ id }) => id === this.escolhido()));
  protected readonly notas = signal(SEM_NOTAS);
  protected readonly parecer = signal('');
  protected readonly envio = new Envio();

  protected readonly situacao = ({ proprio, avaliacao }: ProjetoParaAvaliar) => (proprio ? 'Seu projeto' : avaliacao ? 'Avaliado' : 'Falta avaliar');

  protected escolher(id: number): void {
    this.escolhido.set(id);
    this.limpar();
    this.envio.voltarAoInicio();
    focar(this.pagina, '.ficha h2');
  }

  protected dar(criterio: Criterio, nota: number): void {
    this.notas.update((antes) => ({ ...antes, [criterio]: nota }));
  }

  protected async enviar(evento: Event, projeto: ProjetoParaAvaliar): Promise<void> {
    evento.preventDefault();
    const nova = { ...this.notas(), parecer: this.parecer() } as NovaAvaliacao;
    const deuCerto = await this.envio.mandar(this.http.post<NovaAvaliacao>(`/api/inscricoes/${projeto.id}/avaliacoes`, nova), () => `Avaliação de ${projeto.titulo} registrada.`);
    if (deuCerto) {
      this.limpar();
      this.projetos.reload();
    }
    focar(this.pagina, Object.keys(this.envio.campos()).length ? '[aria-invalid="true"]' : '.recado');
  }

  private limpar(): void {
    this.notas.set(SEM_NOTAS);
    this.parecer.set('');
  }
}
