# Especificação delta

## Purpose

Recebe a nota por critério e o parecer de cada avaliador, sem conflito de interesse e só depois que as inscrições fecham.

## ADDED Requirements

### Requirement: Avaliar projeto

O sistema DEVE (MUST) registrar a avaliação de quem é avaliador, com nota de 0 a 10 em mérito, acesso e viabilidade, e um parecer.

#### Scenario: Avaliação aceita

- **WHEN** um avaliador envia as três notas e o parecer na fase de avaliação
- **THEN** a resposta é 201
- **AND** a programação passa a contar um parecer a mais

#### Scenario: Quem não é avaliador

- **WHEN** uma artista envia uma avaliação
- **THEN** a resposta é 403

### Requirement: Campos da avaliação

O sistema DEVE (MUST) recusar no servidor nota que não seja número inteiro de 0 a 10 e parecer com menos de 20 letras.

#### Scenario: No limite

- **WHEN** as notas são 0 e 10
- **THEN** a avaliação é aceita

#### Scenario: Fora do limite

- **WHEN** uma nota é 11, ou 7,5
- **THEN** a resposta é 400 no campo da nota

### Requirement: Nota só na fase de avaliação

O sistema DEVE (MUST) recusar avaliação enquanto as inscrições estão abertas e depois que o resultado sai.

#### Scenario: Inscrições ainda abertas

- **WHEN** a avaliação chega em 31 de março de 2027, 23h59m59s
- **THEN** a resposta é 409 e diz quando a avaliação começa

#### Scenario: Inscrições encerradas

- **WHEN** a avaliação chega em 1º de abril de 2027, 0h
- **THEN** a avaliação é aceita

#### Scenario: Depois do resultado

- **WHEN** a avaliação chega em 15 de abril de 2027, 9h
- **THEN** a resposta é 409 e diz que o resultado já saiu

### Requirement: Sem conflito de interesse

O sistema DEVE (MUST) recusar a avaliação do próprio projeto.

#### Scenario: Projeto próprio

- **WHEN** quem avalia é também quem inscreveu o projeto
- **THEN** a resposta é 409 e cita o conflito de interesse

### Requirement: Uma avaliação por pessoa e projeto

O sistema DEVE (MUST) aceitar uma avaliação de cada avaliador para cada projeto.

#### Scenario: Segunda avaliação

- **WHEN** o avaliador já avaliou o projeto e envia outra
- **THEN** a resposta é 409

### Requirement: Tela de avaliação

A tela DEVE (MUST) listar os projetos com a situação de cada um para quem está usando: falta avaliar, avaliado ou projeto próprio.

#### Scenario: Abrir como avaliador

- **WHEN** um avaliador que também inscreveu um projeto abre a tela
- **THEN** o projeto dele aparece marcado como próprio

#### Scenario: Abrir com outro papel

- **WHEN** quem está usando não é avaliador
- **THEN** a tela explica e indica trocar a pessoa
