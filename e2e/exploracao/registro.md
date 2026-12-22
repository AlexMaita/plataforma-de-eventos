# Registro da exploração

Feita em 22 de dezembro de 2026 com o servidor MCP do Playwright (`npx -y @playwright/mcp@0.0.88 --browser chrome --headless --isolated`), na tela em `http://127.0.0.1:4251`, com o banco em memória. Quem explorou foi um agente (Claude). Ele mandou as chamadas em blocos, por um script que fala com o servidor MCP, e leu a resposta de cada bloco antes de decidir o próximo.

Foram 64 chamadas. Os trechos são recortes literais do que a ferramenta devolveu, sem as marcas de referência (`ref=e12`). Linha com `+` é o que mudou na página depois da chamada.

O que a exploração achou, e que nenhum teste tinha acusado:

1. Títulos de seção pulavam do nível 1 para o 3.
2. Campos obrigatórios não se anunciavam como obrigatórios, ou só alguns.
3. Data e hora escritas como "1 de abril de 2027, 00h00".
4. Com quatro espaços no mesmo dia, a nota 8,40 quebrava em duas linhas.

Os quatro foram corrigidos. Os três primeiros ganharam teste de unidade. O último foi conferido em uma captura nova.

## Primeira volta: abrir e andar só com o teclado

1. `browser_navigate` `{"url": "http://127.0.0.1:4251/"}`

```text
- combobox "Quem está usando":
  - button "20 fev antes de abrir":
  - button "15 mar inscrições" [pressed]:
  - button "31 mar 23h59, último segundo":
  - button "1 abr 0h, encerrou":
  - button "5 abr avaliação":
  - button "15 abr resultado":
- status: Inscrições abertas. O relógio marca 15 de março de 2027, 14h00.
- heading "Programação" [level=1]
    - heading [level=2] [aria-hidden]: 15h
    - group "Galpão Três Rodas, 15h":
      - heading "Galpão Três Rodas" [level=3]
    - group "Coreto das Andorinhas, 15h":
        - heading "Correio de poemas" [level=4]
```

O título da hora (15h) está escondido do leitor de tela. A página pula do nível 1 para o 3. **Corrigido depois**, ver a chamada 51.

2. `browser_press_key` `{"key": "Tab"}`
3. `browser_press_key` `{"key": "Tab"}`
4. `browser_press_key` `{"key": "Tab"}`
5. `browser_press_key` `{"key": "Tab"}`
6. `browser_press_key` `{"key": "Tab"}`
7. `browser_press_key` `{"key": "Enter"}`

```text
- heading "Inscrever projeto" [level=1]
    - textbox "Título"
    - textbox "Sinopse"
    - combobox "Espaço" [required]:
    - combobox "Horário" [required]:
    - textbox "E-mail de contato" [required]
  - heading "Título do projeto" [level=4]
```

Cinco vezes Tab e um Enter chegam à inscrição. Espaço, horário e e-mail se anunciam como obrigatórios. Título e sinopse, não. **Corrigido depois**, ver a chamada 53.

8. `browser_evaluate` `{"function": "() => { const e = document.activeElement; const s = getComputedStyle(e); return [e.tagName, e.textContent.trim().slice(0, 40), s.outlineStyle, s.outlineWidth, location.pathname]; }"}`

```text
[
  "MAIN",
  "Inscrever projeto\n    Até 2 por pessoa. ",
  "none",
  "3px",
  "/inscrever"
]
```

O foco vai para o conteúdo da página nova, e não para o topo.

## Passo 1, enviar vazio

9. `browser_navigate` `{"url": "http://127.0.0.1:4251/espacos"}`

```text
  - textbox "Nome do espaço"
  - textbox "Endereço"
  - spinbutton "Quantas pessoas cabem"
  - combobox "Dia em que abre":
- button "Cadastrar espaço"
```

Nenhum campo do cadastro de espaço se anuncia como obrigatório. **Corrigido depois**, ver a chamada 54.

10. `browser_click` `{"target": "button[type=submit]"}`

```text
+ - textbox "Nome do espaço" [active] [invalid]
+ - paragraph: Escreva o nome com 3 a 60 letras.
+ - textbox "Endereço" [invalid]
+ - paragraph: Escreva o endereço com 5 a 120 letras.
+ - spinbutton "Quantas pessoas cabem" [invalid]
+ - paragraph: Informe um número inteiro de 40 a 5000. O edital pede lugar para 40 pessoas ou mais.
+ - combobox "Dia em que abre" [invalid]:
+ - paragraph: Escolha um dos dias do evento.
```

