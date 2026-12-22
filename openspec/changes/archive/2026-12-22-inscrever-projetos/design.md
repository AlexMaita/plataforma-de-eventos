# Design

## Context

O calendário e os espaços já existem. O formulário de espaço é reativo, com `FormGroup`. O material de origem pede os dois jeitos de escrever formulário no Angular, lado a lado.

## Goals / Non-Goals

**Goals:**

- Mostrar o mesmo problema resolvido com signals, para comparar com o formulário reativo.
- Recusar no servidor tudo o que o edital proíbe, com a regra citada pelo nome.

**Non-Goals:**

- Vaga garantida. Vários projetos podem disputar o mesmo espaço e horário. Quem decide é a avaliação.

## Decisions

### Formulário com signals nesta tela

O modelo é um `signal`, e a prévia lê o mesmo `signal`. Alternativa descartada: usar o formulário reativo de novo e ouvir `valueChanges`. Pediria uma inscrição e um estado a mais só para a prévia.

### A tela deixa enviar fora do prazo

Com as inscrições encerradas, a tela avisa e o botão continua funcionando. Quem recusa é o servidor. Alternativa descartada: travar o botão pela fase que o front conhece. A pessoa que abriu a página às 23h59 teria um botão liberado e uma regra diferente no servidor.

### Limite contado na hora de gravar

A contagem e a gravação ficam na mesma função, sem espera no meio. `node:sqlite` é síncrono, então dois pedidos juntos não passam pela mesma contagem. Alternativa descartada: contar na tela, que só vê o que ela mesma carregou.

### E-mail de contato não volta

A lista pública não traz o e-mail. Alternativa descartada: devolver tudo e esconder no front. O dado estaria na resposta para quem abrisse o navegador.

## Risks / Trade-offs

- [Formulário de signals pode mudar na próxima versão do Angular] → fica em uma tela só, com a versão fixada.
- [Espaço cadastrado depois da página aberta] → a lista de espaços é buscada ao abrir a tela.
