import { Catch, HttpException } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter, ValidationError } from '@nestjs/common';
import type { ErroDaApi } from '@palco/contratos';
import { RegraViolada } from '@palco/regras';
import type { Response } from 'express';

export class Recusa extends HttpException {
  constructor(status: number, erro: string, mensagem: string, campos?: ErroDaApi['campos']) {
    super({ status, erro, mensagem, ...(campos && { campos }) } satisfies ErroDaApi, status);
  }
}

/** Entrada inválida: um motivo por campo, para a tela mostrar no lugar certo. */
export function recusarCampos(erros: ValidationError[]): Recusa {
  const campos = erros.map(({ property, constraints = {} }) => ({
    campo: property,
    mensagens: constraints['whitelistValidation'] ? [`O campo "${property}" não existe neste pedido.`] : Object.values(constraints),
  }));
  return new Recusa(400, 'campos-invalidos', 'Confira os campos marcados.', campos);
}

const DO_SERVIDOR: Record<number, string> = {
  400: 'O corpo do pedido precisa ser um JSON válido.',
  404: 'Não há nada neste endereço.',
  413: 'O pedido passou de 10 KB.',
};

/** Toda resposta de erro sai no formato `ErroDaApi`. */
@Catch()
export class FormatarErro implements ExceptionFilter {
  catch(erro: unknown, host: ArgumentsHost): void {
    const corpo = traduzir(erro);
    host.switchToHttp().getResponse<Response>().status(corpo.status).json(corpo);
  }
}

function traduzir(erro: unknown): ErroDaApi {
  if (erro instanceof RegraViolada) return { status: 409, erro: erro.regra, mensagem: erro.message };
  if (erro instanceof Recusa) return erro.getResponse() as ErroDaApi;
  const status = erro instanceof HttpException ? erro.getStatus() : (erro as { status?: number }).status;
  if (status && status < 500) return { status, erro: 'pedido-invalido', mensagem: DO_SERVIDOR[status] ?? 'O pedido não foi aceito.' };
  console.error(erro);
  return { status: 500, erro: 'erro-interno', mensagem: 'O servidor falhou. A causa está no terminal.' };
}
