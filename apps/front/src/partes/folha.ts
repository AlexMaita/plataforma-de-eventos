import { Component, computed, input } from '@angular/core';
import type { Fase, Linguagem, ProjetoNoBloco } from '@palco/contratos';
import { NOME_DA_LINGUAGEM } from '@palco/contratos';

/** O que a folha precisa saber. Serve para o projeto inscrito e para a prévia de quem ainda escreve. */
export type DadosDaFolha = Pick<ProjetoNoBloco, 'titulo' | 'sinopse' | 'artista' | 'estreia'> & { linguagem: Linguagem | '' } & Partial<Pick<ProjetoNoBloco, 'pareceres' | 'pareceresEsperados' | 'resultado'>>;

/** Uma folha colada no poste. A cor é a da linguagem. */
@Component({
  selector: 'app-folha',
  host: { class: 'folha', '[attr.data-linguagem]': 'projeto().linguagem', '[attr.data-lugar]': 'lugar()' },
  templateUrl: './folha.html',
})
export class Folha {
  readonly projeto = input.required<DadosDaFolha>();
  readonly fase = input<Fase>('inscricoes');

  protected readonly linguagem = computed(() => {
    const { linguagem } = this.projeto();
    return linguagem ? NOME_DA_LINGUAGEM[linguagem] : 'Linguagem';
  });
  /** No resultado, o primeiro do bloco cresce e os outros viram tira. */
  protected readonly lugar = computed(() => {
    if (this.fase() !== 'resultado') return 'disputa';
    return this.projeto().resultado?.colocacao === 1 ? 'escolhida' : 'suplente';
  });
  protected readonly nota = computed(() => this.projeto().resultado?.nota.toLocaleString('pt-BR', { minimumFractionDigits: 2 }));
}
