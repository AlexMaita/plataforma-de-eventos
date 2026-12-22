# Especificação delta

## Purpose

Diz em que fase o edital está, com qual relógio, e quem está usando a tela. Toda regra de prazo depende desta capacidade.

## ADDED Requirements

### Requirement: Fase decidida pela hora

O sistema DEVE (MUST) calcular a fase só pela hora do relógio: antes, inscrições, avaliação ou resultado. As inscrições vão de 1º de março de 2027, 0h, até 31 de março, 23h59m59s. O resultado sai em 15 de abril, 9h. Tudo no horário de Brasília.

#### Scenario: Último segundo das inscrições

- **WHEN** o relógio marca 31 de março de 2027, 23h59m59s
- **THEN** a fase é inscrições

#### Scenario: Meia-noite seguinte

- **WHEN** o relógio marca 1º de abril de 2027, 0h
- **THEN** a fase é avaliação

#### Scenario: Antes de abrir

- **WHEN** o relógio marca 28 de fevereiro de 2027, 23h59m59s
- **THEN** a fase é antes

#### Scenario: Hora do resultado

- **WHEN** o relógio marca 15 de abril de 2027, 9h
- **THEN** a fase é resultado

### Requirement: Relógio da demonstração

O sistema DEVE (MUST) deixar escolher a hora do relógio e usar essa hora em todas as regras até a próxima escolha.

#### Scenario: Escolher uma hora

- **WHEN** a pessoa escolhe 5 de abril de 2027, 10h
- **THEN** a tela passa a mostrar essa hora e a fase de avaliação

#### Scenario: Data que não existe

- **WHEN** chega um texto que não é data
- **THEN** a resposta é 400, com o campo e o motivo
- **AND** o relógio não muda

### Requirement: Quem está usando

O sistema DEVE (MUST) receber em cada ação quem é a pessoa e recusar a ação que não cabe ao papel dela.

#### Scenario: Papel errado

- **WHEN** uma artista tenta cadastrar um espaço
- **THEN** a resposta é 403 e diz qual papel pode fazer isso

#### Scenario: Pessoa desconhecida

- **WHEN** a ação chega sem pessoa, ou com uma que não está na lista
- **THEN** a resposta é 400 e pede para escolher alguém da lista

### Requirement: Recomeçar a demonstração

O sistema DEVE (MUST) voltar aos dados e à hora iniciais quando a pessoa pedir.

#### Scenario: Recomeçar depois de cadastrar

- **WHEN** a pessoa cadastra um espaço e depois recomeça
- **THEN** o espaço novo some e o relógio volta para 15 de março de 2027, 14h
