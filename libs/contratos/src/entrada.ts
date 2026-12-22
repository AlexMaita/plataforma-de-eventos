import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsInt, IsISO8601, Length, Max, Min } from 'class-validator';
import { DIAS, HORARIOS, LIMITES, LINGUAGENS } from './edital.js';
import type { Dia, Horario, Linguagem } from './edital.js';

const Aparado = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
const tamanho = (campo: string, { min, max }: { min: number; max: number }) => ({ message: `Escreva ${campo} com ${min} a ${max} letras.` });
const NOTA = { message: `Dê uma nota inteira de ${LIMITES.nota.min} a ${LIMITES.nota.max}.` };

export class NovoEspaco {
  @Aparado()
  @Length(LIMITES.nome.min, LIMITES.nome.max, tamanho('o nome', LIMITES.nome))
  nome!: string;

  @Aparado()
  @Length(LIMITES.endereco.min, LIMITES.endereco.max, tamanho('o endereço', LIMITES.endereco))
  endereco!: string;

  @Max(LIMITES.capacidade.max, { message: `O máximo é ${LIMITES.capacidade.max} pessoas.` })
  @Min(LIMITES.capacidade.min, { message: `O edital pede lugar para ${LIMITES.capacidade.min} pessoas ou mais.` })
  @IsInt({ message: 'Informe a capacidade em número inteiro.' })
  capacidade!: number;

  @IsIn(DIAS, { message: 'Escolha um dos dias do evento.' })
  dia!: Dia;
}

export class NovaInscricao {
  @Aparado()
  @Length(LIMITES.titulo.min, LIMITES.titulo.max, tamanho('o título', LIMITES.titulo))
  titulo!: string;

  @Aparado()
  @Length(LIMITES.sinopse.min, LIMITES.sinopse.max, tamanho('a sinopse', LIMITES.sinopse))
  sinopse!: string;

  @IsIn(LINGUAGENS, { message: 'Escolha a linguagem.' })
  linguagem!: Linguagem;

  @IsInt({ message: 'Escolha o espaço.' })
  espacoId!: number;

  @IsIn(HORARIOS, { message: 'Escolha o horário.' })
  horario!: Horario;

  @Aparado()
  @IsEmail({}, { message: 'Escreva um e-mail completo, como nome@exemplo.com.' })
  contato!: string;

  @IsBoolean({ message: 'Diga se é estreia, com verdadeiro ou falso.' })
  estreia!: boolean;
}

export class NovaAvaliacao {
  @Max(LIMITES.nota.max, NOTA)
  @Min(LIMITES.nota.min, NOTA)
  @IsInt(NOTA)
  merito!: number;

  @Max(LIMITES.nota.max, NOTA)
  @Min(LIMITES.nota.min, NOTA)
  @IsInt(NOTA)
  acesso!: number;

  @Max(LIMITES.nota.max, NOTA)
  @Min(LIMITES.nota.min, NOTA)
  @IsInt(NOTA)
  viabilidade!: number;

  @Aparado()
  @Length(LIMITES.parecer.min, LIMITES.parecer.max, tamanho('o parecer', LIMITES.parecer))
  parecer!: string;
}

export class NovaHora {
  @IsISO8601({ strict: true }, { message: 'Envie a data e a hora no formato 2027-03-15T14:00:00-03:00.' })
  agora!: string;
}
