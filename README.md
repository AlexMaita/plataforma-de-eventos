# plataforma-de-eventos

Palco Aberto, um edital cultural fictício: a organização cadastra espaços, artistas inscrevem projetos e avaliadores dão nota. Feito em monorepo, com a especificação escrita antes do código e a mesma jornada testada de três jeitos.

![Programação do Palco Aberto na data do resultado, com os projetos em folhas coloridas em volta de um poste](docs/programacao.png)

A captura é da data do resultado. No bloco das 19h, dois projetos empataram em 8,23, e o aviso embaixo das folhas diz qual critério decidiu.

## O que tem dentro

| Pasta | O que é |
|---|---|
| `apps/front/` | Angular 21, sem módulo e com signals. Quatro telas: programação, cadastro de espaço, inscrição e avaliação |
| `apps/api/` | API em NestJS 12, com SQLite. Também entrega a tela compilada |
| `libs/contratos/` | Datas, limites, tipos e classes de entrada usados pelos dois lados |
| `libs/regras/` | Prazo, limite, conflito de interesse, nota e desempate, em TypeScript sem framework |
| `openspec/` | Quatro mudanças arquivadas e as [especificações](openspec/specs) que resultaram delas |
| `e2e/` | [Jornada](e2e/jornada.md) em sete passos, suítes de Playwright e Cypress, [registro da exploração](e2e/exploracao/registro.md) e a comparação |
| `testes/` | Conferências do repositório: fronteira entre projetos, passo sem teste e plantio de defeito |

## Como rodar

Precisa do Node 24. Não precisa de chave, Docker nem modelo.

```bash
npm ci
npm run tela
```

Abra http://127.0.0.1:4251. Na primeira vez, o comando compila a API e a tela, o que levou 43 segundos neste computador. Depois, só recompila o que mudou. Os comandos são os mesmos no Windows, no Linux e no macOS. Para usar outra porta, defina `PORTA_DA_TELA`.

Na tela, escolha quem está usando e que dia é hoje. Um roteiro de dois minutos:

1. Como Odara, inscreva um projeto em 15 de março. Mude para 1º de abril e tente de novo: a API recusa.
2. Como Benê, em 5 de abril, avalie um projeto. Depois tente avaliar Fio de prumo, que é dele.
3. Vá para 15 de abril e veja o resultado, com o desempate explicado no Galpão e no Cine Lanterna.

A faixa Bastidores, no rodapé, mostra cada resposta da API.

Outros comandos:

```bash
npm run dev               # tela em 4251 com recarga, API em 4252
npm run especificacoes    # valida as especificações
npm run lint              # lint, fronteiras e tipos
npm test                  # testes de unidade e da API
npm run e2e               # Playwright, no Chrome instalado
npm run cypress:instalar  # baixa o Cypress, cerca de 620 MB em disco
npm run cypress           # Cypress, no Chrome instalado
npm run comparar          # mede as duas suítes e planta os defeitos, leva uns 16 minutos
```

O Nx Cloud, a coleta de dados do Nx e a telemetria do OpenSpec vêm desligados nos arquivos do projeto.

## Como funciona

```mermaid
flowchart LR
  T[Tela em Angular] -->|JSON e x-pessoa| V{Campos válidos?}
  V -->|não| E400[400 com motivo por campo]
  V -->|sim| R{Regras do edital}
  R -->|não| E409[409 com a regra]
  R -->|sim| B[(SQLite)]
  C[Relógio da demonstração] --> R
  B --> P[Programação até a hora do relógio]
  P --> T
```

Quem pode usar quem no monorepo. O lint recusa qualquer outra ligação, e um teste confere que ele recusa:

```mermaid
flowchart LR
  front --> contratos
  api --> contratos
  api --> regras
  regras --> contratos
```

### Regras do edital

| Regra | Onde vale |
|---|---|
| Inscrições de 1º de março, 0h, a 31 de março, 23h59m59s | espaço e projeto |
| Espaço com lugar para 40 pessoas ou mais | espaço |
| Até duas inscrições por pessoa | projeto |
| Nota só depois que as inscrições fecham e antes do resultado | avaliação |
| Ninguém avalia o próprio projeto, nem duas vezes o mesmo | avaliação |
| Peso 5 para mérito, 3 para acesso e 2 para viabilidade | nota |
| Empate: maior mérito, depois maior acesso, depois inscrição mais antiga | resultado |

