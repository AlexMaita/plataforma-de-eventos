# programacao Specification

## Purpose

Mostra o que acontece em cada espaço e horário, quem disputa cada bloco e, na data do resultado, quem ficou e por quê.

## Requirements

### Requirement: Painel em blocos

O sistema DEVE (MUST) mostrar a programação por dia, com um bloco para cada horário e espaço, e em cada bloco os projetos que disputam aquele lugar.

#### Scenario: Bloco disputado

- **WHEN** três projetos pedem o mesmo espaço e horário
- **THEN** os três aparecem no mesmo bloco

#### Scenario: Bloco livre

- **WHEN** ninguém pediu aquele horário
- **THEN** o bloco aparece como livre

### Requirement: Filtros do painel

A tela DEVE (MUST) filtrar por dia e por linguagem sem perder a posição dos blocos.

#### Scenario: Só dança

- **WHEN** a pessoa escolhe dança
- **THEN** só os projetos de dança aparecem, no mesmo horário e espaço de antes

#### Scenario: Filtro sem resultado

- **WHEN** nenhum projeto do dia é da linguagem escolhida
- **THEN** a tela diz isso e oferece limpar o filtro

### Requirement: Estados do painel

A tela DEVE (MUST) mostrar carregando, erro com botão de tentar de novo e vazio com o caminho para inscrever.

#### Scenario: Falha ao carregar

- **WHEN** o servidor não responde
- **THEN** a tela diz o que houve e oferece tentar de novo

#### Scenario: Ninguém inscrito

- **WHEN** não há projeto até a hora do relógio
- **THEN** a tela diz que o poste está vazio e leva para a inscrição

### Requirement: Resultado na data

O sistema NÃO DEVE (MUST NOT) publicar nota nem ordem antes da fase de resultado. Antes dela, mostra quantos pareceres chegaram e quantos são esperados.

#### Scenario: Durante a avaliação

- **WHEN** alguém lê a programação em 5 de abril de 2027
- **THEN** a resposta traz a contagem de pareceres e nenhuma nota

#### Scenario: No resultado

- **WHEN** alguém lê a programação em 15 de abril de 2027, 9h
- **THEN** a resposta traz a nota, a média de cada critério e a ordem no bloco

### Requirement: Nota do projeto

O sistema DEVE (MUST) calcular a nota pela média das avaliações, com peso 5 para mérito, 3 para acesso e 2 para viabilidade, arredondada em duas casas.

#### Scenario: Uma avaliação

- **WHEN** as notas são 9, 7 e 8
- **THEN** a nota é 8,20

#### Scenario: Projeto sem avaliação

- **WHEN** o projeto não recebeu nenhuma avaliação
- **THEN** ele fica fora da ordem e a tela diz que não foi avaliado

### Requirement: Desempate por critério escrito

O sistema DEVE (MUST) resolver nota igual pela maior média em mérito, depois em acesso, depois pela inscrição mais antiga, e dizer qual critério decidiu o primeiro lugar.

#### Scenario: Decidido no mérito

- **WHEN** dois projetos do bloco têm 8,20, com mérito 9,00 e 8,00
- **THEN** o de mérito 9,00 fica em primeiro
- **AND** a tela diz que o desempate foi no mérito

#### Scenario: Tudo igual

- **WHEN** nota, mérito e acesso são iguais
- **THEN** a inscrição mais antiga fica em primeiro

#### Scenario: Sem empate

- **WHEN** as notas são diferentes
- **THEN** a tela não fala em desempate
