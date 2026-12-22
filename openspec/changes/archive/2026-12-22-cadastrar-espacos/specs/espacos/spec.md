# Especificação delta

## Purpose

Registra os espaços culturais que vão receber apresentações, com o dia em que abrem e quantas pessoas cabem.

## ADDED Requirements

### Requirement: Cadastrar espaço

O sistema DEVE (MUST) registrar um espaço com nome, endereço, capacidade e dia, quando quem pede é a organização e as inscrições estão abertas.

#### Scenario: Cadastro aceito

- **WHEN** a organização envia os quatro campos válidos durante as inscrições
- **THEN** a resposta é 201, com o espaço e o número dele
- **AND** o espaço aparece na lista

#### Scenario: Inscrições encerradas

- **WHEN** a organização envia um espaço em 1º de abril de 2027, 0h
- **THEN** a resposta é 409 e diz quando o prazo acabou

### Requirement: Campos do espaço

O sistema DEVE (MUST) recusar no servidor nome com menos de 3 letras, endereço com menos de 5, capacidade que não seja número inteiro e dia que não seja do evento, com um motivo por campo.

#### Scenario: Tudo vazio

- **WHEN** chega um pedido sem nenhum campo
- **THEN** a resposta é 400, com os quatro campos e o que falta em cada um

#### Scenario: Capacidade em texto

- **WHEN** a capacidade chega como o texto "80"
- **THEN** a resposta é 400 no campo capacidade

#### Scenario: Campo que não existe

- **WHEN** chega um campo fora da lista
- **THEN** a resposta é 400 e cita o campo

### Requirement: Capacidade mínima

O sistema DEVE (MUST) aceitar só espaço com lugar para 40 pessoas ou mais.

#### Scenario: No limite

- **WHEN** a capacidade é 40
- **THEN** o espaço é aceito

#### Scenario: Abaixo do limite

- **WHEN** a capacidade é 39
- **THEN** a resposta é 400 e o motivo cita o mínimo de 40

### Requirement: Espaço sem repetição

O sistema DEVE (MUST) recusar o mesmo nome no mesmo dia, sem diferenciar maiúscula de minúscula.

#### Scenario: Mesmo nome, mesmo dia

- **WHEN** já existe "Galpão Três Rodas" no sábado e chega "galpão três rodas" no sábado
- **THEN** a resposta é 409

#### Scenario: Mesmo nome, outro dia

- **WHEN** já existe "Galpão Três Rodas" no sábado e chega o mesmo nome no domingo
- **THEN** o espaço é aceito

### Requirement: Estados do formulário de espaço

A tela DEVE (MUST) mostrar se está parada, enviando, se deu certo ou se falhou, e travar os campos e o botão durante o envio.

#### Scenario: Enviar vazio

- **WHEN** a pessoa envia sem preencher
- **THEN** cada campo mostra o próprio erro, ligado a ele para leitor de tela
- **AND** o foco vai para o primeiro campo com erro
- **AND** nenhum pedido sai para o servidor

#### Scenario: Durante o envio

- **WHEN** o pedido está a caminho
- **THEN** os campos e o botão ficam travados

#### Scenario: Deu certo

- **WHEN** o servidor aceita
- **THEN** a tela anuncia o espaço cadastrado e limpa o formulário

#### Scenario: O servidor recusa

- **WHEN** o servidor responde 400 ou 409
- **THEN** a tela mostra o motivo e mantém o que foi digitado
