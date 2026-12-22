import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { Banco } from './banco.js';
import { FormatarErro, recusarCampos } from './erros.js';
import { proteger } from './protecao.js';
import { servirTela } from './tela.js';

/** `banco` aceita ":memory:", que é o que os testes usam. Porta 0 escolhe uma livre. */
export async function ligarApi({ porta, banco, pastaDaTela }: { porta: number; banco: string; pastaDaTela?: string }): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.com(new Banco(banco)), { logger: ['error', 'warn'], bodyParser: false });
  app.disable('x-powered-by');
  app.use(proteger);
  app.useBodyParser('json', { limit: '10kb' });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true, stopAtFirstError: true, exceptionFactory: recusarCampos }));
  app.useGlobalFilters(new FormatarErro());
  if (pastaDaTela) servirTela(app, pastaDaTela);
  app.enableShutdownHooks();
  await app.listen(porta, '127.0.0.1');
  return app;
}
