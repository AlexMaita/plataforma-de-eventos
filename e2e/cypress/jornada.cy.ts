// Os passos estão em ../jornada.md. Aqui cada elemento é achado por seletor: id, nome de campo e classe.

const NOTAS = ['merito', 'acesso', 'viabilidade'];

function abrir(caminho: string): void {
  cy.get(`nav a[href="${caminho}"]`).click();
}

function mudarData(posicao: number, fase: string): void {
  cy.get('.regua button').eq(posicao).click();
  cy.get('.fase').should('contain', fase);
}

function preencherProjeto(): void {
  cy.get('#titulo').type('Catraca');
  cy.get('#sinopse').type('Uma catraca de ônibus vira parceira de dança.');
  cy.get('#linguagem-danca').check({ force: true });
  cy.get('#espaco').select('2');
  cy.get('#horario').select('21:00');
  cy.get('#contato').type('odara@exemplo.test');
}

function darNotas(projeto: number, notas: number[], parecer: string): void {
  cy.get(`#projeto-${projeto}`).click();
  NOTAS.forEach((criterio, i) => cy.get(`#${criterio}-${notas[i]}`).check({ force: true }));
  cy.get('#parecer').type(parecer);
  cy.get('form button[type="submit"]').click();
}

describe('jornada do edital, por seletores', () => {
  beforeEach(() => {
    cy.request('POST', '/api/recomecar');
    cy.visit('/');
  });

  it('1. Enviar vazio', () => {
    cy.intercept('POST', '/api/**', cy.spy().as('envio'));
    abrir('/espacos');
    cy.get('form button[type="submit"]').click();

    cy.get('#erro-nome').should('be.visible').and('contain', '3 a 60 letras');
    cy.get('#erro-endereco').should('be.visible').and('contain', '5 a 120 letras');
    cy.get('#erro-capacidade').should('be.visible').and('contain', '40 pessoas ou mais');
    cy.get('#erro-dia').should('be.visible').and('contain', 'um dos dias');
    cy.get('#nome').should('have.focus');
    cy.get('@envio').should('not.have.been.called');
  });

  it('2. Cadastrar espaço', () => {
    abrir('/espacos');
    cy.get('#nome').type('Salão Canário');
    cy.get('#endereco').type('Rua do Cais, 12');
    cy.get('#capacidade').type('40');
    cy.get('#dia').select('2027-05-15');
    cy.get('form button[type="submit"]').click();

    cy.get('.recado.certo').should('be.visible').and('contain', 'Salão Canário está cadastrado para sábado, com 40 lugares.');
    cy.get('#nome').should('have.value', '');
    abrir('/');
    cy.get('.cabeca li').last().should('contain', 'Salão Canário');
    cy.get('.hora').first().find('.bloco').last().should('contain', 'Livre');
  });

  it('3. Inscrever projeto', () => {
    cy.get('#quem').select('odara');
    abrir('/inscrever');
    preencherProjeto();
    cy.get('.previa h4').should('have.text', 'Catraca');
    cy.get('.previa .folha').should('have.attr', 'data-linguagem', 'danca');
    cy.get('form button[type="submit"]').click();

    cy.get('.recado.certo').should('be.visible').and('contain', 'Inscrição 11 recebida: Catraca.');
    cy.get('#titulo').should('have.value', '');
    cy.get('.recado a').click();
    cy.get('.hora').eq(3).find('.bloco').eq(1).find('.folha h4').should('have.text', 'Catraca');
  });

  it('4. Depois do prazo', () => {
    cy.get('#quem').select('odara');
    abrir('/inscrever');
    preencherProjeto();
    mudarData(3, '1º de abril de 2027, 0h');
    cy.get('form button[type="submit"]').click();

    cy.get('.recado.falhou').should('be.visible').and('contain', 'As inscrições foram até 31 de março de 2027, 23h59.');
    cy.get('#titulo').should('have.value', 'Catraca');
  });

  it('5. Avaliar', () => {
    mudarData(4, '5 de abril de 2027, 10h');
    cy.get('#quem').select('bene');
    abrir('/avaliar');
    darNotas(4, [9, 7, 8], 'Poesia para quem passa, sem depender de som.');

    cy.get('#projeto-4').should('contain', 'Avaliado');
    abrir('/');
    cy.get('.hora').first().find('.pareceres').should('contain', '3 de 3 pareceres');
  });

  it('6. Projeto próprio', () => {
    mudarData(4, '5 de abril de 2027, 10h');
    cy.get('#quem').select('bene');
    abrir('/avaliar');
    darNotas(8, [10, 10, 10], 'Gosto muito do meu próprio número.');

    cy.get('.recado.falhou').should('be.visible').and('contain', 'conflito de interesse');
    cy.get('#projeto-8').should('contain', 'Seu projeto');
  });

  it('7. Resultado com desempate', () => {
    mudarData(5, '15 de abril de 2027, 9h');
    cy.get('.hora').eq(2).find('.bloco').first().within(() => {
      cy.get('.folha h4').eq(0).should('have.text', 'Baile de lata');
      cy.get('.folha h4').eq(1).should('have.text', 'A sala de espera anda');
      cy.get('.folha h4').eq(2).should('have.text', 'Queda em dupla');
      cy.get('.nota b').eq(0).should('have.text', '8,23');
      cy.get('.nota b').eq(1).should('have.text', '8,23');
      cy.get('.desempate').should('contain', 'Decidiu o mérito artístico: 9,00 a 8,00.');
    });
  });
});
