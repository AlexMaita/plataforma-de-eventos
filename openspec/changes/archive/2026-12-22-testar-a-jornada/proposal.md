# Proposta

## Why

Os testes de unidade não dizem se o edital funciona de ponta a ponta no navegador. Há três jeitos comuns de conferir isso, e o projeto quer comparar os três na mesma jornada, com medida.

## What Changes

- A jornada escrita uma vez, em português, antes de qualquer teste.
- A jornada em Playwright e em Cypress por seletores.
- A exploração por um agente com o MCP do Playwright, com o registro guardado.
- A jornada em linguagem natural do Cypress, pronta e pulada quando não há chave.
- Uma tabela com tempo, linhas e o que cada jeito pegou, inclusive com defeitos plantados.

Fora desta mudança: teste de carga, comparação de imagem e outros navegadores.

## Capabilities

### New Capabilities

- `verificacao`: o que os testes de ponta a ponta precisam cobrir e como são comparados.

### Modified Capabilities

Nenhuma.

## Impact

- Dois projetos novos no Nx: `e2e-playwright` e `e2e-cypress`.
- O Cypress fica em uma pasta com instalação separada, porque baixa um navegador próprio.
- O workflow passa a rodar os dois.
