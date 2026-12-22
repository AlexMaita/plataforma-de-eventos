import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Raiz } from './raiz';
import { identificarERegistrar } from './estado/bastidores';
import { ROTAS } from './rotas';

bootstrapApplication(Raiz, { providers: [provideRouter(ROTAS), provideHttpClient(withInterceptors([identificarERegistrar]))] })
  .catch((erro: unknown) => console.error(erro));
