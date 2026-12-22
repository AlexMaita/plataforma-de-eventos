# Design

## Context

As três telas de envio e o painel estão prontos. A mesma API serve a tela e os dados, então um servidor só atende os testes. O banco dos testes fica em memória e recomeça antes de cada teste.

## Goals / Non-Goals

**Goals:**

- Comparar os jeitos com a mesma jornada, no mesmo computador e no mesmo servidor.
- Deixar claro o que foi medido e o que é opinião.

**Non-Goals:**

- Escolher um vencedor. A tabela mostra o que cada um custa e pega.

## Decisions

### A jornada fica em um arquivo de texto

`e2e/jornada.md` tem os passos numerados. Cada teste cita o passo. Alternativa descartada: gerar os testes a partir do texto. Esconderia justamente a diferença que se quer ver.

### Cypress por seletores de atributo

A versão por seletores usa `#id` e `[name]`, como é comum em suítes antigas. O Playwright usa papel e nome. Alternativa descartada: usar papel nos dois com um plugin. A comparação perderia o contraste.

### Defeitos plantados

Um script troca um trecho da saída compilada, roda uma das suítes e desfaz. Alternativa descartada: contar só os defeitos achados durante o desenvolvimento. Dependeria de qual suíte foi escrita primeiro.

### Cypress fora da instalação principal

Quem quer só abrir a tela não deve baixar centenas de megabytes. Alternativa descartada: variável de ambiente para pular o download, que cada pessoa teria de conhecer.

### Linguagem natural pulada sem chave

`cy.prompt` exige um projeto ligado ao Cypress Cloud. Sem a chave, o teste aparece como pulado, com o motivo no título. Alternativa descartada: simular a resposta. Diria que rodou algo que não rodou.

### Falha que aparece às vezes é defeito até prova em contrário

As suítes não repetem o teste que falhou. Alternativa descartada: ligar as novas tentativas das ferramentas. A jornada passaria, e um defeito de tempo da tela ficaria escondido.

## Risks / Trade-offs

- [Tempo muda com o computador e com a memória livre] → a tabela diz a máquina, e o comando para medir de novo está no README.
- [Trecho plantado deixa de existir quando o código muda] → o script para com erro se não achar o trecho.
