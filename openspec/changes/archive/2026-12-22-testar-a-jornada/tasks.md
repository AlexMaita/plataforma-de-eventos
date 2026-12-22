# Tarefas

## 1. Jornada

- [x] 1.1 Escrever `e2e/jornada.md` com os passos numerados. Conferir com o teste de cobertura, que lê o arquivo
- [x] 1.2 Explorar a tela pelo MCP do Playwright e guardar o registro. Conferir lendo `e2e/exploracao/registro.md`

## 2. Suítes

- [x] 2.1 Escrever a jornada em Playwright, por papel e nome. Conferir com `npx nx e2e e2e-playwright`
- [x] 2.2 Escrever a jornada em Cypress, por seletores. Conferir com `npx nx e2e e2e-cypress`
- [x] 2.3 Escrever a jornada em linguagem natural, pulada sem chave. Conferir que o relatório do Cypress conta o teste como pulado
- [x] 2.4 Repetir a jornada e consertar o que só falha às vezes. Conferir com `--repeat-each=10` no Playwright

## 3. Comparação

- [x] 3.1 Escrever o script dos defeitos plantados. Conferir que ele desfaz a troca e falha quando o trecho não existe
- [x] 3.2 Medir tempo, linhas e defeitos nas duas suítes e escrever a tabela no README. Conferir os números com `e2e/medicao.json`
- [x] 3.3 Rodar as duas suítes e a validação das especificações no workflow. Conferir a sintaxe do arquivo