11. `browser_network_requests` `{"static": false, "filter": "/api/"}`

```text
14. [GET] http://127.0.0.1:4251/api/situacao => [200] OK
15. [GET] http://127.0.0.1:4251/api/espacos => [200] OK
```

Só leituras. O envio vazio não saiu do navegador.

## Passo 2, cadastrar espaço, primeira tentativa

12. `browser_fill_form` `{"fields": {"#nome": "Salão Canário", "#endereco": "Rua do Cais, 12", "#capacidade": "40", "#dia": "sábado, 15 de maio"}}`
13. `browser_press_key` `{"key": "Tab"}`
14. `browser_press_key` `{"key": "Enter"}`

```text
+ - textbox "Nome do espaço": Salão Canário
+ - textbox "Endereço": Rua do Cais, 12
+ - spinbutton "Quantas pessoas cabem": "40"
+ - combobox "Dia em que abre" [active]:
+   - option "Escolha"
+   - option "sábado, 15 de maio" [selected]
```

O Tab parou na lista de dias, e Enter em uma lista não envia o formulário. É o comportamento do navegador. O espaço não foi cadastrado nesta volta, e o passo foi refeito na chamada 57.

## Passos 3 e 4, inscrever dentro e fora do prazo

15. `browser_click` `{"target": "nav a[href=\"/\"]"}`
16. `browser_select_option` `{"target": "#quem", "values": ["odara"]}`
17. `browser_click` `{"target": "nav a[href=\"/inscrever\"]"}`
18. `browser_fill_form` `{"fields": {"#titulo": "Catraca", "#sinopse": "Uma catraca de ônibus vira parceira de dança.", "#linguagem-danca": "true", "#espaco": "Coreto das Andorinhas, sábado, 90 lugares", "#horario": "21:00", "#contato": "odara@exemplo.test"}}`
19. `browser_snapshot` `{"target": "aside.previa"}`

```text
complementary "Prévia da folha":
- paragraph: Assim ela vai para o poste
- generic:
  - paragraph:
    - generic: Dança
  - heading "Catraca" [level=4]
  - paragraph: Odara Quixaba
  - paragraph: Uma catraca de ônibus vira parceira de dança.
```

A prévia acompanhou o formulário.

20. `browser_click` `{"target": "button:has-text(\"1 abr\")"}`
21. `browser_click` `{"target": "form button[type=submit]"}`

```text
+     - alert [active]: As inscrições foram até 31 de março de 2027, 23h59.
+ - generic "+ Bastidores POST /api/inscricoes 409 inscricoes-encerradas":
+   - code: POST /api/inscricoes
+   - generic: "409"
+   - generic: inscricoes-encerradas
```

A recusa veio do servidor, e o foco foi para o motivo.

22. `browser_evaluate` `{"function": "() => [document.activeElement.textContent, document.querySelector(\"#titulo\").value]"}`

```text
[
  "As inscrições foram até 31 de março de 2027, 23h59.",
  "Catraca"
]
```

O que foi digitado continua no campo.

23. `browser_click` `{"target": "button:has-text(\"15 mar\")"}`
24. `browser_click` `{"target": "form button[type=submit]"}`

```text
+     - status [active]:
+       - text: "Inscrição 11 recebida: Catraca."
+       - link "Ver na programação":
+ - generic "+ Bastidores POST /api/inscricoes 201":
+   - code: POST /api/inscricoes
+   - generic: "201"
```

Com a data de volta para 15 de março, o mesmo formulário passou.

## Passo 6, avaliar o próprio projeto pelo teclado

25. `browser_click` `{"target": "button:has-text(\"5 abr\")"}`

```text
Error: browserBackend.callTool: Error: strict mode violation: locator('button:has-text("5 abr")') resolved to 2 elements:
    1) <button type="button" aria-pressed="false">…</button> aka getByRole('button', { name: 'abr avaliação' })
    2) <button type="button" aria-pressed="false">…</button> aka getByRole('button', { name: 'abr resultado' })
```

Erro meu: o trecho "5 abr" também está em "15 abr". A data não mudou. Nas suítes, o botão é achado pelo nome inteiro.

26. `browser_select_option` `{"target": "#quem", "values": ["bene"]}`
27. `browser_click` `{"target": "nav a[href=\"/avaliar\"]"}`
28. `browser_click` `{"target": "#projeto-8"}`

