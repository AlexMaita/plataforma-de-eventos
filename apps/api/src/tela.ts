import { existsSync } from 'node:fs';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { PAGINAS } from '@palco/contratos';
import type { NextFunction, Request, Response } from 'express';

/** Entrega o Angular compilado. Endereço que não é página nem arquivo segue para o 404 da API. */
export function servirTela(app: NestExpressApplication, pasta: string): void {
  if (!existsSync(`${pasta}/index.html`)) return;
  const paginas = Object.values(PAGINAS).map((caminho) => `/${caminho}`);
  app.useStaticAssets(pasta, { index: false, redirect: false });
  app.use((pedido: Request, resposta: Response, seguir: NextFunction) => {
    if (pedido.method === 'GET' && paginas.includes(pedido.path)) resposta.sendFile('index.html', { root: pasta });
    else seguir();
  });
}
