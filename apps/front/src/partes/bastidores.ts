import { Component, inject } from '@angular/core';
import { Bastidores } from '../estado/bastidores';

@Component({
  selector: 'app-bastidores',
  templateUrl: './bastidores.html',
})
export class ListaDosBastidores {
  protected readonly linhas = inject(Bastidores).linhas;
}