```text
- paragraph: Não é login. Qualquer um pode trocar.
- paragraph: Que dia é hoje
  - paragraph: Empate na nota é resolvido pelo mérito, depois pelo acesso, depois por quem se inscreveu primeiro.
  - heading "Fio de prumo" [active] [level=2]
  - paragraph: Circo, de Benê Sarandi. Um pedreiro monta uma parede enquanto anda sobre a linha que mede o prumo dela.
  - paragraph: Este projeto é seu. O edital não deixa avaliar o próprio projeto, e o servidor vai recusar.
    - group "Mérito artístico peso 5":
    - group "Acesso do público peso 3":
    - group "Viabilidade peso 2":
      - textbox "Parecer"
```

29. `browser_press_key` `{"key": "Tab"}`
30. `browser_press_key` `{"key": "ArrowRight"}`
31. `browser_press_key` `{"key": "ArrowRight"}`
32. `browser_press_key` `{"key": "Tab"}`
33. `browser_press_key` `{"key": "Space"}`
34. `browser_press_key` `{"key": "Tab"}`
35. `browser_press_key` `{"key": "Space"}`
36. `browser_press_key` `{"key": "Tab"}`
37. `browser_type` `{"target": "#parecer", "text": "Gosto do meu próprio número."}`
38. `browser_press_key` `{"key": "Tab"}`
39. `browser_press_key` `{"key": "Enter"}`

```text
+             - radio "2" [checked]
+             - radio "0" [checked]
+             - radio "0" [checked]
+         - textbox "Parecer": Gosto do meu próprio número.
+     - alert [active]: A avaliação começa em 1 de abril de 2027, 00h00, depois que as inscrições fecham.
+ - generic "+ Bastidores POST /api/inscricoes/8/avaliacoes 409 avaliacao-nao-aberta":
+   - generic: "409"
+   - generic: avaliacao-nao-aberta
```

Tab entra em cada escala, setas e espaço escolhem a nota. Como a data não tinha mudado, a recusa foi pelo prazo. O texto dizia "1 de abril de 2027, 00h00". **Corrigido depois** para "1º de abril de 2027, 0h".

40. `browser_click` `{"target": ".regua button:nth-child(5)"}`
41. `browser_click` `{"target": "form button[type=submit]"}`

```text
+     - alert [active]: Você inscreveu este projeto. Há conflito de interesse, e outra pessoa precisa avaliar.
+ - generic "+ Bastidores POST /api/inscricoes/8/avaliacoes 409 conflito-de-interesse":
+   - generic: "409"
+   - generic: conflito-de-interesse
```

Com a data certa, a recusa é pelo conflito de interesse.

## Passo 5, avaliar

42. `browser_click` `{"target": "#projeto-4"}`
43. `browser_click` `{"target": "form button[type=submit]"}`

```text
+             - radio "0" [active]
+         - paragraph: Dê uma nota inteira de 0 a 10.
+         - paragraph: Dê uma nota inteira de 0 a 10.
+         - paragraph: Dê uma nota inteira de 0 a 10.
+         - paragraph: Escreva o parecer com 20 a 600 letras.
+     - alert: Confira os campos marcados.
+ - generic "+ Bastidores POST /api/inscricoes/4/avaliacoes 400 campos-invalidos":
+   - generic: "400"
+   - generic: campos-invalidos
```

Trocar de projeto limpou as notas do anterior. O envio vazio foi ao servidor, que respondeu 400 com um motivo por campo.

44. `browser_click` `{"target": "label:has(#merito-9)"}`
45. `browser_click` `{"target": "label:has(#acesso-7)"}`
46. `browser_click` `{"target": "label:has(#viabilidade-8)"}`
47. `browser_type` `{"target": "#parecer", "text": "Poesia para quem passa, sem depender de som.", "submit": false}`
48. `browser_click` `{"target": "form button[type=submit]"}`
49. `browser_click` `{"target": "nav a[href=\"/\"]"}`

```text
- heading "Correio de poemas" [level=4]
- paragraph: 3 de 3 pareceres
```

O bloco passou de 2 para 3 pareceres.

## Passo 7, resultado

50. `browser_click` `{"target": ".regua button:nth-child(6)"}`

