# Proposta

## Why

O edital precisa saber quais espaços existem, em que dia abrem e quantas pessoas cabem antes de receber projetos. Hoje não há onde registrar isso, e o prazo do edital não está escrito em lugar nenhum do sistema.

## What Changes

- Calendário do edital com quatro fases (antes, inscrições, avaliação e resultado), decididas só pela hora.
- Relógio trocável: na demonstração, a hora é escolhida na tela, e toda regra de prazo usa essa hora.
- Lista de pessoas fictícias, cada uma com seus papéis. A tela diz quem está usando.
- Cadastro de espaço com nome, endereço, capacidade e dia, pela organização, enquanto as inscrições estão abertas.
- Tela de cadastro com formulário reativo.

Fora desta mudança: editar ou excluir espaço, login, mapa e foto do espaço.

## Capabilities

### New Capabilities

- `calendario`: fases do edital, relógio da demonstração e quem está usando.
- `espacos`: cadastro e lista dos espaços culturais.

### Modified Capabilities

Nenhuma. É a primeira mudança.

## Impact

- Cria o monorepo: front, API, contratos e regras, com a fronteira entre eles conferida pelo lint.
- Cria o banco SQLite com as tabelas de espaços e do relógio.
- Dependências novas: Nx, Angular, NestJS, class-validator, class-transformer, Vitest e ESLint.
