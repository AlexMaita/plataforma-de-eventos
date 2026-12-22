# Design

## Context

Espaços e inscrições já existem. A programação precisa funcionar em todas as fases, inclusive quando a pessoa volta o relógio na demonstração.

## Goals / Non-Goals

**Goals:**

- Dois leitores chegarem à mesma ordem com papel e caneta.
- A tela explicar por que um projeto ficou na frente do outro.

**Non-Goals:**

- Nota de corte. Todo bloco com projeto avaliado tem um escolhido.

## Decisions

### Nota em centésimos, com número inteiro

Os pesos somam 10 e cada critério vai de 0 a 10, então cada avaliação vale de 0 a 100 pontos. A nota do projeto é a média em centésimos, arredondada uma vez. O empate é comparado no número publicado. Alternativa descartada: comparar a média com todas as casas. Dois projetos com 8,20 na tela poderiam ter ordem decidida por uma diferença que ninguém vê.

### Desempate em ordem fixa

Maior média em mérito, depois em acesso, depois quem se inscreveu primeiro. Alternativa descartada: sorteio. A demonstração daria um resultado diferente a cada vez, e o teste também.

### Leitura até a hora do relógio

Inscrições e avaliações guardam a hora em que foram feitas, e a leitura só traz o que já aconteceu. Voltar o relógio mostra o edital como estava. Alternativa descartada: uma semente por fase. Seriam seis cópias dos mesmos dados.

### Nota escondida no servidor

Antes do resultado, a resposta traz só quantos pareceres chegaram. Alternativa descartada: mandar a nota e esconder na tela.

### Filtro no navegador

O painel inteiro cabe em uma resposta. O filtro é um valor calculado a partir de signals. Alternativa descartada: filtro na API, que pediria uma ida ao servidor por clique.

## Risks / Trade-offs

- [Quem é avaliador e autor tem um parecer a menos] → a conta usa a média, e a tela mostra quantos eram esperados.
- [Bloco com um projeto só] → ele é programado sem disputa, e a tela não fala em desempate.