### Especificação antes do código

Cada mudança tem proposta, design, especificação delta e tarefas, no formato do [OpenSpec](https://github.com/Fission-AI/OpenSpec). As três primeiras fizeram o sistema, e a quarta fez os testes no navegador. Ao arquivar, os requisitos passam para `openspec/specs/`, que descreve o sistema de hoje. As skills da ferramenta estão em `.claude/skills/`.

### Dois jeitos de escrever formulário

O cadastro de [espaço](apps/front/src/paginas/espaco.ts) usa formulário reativo, com `FormGroup`. A [inscrição](apps/front/src/paginas/inscricao.ts) usa formulário de signals: a prévia da folha lê o mesmo modelo que os campos escrevem, sem ouvinte. Os dois passam pelos mesmos estados: parado, enviando com tudo travado, certo e falhou.

## Decisões técnicas

- **Nx chamando os construtores do Angular direto, sem Angular CLI.** A CLI do Angular 22 pede Node 24.15, e este projeto roda a partir do 24.0. Com a versão 21.2 e os executores de `@angular/build`, a verificação de versão da CLI sai do caminho e o plugin do Nx para Angular não é preciso. O preço é não ter `ng generate`.
- **Regra do edital só no servidor.** A tela avisa que o prazo acabou e deixa enviar. A alternativa era compartilhar as regras com o front e travar o botão. Quem abriu a página às 23h59 teria um botão liberado e um servidor dizendo não.
- **Uma classe por entrada, em `@palco/contratos/entrada`.** A API valida com ela, e o front importa só o tipo, que some na compilação. Uma interface para cada lado ficaria diferente no primeiro campo novo.
- **SQLite do próprio Node.** Guardar em memória bastaria para a demonstração. O banco dá a restrição de nome repetido e mantém os dados ao reiniciar, sem outro serviço ligado. Nos testes, o mesmo código usa `:memory:`.
- **Relógio como dependência.** As regras recebem a data pronta. A demonstração guarda a hora escolhida, e os testes passam a que precisam. Trocar o relógio global só resolveria os testes.
- **Nota em centésimos, com número inteiro.** O empate é comparado no número publicado. Com todas as casas, dois projetos com 8,23 na tela poderiam ter a ordem decidida por uma diferença que ninguém vê.

## Testes

| O que confere | Comando | Testes |
|---|---|---|
| Regras do edital | `npx nx test regras` | 26 |
| API de ponta a ponta, com banco em memória | `npx nx test api` | 52 |
| Telas, com servidor de mentira | `npx nx test front` | 22 |
| Fronteiras, cobertura da jornada e plantio | `node --test testes/*.test.ts` | 12 |
| Jornada no navegador, Playwright | `npm run e2e` | 7 |
| Jornada no navegador, Cypress por seletores | `npm run cypress` | 7 |
| Jornada no Cypress, em linguagem natural | `npm run cypress` | 4, pulados sem chave |

### Três jeitos de testar a mesma jornada

Os números saem de `npm run comparar`, que grava [`e2e/medicao.json`](e2e/medicao.json). Medido em 22 de dezembro de 2026, em um Xeon E5-2650 v4 com 16 GB e Windows 11, com o mesmo Chrome e a mesma API. O tempo inclui abrir a API e o navegador.

| | Playwright | Cypress por seletores | Exploração pelo MCP |
|---|---|---|---|
| Acha o elemento por | papel e nome | `#id` e `name` | árvore de acessibilidade |
| Linhas de teste | 102 | 101 | nenhuma, 64 chamadas |
| Tempo, mediana de 3 | 19,2 s | 35,7 s | não medido |
| Defeitos plantados que pegou | 7 de 9 | 5 de 9 | não medido |
| Alarme falso | quando o texto do rótulo muda | quando o `id` muda | não medido |
| Defeitos de verdade que achou | 1 | nenhum | 4 |
| Repete sozinho no CI | sim | sim | não |

Cada defeito foi trocado na saída compilada, as duas suítes rodaram e a troca foi desfeita:

| Defeito plantado | Playwright | Cypress |
|---|---|---|
| Prazo aceita a meia-noite | pegou | pegou |
| Avaliador pode dar nota ao próprio projeto | pegou | pegou |
| Desempate olha o acesso antes do mérito | pegou | pegou |
| Formulário não limpa depois do envio | pegou | pegou |
| Foco não vai para o primeiro erro | pegou | pegou |
| Rótulo solto do campo | pegou | passou |
| Erro sem ligação com o campo | pegou | passou |
| Horários somem do poste | passou | passou |
| Nota quebra em duas linhas | passou | passou |

O que saiu disso:

- **As regras do edital, as duas suítes pegam.** A diferença aparece na acessibilidade. Procurar pelo rótulo faz o Playwright falhar quando o rótulo se solta. O Cypress, por `#id`, continua verde.
- **O que só se vê, nenhuma pega.** Os horários sumiram e a nota quebrou em duas linhas com tudo verde. A nota quebrada foi um defeito real, achado em uma captura da exploração.
- **A comparação achou um defeito da tela.** Na primeira medição, o passo 3 falhou no Playwright com um defeito plantado em outra página. O que se digitava nos primeiros 50 ms da página de inscrição era apagado, e o teste só falhava às vezes. O Cypress rodou a mesma versão e não acusou. O conserto está em [`raiz.ts`](apps/front/src/raiz.ts), com teste de unidade, e a medição foi refeita. Por isso nenhuma das suítes tenta de novo um teste que falhou.

## Limitações

- **Não há login.** A pessoa é escolhida na tela e vai no cabeçalho `x-pessoa`. Qualquer um pode trocar. Isso serve para mostrar as regras, não para proteger nada.
- **O Cypress em linguagem natural não rodou.** `cy.prompt` precisa de um projeto no Cypress Cloud. O [arquivo](e2e/cypress/linguagem-natural.cy.ts) está pronto e tipado, e os quatro testes aparecem como pulados. Para rodar, preencha o `.env` a partir do `.env.example`. Pode ser preciso ajustar as frases.
- **O workflow não rodou no GitHub.** Os mesmos comandos passaram no Windows 11. Em um container Linux (Alpine) passaram especificações, compilação, lint e os testes de unidade e da API. As duas suítes de navegador só rodaram no Windows, e nada foi testado no macOS.
- **Formulário de signals é experimental** no Angular 21. Está em uma tela só, com a versão fixada.
- **Avisos do `npm audit`.** Em 22 de dezembro de 2026 eram 16, todos em ferramenta de compilação ou de desenvolvimento, e 7 deles altos. As dependências que rodam na API e na tela não têm nenhum. Parte do conserto pede o Angular 22.
- **Um servidor, um edital.** As datas e os limites ficam em uma constante. Não dá para editar nem excluir espaço, projeto ou avaliação.
- **A exploração foi uma só.** Outra pessoa, ou outro modelo, acharia coisas diferentes.

## Origem

Projeto de estudo inspirado no material público da UniPDS (Engenharia de Software com IA Aplicada), com tema e código próprios. Feito com ajuda de IA (Claude).

A avaliação com nota, o prazo, o limite por pessoa e o desempate são acréscimos deste projeto. Pessoas, espaços, projetos e a cidade de Porto Aroeira são inventados.

## English summary

Palco Aberto is a fictional open call for cultural projects: venues are registered, artists submit projects and reviewers grade them.
It is an Nx monorepo with an Angular 21 front end, a NestJS API and a shared contracts library.
The specification came first, with four OpenSpec changes, now archived.
Business rules live on the server and use an injected clock, so every deadline can be tested and demonstrated.
The same user journey is tested with Playwright, with Cypress and by exploration through the Playwright MCP server, and the results are compared.
Run `npm ci` and `npm run tela`. No key, Docker or model is needed.

## Licença

[MIT](LICENSE)
