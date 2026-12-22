# Especificação delta

## Purpose

Garante que a jornada do edital funciona no navegador e que os jeitos de testar são comparados com a mesma medida.

## ADDED Requirements

### Requirement: Uma jornada, várias ferramentas

As suítes de Playwright e de Cypress DEVEM (MUST) percorrer os mesmos passos: enviar vazio, cadastrar espaço, inscrever projeto, ser recusado depois do prazo, avaliar, ser recusado no próprio projeto e ler o resultado com desempate.

#### Scenario: Passo sem teste

- **WHEN** um passo da jornada não é citado em uma das suítes
- **THEN** a conferência de cobertura falha e diz qual passo falta

### Requirement: Cypress por seletores sem IA

A suíte de Cypress por seletores NÃO DEVE (MUST NOT) usar comando de linguagem natural nem outro recurso de IA.

#### Scenario: Conferir o arquivo

- **WHEN** a conferência lê a suíte por seletores
- **THEN** não encontra `cy.prompt`

### Requirement: Linguagem natural sem chave

A suíte em linguagem natural DEVE (MUST) aparecer como pulada, com o motivo, quando não há chave do Cypress Cloud.

#### Scenario: Sem chave

- **WHEN** a suíte roda sem `CYPRESS_RECORD_KEY`
- **THEN** o teste conta como pulado, e não como aprovado

### Requirement: Registro da exploração

O repositório DEVE (MUST) guardar o registro da exploração pelo MCP do Playwright, com a chamada, o que a página mostrou e o que chamou atenção.

#### Scenario: Ler o registro

- **WHEN** alguém abre o registro
- **THEN** cada passo tem a ferramenta, os argumentos e o trecho da página que ela devolveu

### Requirement: Comparação medida

A comparação DEVE (MUST) sair de medição feita neste repositório: tempo, linhas e quais defeitos plantados cada suíte acusou.

#### Scenario: Defeito plantado

- **WHEN** um defeito é plantado e a suíte roda
- **THEN** o resultado registra se ela acusou ou deixou passar

#### Scenario: Trecho que sumiu

- **WHEN** o trecho a trocar não existe mais na saída compilada
- **THEN** o script para com erro e diz qual defeito precisa ser refeito
