describe('HTML Document', () => {
  it('redirects a visitor who is not signed in before sending any HTML', () => {
    cy.request({ url: '/movie/438148', followRedirect: false }).then(
      (response) => {
        expect(response.status).to.eq(307);
        expect(response.headers.location).to.eq('/login');
      }
    );
  });

  it('redirects a signed in user away from the login page', () => {
    cy.loginAsAdmin();

    cy.request({ url: '/login', followRedirect: false }).then((response) => {
      expect(response.status).to.eq(307);
      expect(response.headers.location).to.eq('/');
    });
  });

  it('does not treat a missing file as a page', () => {
    cy.request({ url: '/missing.png', failOnStatusCode: false })
      .its('status')
      .should('eq', 404);
  });

  it('renders the app without requesting the settings or the user first', () => {
    cy.loginAsAdmin();

    // Never answered, so the page can only render from the document
    cy.intercept('/api/v1/settings/public', () => new Promise(() => undefined));
    cy.intercept('/api/v1/auth/me', () => new Promise(() => undefined));

    cy.visit('/');

    cy.contains('Trending');
  });

  it('renders a movie page from the data in the document', () => {
    cy.loginAsAdmin();

    cy.intercept('/api/v1/movie/438148', () => new Promise(() => undefined));

    cy.visit('/movie/438148');

    cy.get('[data-testid=media-title]').should(
      'contain',
      'Minions: The Rise of Gru (2022)'
    );
  });

  it('renders a series page from the data in the document', () => {
    cy.loginAsAdmin();

    cy.intercept('/api/v1/tv/66732', () => new Promise(() => undefined));

    cy.visit('/tv/66732');

    cy.get('[data-testid=media-title]').should('contain', 'Stranger Things');
  });

  it('loads the movie before showing its page on navigation', () => {
    cy.loginAsAdmin();
    cy.visit('/movie/438148/cast');

    cy.intercept('/api/v1/movie/438148').as('getMovie');
    cy.get('a[href="/movie/438148"]').first().click();

    cy.wait('@getMovie');
    cy.location('pathname').should('eq', '/movie/438148');
    cy.get('[data-testid=media-title]').should(
      'contain',
      'Minions: The Rise of Gru (2022)'
    );
  });
});
