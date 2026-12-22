const FUSO = 'America/Sao_Paulo';

const PARTES = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO, day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: 'h23',
});

/** "31 de março de 2027, 23h59" ou "1º de abril de 2027, 0h", sempre no horário de Brasília. */
export function porExtenso(data: Date | string): string {
  const p = Object.fromEntries(PARTES.formatToParts(new Date(data)).map(({ type, value }) => [type, value]));
  const dia = p['day'] === '1' ? '1º' : p['day'];
  const minuto = p['minute'] === '00' ? '' : p['minute'];
  return `${dia} de ${p['month']} de ${p['year']}, ${Number(p['hour'])}h${minuto}`;
}

const SEMANA = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long' });

/** "2027-05-15" vira { semana: "sábado", numero: "15" }. */
export function lerDia(dia: string): { semana: string; numero: string } {
  return { semana: SEMANA.format(new Date(`${dia}T00:00:00Z`)), numero: dia.slice(8) };
}
