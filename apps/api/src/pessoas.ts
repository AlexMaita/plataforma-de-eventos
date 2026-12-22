import { createParamDecorator } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { Papel, Pessoa } from '@palco/contratos';
import type { Request } from 'express';
import { Recusa } from './erros.js';

/** Pessoas inventadas. Não há login: a tela diz quem está usando, e isso não é segurança. */
export const PESSOAS: Pessoa[] = [
  { id: 'organizacao', nome: 'Organização do edital', papeis: ['organizacao'] },
  { id: 'odara', nome: 'Odara Quixaba', papeis: ['artista'] },
  { id: 'nilo', nome: 'Nilo Caruá', papeis: ['artista'] },
  { id: 'taina', nome: 'Tainá Pedrês', papeis: ['artista'] },
  { id: 'jurema', nome: 'Jurema Cabaço', papeis: ['artista'] },
  { id: 'davi', nome: 'Davi Catolé', papeis: ['artista'] },
  { id: 'bene', nome: 'Benê Sarandi', papeis: ['artista', 'avaliador'] },
  { id: 'zuleide', nome: 'Zuleide Tapuz', papeis: ['avaliador'] },
  { id: 'ivo', nome: 'Ivo Marambá', papeis: ['avaliador'] },
];

export const nomeDe = (id: string) => PESSOAS.find((pessoa) => pessoa.id === id)?.nome ?? id;

const QUEM_PODE: Record<Papel, string> = { organizacao: 'a organização pode', artista: 'artistas podem', avaliador: 'avaliadores podem' };

export function identificar(id: string | undefined, papel: Papel): Pessoa {
  const pessoa = PESSOAS.find((p) => p.id === id);
  if (!pessoa) throw new Recusa(400, 'pessoa-desconhecida', 'Escolha quem está usando. O cabeçalho x-pessoa precisa ter alguém da lista de /api/situacao.');
  if (!pessoa.papeis.includes(papel)) throw new Recusa(403, 'papel-errado', `Só ${QUEM_PODE[papel]} fazer isso. Troque quem está usando.`);
  return pessoa;
}

/** `@Quem('artista') pessoa` entrega a pessoa do pedido, ou recusa. */
export const Quem = createParamDecorator((papel: Papel, contexto: ExecutionContext) =>
  identificar(contexto.switchToHttp().getRequest<Request>().header('x-pessoa'), papel));
