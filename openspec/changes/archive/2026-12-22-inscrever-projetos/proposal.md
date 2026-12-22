# Proposta

## Why

Com os espaços cadastrados, falta o outro lado do edital: a artista escolher um espaço e um horário e mandar o projeto dentro do prazo.

## What Changes

- Inscrição de projeto com título, sinopse, linguagem, espaço, horário, e-mail de contato e a marca de estreia.
- Prazo e limite de duas inscrições por pessoa, conferidos no servidor.
- Tela de inscrição com formulário de signals e a prévia da folha que vai para o poste.

Fora desta mudança: editar ou retirar inscrição, anexo, inscrição em grupo.

## Capabilities

### New Capabilities

- `inscricoes`: envio e lista dos projetos, com prazo e limite por pessoa.

### Modified Capabilities

Nenhuma.

## Impact

- Tabela nova de inscrições no banco.
- Regra nova em `regras` e classe de entrada nova em `contratos`.
- Dependência nova no front: `@angular/forms/signals`, que o Angular 21 ainda marca como experimental.
