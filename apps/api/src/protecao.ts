import type { NextFunction, Request, Response } from 'express';

/** Outra página aberta no navegador também alcança 127.0.0.1. Só a própria tela pode mudar algo aqui. */
export function proteger(pedido: Request, resposta: Response, seguir: NextFunction): void {
  resposta.set({ 'Content-Security-Policy': "default-src 'self'", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
  const { host = '', origin } = pedido.headers;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  if (local && (!origin || origin === `http://${host}`)) return seguir();
  resposta.status(403).json({ status: 403, erro: 'origem-recusada', mensagem: 'Abra a tela pelo endereço mostrado no terminal.' });
}
