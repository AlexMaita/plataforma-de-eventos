/**
 * A mesma jornada em linguagem natural. `cy.prompt` manda cada passo para a IA do Cypress Cloud, então precisa de
 * CYPRESS_PROJECT_ID e CYPRESS_RECORD_KEY. Os passos estão em inglês porque é o idioma que a ferramenta entende melhor.
 */
const temChave = Boolean(Cypress.expose('temChave'));
const comChave = temChave ? it : it.skip;

describe(`jornada do edital, em linguagem natural${temChave ? '' : ' (pulada: falta CYPRESS_RECORD_KEY)'}`, () => {
  beforeEach(() => {
    cy.request('POST', '/api/recomecar');
  });

  comChave('1 e 2. Enviar vazio e cadastrar espaço', () => {
    cy.prompt([
      'visit /espacos',
      'click the "Cadastrar espaço" submit button inside the form',
      'verify the "Nome do espaço" field shows an error about 3 to 60 letters',
      'type "Salão Canário" in the "Nome do espaço" field',
      'type "Rua do Cais, 12" in the "Endereço" field',
      'type "40" in the "Quantas pessoas cabem" field',
      'select "sábado, 15 de maio" in the "Dia em que abre" field',
      'click the "Cadastrar espaço" submit button inside the form',
      'verify the page shows "Salão Canário está cadastrado para sábado"',
    ]);
  });

  comChave('3 e 4. Inscrever depois e dentro do prazo', () => {
    cy.prompt([
      'visit /inscrever',
      'select "Odara Quixaba (artista)" in the "Quem está usando" field',
      'type "Catraca" in the "Título" field',
      'type "Uma catraca de ônibus vira parceira de dança." in the "Sinopse" field',
      'choose the "Dança" option in the "Linguagem" group',
      'select "Coreto das Andorinhas, sábado, 90 lugares" in the "Espaço" field',
      'select "21:00" in the "Horário" field',
      'type "odara@exemplo.test" in the "E-mail de contato" field',
      'click the "1 abr" button',
      'click the "Inscrever projeto" submit button inside the form',
      'verify the page shows "As inscrições foram até 31 de março de 2027, 23h59."',
      'click the "15 mar" button',
      'click the "Inscrever projeto" submit button inside the form',
      'verify the page shows "Inscrição 11 recebida: Catraca."',
    ]);
  });

  comChave('5 e 6. Avaliar um projeto e ser recusado no próprio', () => {
    cy.prompt([
      'visit /avaliar',
      'select "Benê Sarandi (artista e avaliação)" in the "Quem está usando" field',
      'click the "5 abr avaliação" button',
      'click the "Correio de poemas" button',
      'choose 9 in the "Mérito artístico" group',
      'choose 7 in the "Acesso do público" group',
      'choose 8 in the "Viabilidade" group',
      'type "Poesia para quem passa, sem depender de som." in the "Parecer" field',
      'click the "Enviar avaliação" button',
      'verify the "Correio de poemas" button shows "Avaliado"',
      'click the "Fio de prumo" button',
      'choose 10 in each of the three groups of grades',
      'type "Gosto muito do meu próprio número." in the "Parecer" field',
      'click the "Enviar avaliação" button',
      'verify the page shows "conflito de interesse"',
    ]);
  });

  comChave('7. Resultado com desempate', () => {
    cy.prompt([
      'visit /',
      'click the "15 abr resultado" button',
      'verify the first project in the "Galpão Três Rodas, 19h" group is "Baile de lata" with the grade 8,23',
      'verify the page shows "Decidiu o mérito artístico: 9,00 a 8,00."',
    ]);
  });
});
