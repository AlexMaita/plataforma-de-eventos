import { Component, computed, inject, signal } from '@angular/core';
import type { Fase, Papel } from '@palco/contratos';
import { porExtenso } from '@palco/contratos';
import { Edital } from '../estado/edital';
import { erroDaApi } from '../estado/envio';

const NOME_DA_FASE: Record<Fase, string> = {
  antes: 'As inscrições ainda não abriram',
  inscricoes: 'Inscrições abertas',
  avaliacao: 'Inscrições encerradas, em avaliação',
  resultado: 'Resultado publicado',
};
const NOME_DO_PAPEL: Record<Papel, string> = { organizacao: 'organização', artista: 'artista', avaliador: 'avaliação' };

/** Só existe na demonstração: escolher quem está usando e que horas são. */
@Component({
  selector: 'app-controles',
  templateUrl: './controles.html',
})
export class Controles {
  protected readonly edital = inject(Edital);
  protected readonly paradas = [
    { hora: '2027-02-20T10:00:00-03:00', dia: '20 fev', nota: 'antes de abrir' },
    { hora: '2027-03-15T14:00:00-03:00', dia: '15 mar', nota: 'inscrições' },
    { hora: '2027-03-31T23:59:59-03:00', dia: '31 mar', nota: '23h59, último segundo' },
    { hora: '2027-04-01T00:00:00-03:00', dia: '1 abr', nota: '0h, encerrou' },
    { hora: '2027-04-05T10:00:00-03:00', dia: '5 abr', nota: 'avaliação' },
    { hora: '2027-04-15T09:00:00-03:00', dia: '15 abr', nota: 'resultado' },
  ];
  protected readonly ocupado = signal(false);
  protected readonly falha = signal('');
  protected readonly situacao = computed(() => {
    const { agora, fase } = this.edital.situacao.value()!;
    return { instante: Date.parse(agora), texto: `${NOME_DA_FASE[fase]}. O relógio marca ${porExtenso(agora)}.` };
  });

  protected readonly papeis = (papeis: Papel[]) => papeis.map((papel) => NOME_DO_PAPEL[papel]).join(' e ');
  protected readonly marcada = (hora: string) => Date.parse(hora) === this.situacao().instante;

  protected async mudar(acao: Promise<void>): Promise<void> {
    this.ocupado.set(true);
    this.falha.set('');
    await acao.catch((erro: unknown) => this.falha.set(erroDaApi(erro).mensagem));
    this.ocupado.set(false);
  }
}
