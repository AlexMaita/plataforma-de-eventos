# Design

## Context

O repositório está vazio. O motivo está em `proposal.md`. Duas restrições pesam: a tela precisa abrir em uma máquina nova sem chave nem Docker, e o prazo precisa ser demonstrável sem esperar o dia chegar.

## Goals / Non-Goals

**Goals:**

- Uma definição só para cada campo, usada pela API e pelo front.
- Regra de prazo testável com uma data passada como argumento.
- Erro de validação com campo e motivo, para a tela mostrar ao lado do campo certo.

**Non-Goals:**

- Autenticação. O cabeçalho `x-pessoa` diz quem é, e qualquer um pode trocar.
- Vários editais ao mesmo tempo. As datas e os limites ficam em uma constante.

## Decisions

### Quatro projetos, com dependência em um sentido só

`front` usa `contratos`. `api` usa `contratos` e `regras`. `regras` usa `contratos`. O lint recusa qualquer outra ligação. Alternativa descartada: deixar o front importar as regras e esconder o botão quando a regra não passa. Seriam dois lugares decidindo, e o do navegador pode ser burlado.

### Classe de entrada em um caminho separado

`@palco/contratos/entrada` tem as classes com as anotações do class-validator. O front importa só o tipo delas, que some na compilação. Alternativa descartada: uma interface para o front e uma classe para a API. As duas ficariam diferentes no primeiro campo novo.

### Relógio como dependência

Os serviços recebem um `Relogio` com `agora()`. A versão da demonstração guarda a hora escolhida no banco. As regras recebem a data pronta. Alternativa descartada: trocar o relógio global nos testes. Funciona no teste e não ajuda a demonstrar na tela.

### SQLite do próprio Node

`node:sqlite`, em arquivo. Alternativa descartada: guardar em memória, como no material de origem. A restrição de unicidade no banco e o reinício sem perder dado valem as poucas linhas de SQL. Um banco à parte pediria outro serviço ligado.

### Um formato de erro

Toda resposta de erro tem `status`, `erro`, `mensagem` e, quando é validação, `campos`. Entrada inválida é 400. Regra do edital violada é 409. Papel errado é 403.

## Risks / Trade-offs

- [O front compila contra a saída dos contratos] → a ordem de compilação fica declarada no Nx, e não na memória de quem roda.
- [Datas com fuso] → as datas do edital são gravadas com o deslocamento de Brasília, e a tela formata sempre nesse fuso.
- [Alguém entender a escolha de pessoa como login] → a tela e o README dizem que não é segurança.
