# Especificação delta

## Purpose

Recebe os projetos das artistas dentro do prazo, cada um para um espaço e um horário, com limite por pessoa.

## ADDED Requirements

### Requirement: Inscrever projeto

O sistema DEVE (MUST) registrar o projeto de uma artista com título, sinopse, linguagem, espaço, horário, e-mail de contato e a marca de estreia.

#### Scenario: Inscrição aceita

- **WHEN** uma artista envia os campos válidos durante as inscrições
- **THEN** a resposta é 201, com o número da inscrição
- **AND** o projeto aparece na programação, no espaço e no horário escolhidos

#### Scenario: Espaço que não existe

- **WHEN** o número do espaço não está na lista
- **THEN** a resposta é 404 e pede para escolher um espaço da lista

### Requirement: Campos da inscrição

O sistema DEVE (MUST) recusar no servidor título com menos de 3 letras, sinopse com menos de 20, linguagem ou horário fora da lista, e-mail inválido e estreia que não seja verdadeiro ou falso, com um motivo por campo.

#### Scenario: Tudo vazio

- **WHEN** chega um pedido sem nenhum campo
- **THEN** a resposta é 400, com os sete campos e o que falta em cada um

#### Scenario: Estreia em texto

- **WHEN** a marca de estreia chega como o texto "sim"
- **THEN** a resposta é 400 no campo estreia

### Requirement: Prazo da inscrição

O sistema DEVE (MUST) aceitar inscrição só na fase de inscrições.

#### Scenario: Último segundo

- **WHEN** o projeto chega em 31 de março de 2027, 23h59m59s
- **THEN** a inscrição é aceita

#### Scenario: Um segundo depois

- **WHEN** o projeto chega em 1º de abril de 2027, 0h
- **THEN** a resposta é 409 e diz quando o prazo acabou

#### Scenario: Antes de abrir

- **WHEN** o projeto chega antes de 1º de março de 2027
- **THEN** a resposta é 409 e diz quando as inscrições abrem

### Requirement: Limite por pessoa

O sistema DEVE (MUST) aceitar no máximo duas inscrições da mesma pessoa.

#### Scenario: Segunda inscrição

- **WHEN** a pessoa já tem uma inscrição e envia outra
- **THEN** a inscrição é aceita

#### Scenario: Terceira inscrição

- **WHEN** a pessoa já tem duas inscrições e envia outra
- **THEN** a resposta é 409 e cita o limite

### Requirement: Contato reservado

O sistema NÃO DEVE (MUST NOT) devolver o e-mail de contato em nenhuma lista.

#### Scenario: Programação aberta

- **WHEN** alguém lê a programação
- **THEN** o e-mail não está na resposta

### Requirement: Prévia da folha

A tela DEVE (MUST) mostrar a folha do projeto enquanto a pessoa escreve, com a cor da linguagem escolhida.

#### Scenario: Trocar a linguagem

- **WHEN** a pessoa troca de música para dança
- **THEN** a prévia muda de cor e mostra o nome da linguagem

### Requirement: Estados do formulário de inscrição

A tela DEVE (MUST) seguir os mesmos estados do formulário de espaço: erro por campo, travado durante o envio, aviso de sucesso com caminho para a programação e motivo da recusa.

#### Scenario: Enviar vazio

- **WHEN** a pessoa envia sem preencher
- **THEN** cada campo obrigatório mostra o próprio erro e nenhum pedido sai

#### Scenario: Deu certo

- **WHEN** o servidor aceita
- **THEN** a tela anuncia a inscrição, limpa o formulário e oferece o link da programação
