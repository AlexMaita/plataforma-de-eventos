import type { Bloco, Programacao } from '@palco/contratos';
import { PaginaProgramacao } from '../src/paginas/programacao';
import { abrir, ESPACOS, projeto } from './apoio';

const bloco = (projetos: Bloco['projetos'], outros: Partial<Bloco> = {}): Bloco => ({ dia: '2027-05-15', espacoId: 1, horario: '19:00', projetos, desempate: null, ...outros });
async function comBlocos(blocos: Bloco[], fase: Programacao['fase'] = 'inscricoes') {
  const pagina = await abrir(PaginaProgramacao, { fase });
  await pagina.responder('/api/programacao', { fase, espacos: ESPACOS, blocos } satisfies Programacao);
  return pagina;
}

describe('painel', () => {
  it('tem um bloco para cada horário e espaço, e junta quem disputa o mesmo lugar', async () => {
    const { textos, raiz } = await comBlocos([bloco([projeto(1), projeto(2)])]);
    expect(raiz.querySelectorAll('.bloco')).toHaveLength(8);
    expect(textos('[aria-label="Galpão, 19h"] h4')).toEqual(['Projeto 1', 'Projeto 2']);
    expect(textos('.cola')).toHaveLength(7);
    // Quem navega por título não pode achar um nível pulado.
    const niveis = [...raiz.querySelectorAll('h1, h2, h3, h4')].map(({ tagName }) => Number(tagName[1]));
    expect(niveis.filter((nivel, i) => nivel - (niveis[i - 1] ?? 0) > 1)).toEqual([]);
  });

  it('o filtro esconde folhas e não muda o lugar dos blocos', async () => {
    const { clicar, textos, raiz } = await comBlocos([bloco([projeto(1), projeto(2, { linguagem: 'danca' })])]);
    await clicar('input[name=filtro][value=danca]');
    expect(raiz.querySelectorAll('.bloco')).toHaveLength(8);
    expect(textos('[aria-label="Galpão, 19h"] h4')).toEqual(['Projeto 2']);
    await clicar('input[name=filtro][value=circo]');
    expect(textos('.aviso p')).toEqual(['Nenhum projeto de circo neste dia.']);
    expect(textos('[aria-label="Galpão, 19h"] .cola')).toEqual(['Fora do filtro']);
    await clicar('.aviso button');
    expect(textos('h4')).toHaveLength(2);
  });

  it('falha ao carregar: diz o que houve e tenta de novo', async () => {
    const pagina = await abrir(PaginaProgramacao);
    expect(pagina.textos('[role=status]')).toEqual(['Lendo a programação.']);
    await pagina.responder('/api/programacao', null, { status: 503, statusText: 'Fora do ar' });
    expect(pagina.textos('[role=alert] p')[0]).toContain('O servidor não respondeu.');
    await pagina.clicar('[role=alert] button');
    await pagina.responder('/api/programacao', { fase: 'inscricoes', espacos: ESPACOS, blocos: [bloco([projeto(1)])] });
    expect(pagina.textos('h4')).toEqual(['Projeto 1']);
  });

  it('sem ninguém inscrito: poste vazio e o caminho para inscrever', async () => {
    const { achar, textos } = await comBlocos([]);
    expect(textos('.aviso p')[0]).toContain('O poste está vazio.');
    expect(achar('.aviso a').getAttribute('href')).toBe('/inscrever');
  });

  it('durante a avaliação mostra a contagem de pareceres', async () => {
    const { textos } = await comBlocos([bloco([projeto(1, { pareceres: 2 })])], 'avaliacao');
    expect(textos('.pareceres')).toEqual(['2 de 3 pareceres']);
    expect(textos('.nota')).toEqual([]);
  });

  it('no resultado mostra nota, lugar e o que desempatou', async () => {
    const resultado = (colocacao: number, merito: number) => ({ colocacao, nota: 8.2, medias: { merito, acesso: 7, viabilidade: 8 } });
    const { textos } = await comBlocos([bloco([projeto(1, { resultado: resultado(1, 9) }), projeto(2, { resultado: resultado(2, 8) }), projeto(3)], { desempate: 'merito' })], 'resultado');
    expect(textos('.nota')).toEqual(['8,20 Na programação', '8,20 2º no bloco', 'Não foi avaliado']);
    expect(textos('.desempate')).toEqual(['Empate em 8,20. Decidiu o mérito artístico: 9,00 a 8,00.']);
  });
});
