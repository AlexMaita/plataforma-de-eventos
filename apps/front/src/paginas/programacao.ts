import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Bloco, Desempate, Dia, Linguagem, Programacao } from '@palco/contratos';
import { DIAS, HORARIOS, lerDia, LINGUAGENS, NOME_DA_LINGUAGEM, PAGINAS } from '@palco/contratos';
import { Edital } from '../estado/edital';
import { erroDaApi } from '../estado/envio';
import { Folha } from '../partes/folha';

const nota = (valor: number) => valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 });

@Component({
  selector: 'app-programacao',
  imports: [Folha, RouterLink],
  templateUrl: './programacao.html',
})
export class PaginaProgramacao {
  private readonly edital = inject(Edital);

  /** Busca de novo quando o relógio muda ou a demonstração recomeça. */
  protected readonly programacao = httpResource<Programacao>(() => (this.edital.situacao.value() ? '/api/programacao' : undefined));
  protected readonly erro = erroDaApi;
  protected readonly inscrever = `/${PAGINAS.inscricao}`;

  protected readonly dias = DIAS.map((dia) => ({ dia, ...lerDia(dia) }));
  protected readonly linguagens = LINGUAGENS.map((id) => ({ id, nome: NOME_DA_LINGUAGEM[id] }));
  protected readonly dia = signal<Dia>(DIAS[0]);
  protected readonly linguagem = signal<Linguagem | null>(null);
  protected readonly nomeDaLinguagem = computed(() => this.linguagens.find(({ id }) => id === this.linguagem())?.nome.toLowerCase());

  protected readonly espacos = computed(() => (this.programacao.value()?.espacos ?? []).filter(({ dia }) => dia === this.dia()));
  /** Uma linha por horário e uma célula por espaço, inclusive as livres. O filtro esconde folhas, e nunca células. */
  protected readonly horas = computed(() => {
    const blocos = this.programacao.value()?.blocos ?? [];
    return HORARIOS.map((horario) => ({
      horario,
      hora: `${Number(horario.slice(0, 2))}h`,
      celulas: this.espacos().map((espaco) => {
        const bloco = blocos.find((b) => b.espacoId === espaco.id && b.horario === horario);
        const folhas = bloco?.projetos.filter(({ linguagem }) => !this.linguagem() || linguagem === this.linguagem()) ?? [];
        return { espaco, bloco, folhas };
      }),
    }));
  });
  protected readonly totalNoDia = computed(() => this.horas().flatMap(({ celulas }) => celulas).reduce((soma, { folhas }) => soma + folhas.length, 0));

  protected readonly explicar = (bloco: Bloco): string => {
    const [primeiro, segundo] = bloco.projetos.map(({ resultado }) => resultado);
    if (!bloco.desempate || !primeiro || !segundo) return '';
    const porque: Record<Desempate, string> = {
      merito: `Decidiu o mérito artístico: ${nota(primeiro.medias.merito)} a ${nota(segundo.medias.merito)}.`,
      acesso: `O mérito também empatou. Decidiu o acesso do público: ${nota(primeiro.medias.acesso)} a ${nota(segundo.medias.acesso)}.`,
      antiguidade: 'Mérito e acesso também empataram. Ficou quem se inscreveu primeiro.',
    };
    return `Empate em ${nota(primeiro.nota)}. ${porque[bloco.desempate]}`;
  };
}
