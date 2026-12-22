import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import type { FieldTree, SchemaPath } from '@angular/forms/signals';
import { email, form, FormField, required, submit, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import type { Espaco, Horario, Linguagem, Projeto } from '@palco/contratos';
import { HORARIOS, lerDia, LIMITES, LINGUAGENS, NOME_DA_LINGUAGEM } from '@palco/contratos';
import type { NovaInscricao } from '@palco/contratos/entrada';
import { Edital } from '../estado/edital';
import { Envio, focar } from '../estado/envio';
import type { DadosDaFolha } from '../partes/folha';
import { Folha } from '../partes/folha';

/** Como a tela guarda enquanto a pessoa escreve. Lista e botão de escolha trabalham com texto. */
const EM_BRANCO = { titulo: '', sinopse: '', linguagem: '' as Linguagem | '', espacoId: '', horario: '' as Horario | '', contato: '', estreia: false };

function comTexto(campo: SchemaPath<string>, { min, max }: { min: number; max: number }, nome: string): void {
  const message = `Escreva ${nome} com ${min} a ${max} letras.`;
  required(campo, { message });
  validate(campo, ({ value }) => {
    const { length } = value().trim();
    return length >= min && length <= max ? null : { kind: 'tamanho', message };
  });
}

/** Formulário de signals: o modelo é um `signal`, e a prévia lê o mesmo modelo. Compare com a página de espaço. */
@Component({
  selector: 'app-inscricao',
  imports: [FormField, Folha, RouterLink],
  templateUrl: './inscricao.html',
})
export class PaginaInscricao {
  private readonly http = inject(HttpClient);
  protected readonly edital = inject(Edital);
  private readonly pagina = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly limite = LIMITES.inscricoesPorPessoa;
  protected readonly horarios = HORARIOS;
  protected readonly linguagens = LINGUAGENS.map((id) => ({ id, nome: NOME_DA_LINGUAGEM[id] }));
  protected readonly espacos = httpResource<Espaco[]>(() => (this.edital.situacao.value() ? '/api/espacos' : undefined));
  protected readonly opcoesDeEspaco = computed(() => (this.espacos.value() ?? []).map(({ id, nome, dia, capacidade }) => ({ id: String(id), texto: `${nome}, ${lerDia(dia).semana}, ${capacidade} lugares` })));

  protected readonly modelo = signal({ ...EM_BRANCO });
  protected readonly formulario = form(this.modelo, (campo) => {
    comTexto(campo.titulo, LIMITES.titulo, 'o título');
    comTexto(campo.sinopse, LIMITES.sinopse, 'a sinopse');
    required(campo.linguagem, { message: 'Escolha a linguagem.' });
    required(campo.espacoId, { message: 'Escolha o espaço.' });
    required(campo.horario, { message: 'Escolha o horário.' });
    required(campo.contato, { message: 'Escreva um e-mail completo, como nome@exemplo.com.' });
    email(campo.contato, { message: 'Escreva um e-mail completo, como nome@exemplo.com.' });
  });
  protected readonly envio = new Envio();
  protected readonly previa = computed<DadosDaFolha>(() => ({ ...this.modelo(), artista: this.edital.pessoa()?.nome ?? '' }));

  protected motivo(campo: FieldTree<unknown>): string {
    const { touched, errors } = campo();
    return touched() ? (errors()[0]?.message ?? '') : '';
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    this.envio.voltarAoInicio();
    await submit(this.formulario, {
      onInvalid: () => focar(this.pagina, '[aria-invalid="true"]'),
      action: async () => {
        const { titulo, sinopse, linguagem, espacoId, horario, contato, estreia } = this.modelo();
        const nova: NovaInscricao = { titulo, sinopse, linguagem: linguagem as Linguagem, espacoId: Number(espacoId), horario: horario as Horario, contato, estreia };
        const deuCerto = await this.envio.mandar(this.http.post<Projeto>('/api/inscricoes', nova), (projeto) => `Inscrição ${projeto.id} recebida: ${projeto.titulo}.`);
        if (deuCerto) this.formulario().reset({ ...EM_BRANCO });
        focar(this.pagina, '.recado');
        // O que o servidor recusou volta para o campo certo.
        return Object.entries(this.envio.campos()).map(([campo, message]) => ({ kind: 'servidor', message, fieldTree: this.formulario[campo as keyof NovaInscricao] }));
      },
    });
  }
}
