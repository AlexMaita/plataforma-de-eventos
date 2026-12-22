import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Raiz } from '../src/raiz';
import { ROTAS } from '../src/rotas';
import { abrir, ESPACOS } from './apoio';

describe('troca de página', () => {
  it('guarda o que é digitado assim que o formulário aparece, e leva o foco para o conteúdo', async () => {
    const { achar, responder } = await abrir(Raiz, { quem: 'odara', rotas: ROTAS });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/avaliar');
    await router.navigateByUrl('/inscrever');
    expect(document.activeElement).toBe(achar('main'));

    const titulo = achar<HTMLInputElement>('#titulo');
    titulo.value = 'Catraca';
    titulo.dispatchEvent(new Event('input', { bubbles: true }));
    await responder('/api/espacos', ESPACOS);
    expect(titulo.value).toBe('Catraca');
    expect(achar('.previa h4').textContent).toBe('Catraca');
  });
});
