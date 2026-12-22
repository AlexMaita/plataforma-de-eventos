import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Defeito { nome: string; arquivo: string; trecho: string; troca: string }

/** Troca o trecho na saída compilada e devolve a função que desfaz. O arquivo pode ter `*` no lugar do hash. */
export function plantar({ nome, arquivo, trecho, troca }: Defeito, pasta: string): () => void {
  const [achado] = globSync(arquivo, { cwd: pasta });
  if (!achado) throw new Error(`"${nome}": não achei ${arquivo}. Rode npm run build antes.`);
  const caminho = join(pasta, achado);
  const original = readFileSync(caminho, 'utf8');
  const vezes = original.split(trecho).length - 1;
  if (vezes !== 1) throw new Error(`"${nome}": o trecho aparece ${vezes} vezes em ${achado}, e precisa aparecer uma. Refaça este defeito.`);
  writeFileSync(caminho, original.replace(trecho, () => troca));
  return () => writeFileSync(caminho, original);
}