```text
    - generic: Na programação
    - generic: Na programação
    - generic: 7,20
    - generic: 2º no bloco
  - heading "Baile de lata" [level=4]
    - generic: 8,23
    - generic: Na programação
  - heading "A sala de espera anda" [level=4]
    - generic: 8,23
    - generic: 2º no bloco
  - heading "Queda em dupla" [level=4]
    - generic: 7,20
    - generic: 3º no bloco
- paragraph: "Empate em 8,23. Decidiu o mérito artístico: 9,00 a 8,00."
```

O empate em 8,23 aparece com o critério que decidiu.

## Segunda volta: conferir os acertos

51. `browser_navigate` `{"url": "http://127.0.0.1:4251/"}`

```text
- heading "Programação" [level=1]
    - heading "15h" [level=2]
      - heading "Galpão Três Rodas" [level=3]
      - heading "Coreto das Andorinhas" [level=3]
        - heading "Correio de poemas" [level=4]
    - heading "17h" [level=2]
      - heading "Galpão Três Rodas" [level=3]
      - heading "Coreto das Andorinhas" [level=3]
      - heading "Galpão Três Rodas" [level=3]
      - heading "Coreto das Andorinhas" [level=3]
      - heading "Galpão Três Rodas" [level=3]
      - heading "Coreto das Andorinhas" [level=3]
```

A hora voltou a ser título. Os níveis vão de 1 a 4 sem pular.

52. `browser_click` `{"target": ".regua button:nth-child(4)"}`
53. `browser_navigate` `{"url": "http://127.0.0.1:4251/inscrever"}`

```text
- textbox "Título" [required]
- textbox "Sinopse" [required]
- combobox "Espaço" [required]:
- combobox "Horário" [required]:
- textbox "E-mail de contato" [required]
```

54. `browser_navigate` `{"url": "http://127.0.0.1:4251/espacos"}`
55. `browser_evaluate` `{"function": "() => [...document.querySelectorAll(\"[aria-required]\")].map((e) => e.id)"}`

```text
[
  "nome",
  "endereco",
  "capacidade",
  "dia"
]
```

56. `browser_console_messages` `{"level": "error", "all": true}`

```text
Total messages: 4 (Errors: 4, Warnings: 0)
[ERROR] Failed to load resource: the server responded with a status of 409 (Conflict) @ http://127.0.0.1:4251/api/inscricoes:1
[ERROR] Failed to load resource: the server responded with a status of 409 (Conflict) @ http://127.0.0.1:4251/api/inscricoes/8/avaliacoes:1
[ERROR] Failed to load resource: the server responded with a status of 409 (Conflict) @ http://127.0.0.1:4251/api/inscricoes/8/avaliacoes:1
[ERROR] Failed to load resource: the server responded with a status of 400 (Bad Request) @ http://127.0.0.1:4251/api/inscricoes/4/avaliacoes:1
```

Só as quatro recusas pedidas durante a exploração.

## Passo 2, de novo

57. `browser_navigate` `{"url": "http://127.0.0.1:4251/espacos"}`
58. `browser_click` `{"target": "button.recomecar"}`
59. `browser_fill_form` `{"fields": {"#nome": "Salão Canário", "#endereco": "Rua do Cais, 12", "#capacidade": "40", "#dia": "sábado, 15 de maio"}}`
60. `browser_click` `{"target": "form button[type=submit]"}`

```text
+   - listitem: Salão Canário, 40 lugares
+ - status [active]: Salão Canário está cadastrado para sábado, com 40 lugares.
```

61. `browser_click` `{"target": "nav a[href=\"/\"]"}`

```text
  - generic: Salão Canário
- group "Salão Canário, 15h":
  - heading "Salão Canário" [level=3]
- group "Salão Canário, 17h":
  - heading "Salão Canário" [level=3]
- group "Salão Canário, 19h":
  - heading "Salão Canário" [level=3]
- group "Salão Canário, 21h":
  - heading "Salão Canário" [level=3]
```

O espaço novo virou uma coluna de sábado, com os quatro horários livres.

62. `browser_click` `{"target": ".regua button:nth-child(6)"}`
63. `browser_resize` `{"width": 1280, "height": 1500}`
64. `browser_take_screenshot` `{"filename": "resultado.png", "fullPage": false}`

A captura mostra a nota 8,40 quebrada em duas linhas, com "8,4" em cima e "0" embaixo. O texto da página estava certo, então só a imagem revela. **Corrigido depois**.

![Programação com quatro espaços no sábado e a nota quebrada](resultado.png)
