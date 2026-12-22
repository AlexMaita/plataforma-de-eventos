# Tarefas

## 1. Monorepo

- [x] 1.1 Criar os projetos `front`, `api`, `contratos` e `regras` no Nx, sem nuvem, sem daemon e sem telemetria. Conferir com `npx nx show projects`
- [x] 1.2 Marcar cada projeto e escrever a regra de fronteira no lint. Conferir com um teste que importa `@palco/regras` a partir do front e espera erro

## 2. Contratos e calendário

- [x] 2.1 Escrever as datas, os limites e as listas do edital em `contratos`. Conferir com a compilação
- [x] 2.2 Escrever as classes de entrada do espaço e do relógio, com mensagem em cada anotação. Conferir com os testes de validação da API
- [x] 2.3 Escrever a fase em `regras`, com teste em cima de cada limite. Conferir com `npx nx test regras`

## 3. API

- [x] 3.1 Abrir o banco, criar as tabelas e pôr a semente. Conferir com o teste de recomeçar
- [x] 3.2 Relógio, lista de pessoas e checagem de papel. Conferir com os testes de 400, 403 e troca de hora
- [x] 3.3 Criar e listar espaços, com 201, 400, 403 e 409. Conferir com `npx nx test api`
- [x] 3.4 Servir a tela pela API, com política de conteúdo e checagem de endereço. Conferir com os testes de proteção

## 4. Tela

- [x] 4.1 Página geral: navegação, quem está usando, relógio e registro das respostas da API. Conferir no navegador
- [x] 4.2 Formulário reativo de espaço, com os estados e o foco no primeiro erro. Conferir com `npx nx test front`
