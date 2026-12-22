import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import type { AbstractControl } from '@angular/forms';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Dia, Espaco } from '@palco/contratos';
import { DIAS, lerDia, LIMITES } from '@palco/contratos';
import type { NovoEspaco } from '@palco/contratos/entrada';
import { Edital } from '../estado/edital';
import { Envio, focar } from '../estado/envio';

const { nome, endereco, capacidade } = LIMITES;
type Campo = keyof NovoEspaco;

const MOTIVOS: Record<Campo, string> = {
  nome: `Escreva o nome com ${nome.min} a ${nome.max} letras.`,
  endereco: `Escreva o endereço com ${endereco.min} a ${endereco.max} letras.`,
  capacidade: `Informe um número inteiro de ${capacidade.min} a ${capacidade.max}. O edital pede lugar para ${capacidade.min} pessoas ou mais.`,
  dia: 'Escolha um dos dias do evento.',
};

/** Só espaços em branco não contam como texto. O servidor pensa igual. */
const comTexto = ({ min, max }: { min: number; max: number }) => ({ value }: AbstractControl<string>) => {
  const { length } = value.trim();
  return length >= min && length <= max ? null : { tamanho: true };
};

/** Formulário reativo: a estrutura fica no `FormGroup`, e o template só aponta para ela. Compare com a página de inscrição. */
@Component({
  selector: 'app-espaco',
  imports: [ReactiveFormsModule],
  templateUrl: './espaco.html',
})
export class PaginaEspaco {
  private readonly http = inject(HttpClient);
  protected readonly edital = inject(Edital);
  private readonly pagina = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly minimo = capacidade.min;
  protected readonly dias = DIAS.map((dia) => ({ dia, ...lerDia(dia) }));
  protected readonly espacos = httpResource<Espaco[]>(() => (this.edital.situacao.value() ? '/api/espacos' : undefined));
  protected readonly porDia = computed(() => this.dias.map((d) => ({ ...d, espacos: (this.espacos.value() ?? []).filter(({ dia }) => dia === d.dia) })));

  protected readonly formulario = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: comTexto(nome) }),
    endereco: new FormControl('', { nonNullable: true, validators: comTexto(endereco) }),
    capacidade: new FormControl<number | null>(null, [Validators.required, Validators.min(capacidade.min), Validators.max(capacidade.max), Validators.pattern(/^\d+$/)]),
    dia: new FormControl<Dia | ''>('', { nonNullable: true, validators: Validators.required }),
  });
  protected readonly envio = new Envio();
  protected readonly tentou = signal(false);

  protected motivo(campo: Campo): string {
    const { invalid, touched } = this.formulario.controls[campo];
    return invalid && (touched || this.tentou()) ? MOTIVOS[campo] : (this.envio.campos()[campo] ?? '');
  }

  protected async enviar(): Promise<void> {
    this.tentou.set(true);
    this.envio.voltarAoInicio();
    if (this.formulario.invalid) return focar(this.pagina, '[aria-invalid="true"]');

    const { nome, endereco, capacidade, dia } = this.formulario.getRawValue();
    const novo: NovoEspaco = { nome: nome.trim(), endereco: endereco.trim(), capacidade: Number(capacidade), dia: dia as Dia };
    const deuCerto = await this.envio.mandar(this.http.post<Espaco>('/api/espacos', novo), (espaco) => `${espaco.nome} está cadastrado para ${lerDia(espaco.dia).semana}, com ${espaco.capacidade} lugares.`);
    if (deuCerto) {
      this.formulario.reset();
      this.tentou.set(false);
      this.espacos.reload();
    }
    focar(this.pagina, '.recado');
  }
}
