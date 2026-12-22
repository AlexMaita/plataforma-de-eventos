import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Routes } from '@angular/router';
import { provideRouter } from '@angular/router';
import type { Espaco, Fase, ProjetoNoBloco, Situacao } from '@palco/contratos';
import { identificarERegistrar } from '../src/estado/bastidores';

export const ESPACOS: Espaco[] = [
  { id: 1, nome: 'Galpão', endereco: 'Rua A, 1', capacidade: 180, dia: '2027-05-15' },
  { id: 2, nome: 'Coreto', endereco: 'Rua B, 2', capacidade: 90, dia: '2027-05-15' },
];

export const projeto = (id: number, outros: Partial<ProjetoNoBloco> = {}): ProjetoNoBloco => ({
  id, titulo: `Projeto ${id}`, sinopse: 'Uma sinopse com o tamanho certo.', linguagem: 'musica', estreia: false, artista: 'Odara Quixaba',
  espacoId: 1, horario: '19:00', pareceres: 0, pareceresEsperados: 3, resultado: null, ...outros,
});

const situacao = (fase: Fase): Situacao => ({
  agora: '2027-03-15T17:00:00.000Z', fase,
  pessoas: [{ id: 'organizacao', nome: 'Organização', papeis: ['organizacao'] }, { id: 'odara', nome: 'Odara Quixaba', papeis: ['artista'] }, { id: 'bene', nome: 'Benê Sarandi', papeis: ['artista', 'avaliador'] }],
});

/** Abre uma página com o servidor de mentira. `responder` atende o pedido que espera naquele endereço e devolve o que a tela mandou. */
export async function abrir<T>(pagina: Type<T>, { quem = 'organizacao', fase = 'inscricoes' as Fase, rotas = [] as Routes } = {}) {
  sessionStorage.setItem('palco.quem', quem);
  TestBed.configureTestingModule({ providers: [provideRouter(rotas), provideHttpClient(withInterceptors([identificarERegistrar])), provideHttpClientTesting()] });
  const servidor = TestBed.inject(HttpTestingController);
  const tela = TestBed.createComponent(pagina);
  const raiz = tela.nativeElement as HTMLElement;

  async function desenhar() {
    await new Promise((pronto) => setTimeout(pronto));
    tela.detectChanges();
    await new Promise((pronto) => setTimeout(pronto));
    tela.detectChanges();
  }
  async function responder(url: string, corpo: unknown, erro?: { status: number; statusText: string }) {
    const pedido = servidor.expectOne(url);
    pedido.flush(corpo as object, erro);
    await desenhar();
    return pedido.request;
  }
  const achar = <E extends HTMLElement = HTMLElement>(seletor: string) => {
    const elemento = raiz.querySelector<E>(seletor);
    if (!elemento) throw new Error(`Não há "${seletor}" na página.`);
    return elemento;
  };
  async function escrever(seletor: string, valor: string) {
    const campo = achar<HTMLInputElement>(seletor);
    campo.value = valor;
    for (const evento of ['input', 'change']) campo.dispatchEvent(new Event(evento, { bubbles: true }));
    await desenhar();
  }
  async function clicar(seletor: string) {
    achar(seletor).click();
    await desenhar();
  }

  tela.detectChanges();
  await responder('/api/situacao', situacao(fase));
  const texto = (elemento: Element) => elemento.textContent!.replace(/\s+/g, ' ').trim();
  return { raiz, servidor, responder, achar, escrever, clicar, textos: (seletor: string) => [...raiz.querySelectorAll(seletor)].map(texto).filter(Boolean) };
}
