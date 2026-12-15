describe('Navigation', () => {
  beforeEach(() => {
    cy.viewport(1280, 900);
    cy.loginAsAdmin();
  });

  it('keeps discover filters in the URL', () => {
    cy.visit('/discover/movies');

    cy.get('#sortBy').select('popularity.asc');
    cy.location('search').should('eq', '?sortBy=popularity.asc');

    cy.reload();
    cy.get('#sortBy').should('have.value', 'popularity.asc');
  });

  it('reads numeric search params as text', () => {
    cy.intercept('/api/v1/search?*').as('search');

    cy.visit('/search?query=1917');

    cy.wait('@search').its('request.url').should('contain', 'query=1917');
    cy.get('#search_field').should('have.value', '1917');
    cy.location('search').should('eq', '?query=1917');
  });

  it('searches from any page and returns to it when the search is cleared', () => {
    cy.visit('/discover/tv?sortBy=name.asc');

    cy.get('#search_field').type('minions');
    cy.location('pathname').should('eq', '/search');
    cy.location('search').should('eq', '?query=minions');

    cy.get('#search_field').clear();
    cy.get('#search_field').blur();
    cy.location('pathname').should('eq', '/discover/tv');
    cy.location('search').should('eq', '?sortBy=name.asc');
  });

  it('opens the manager from the URL and removes the param', () => {
    cy.visit('/movie/438148?manage=1');

    cy.get('button[aria-label="Close panel"]').should('exist');
    cy.location('pathname').should('eq', '/movie/438148');
    cy.location('search').should('eq', '');
  });

  it('switches settings tabs', () => {
    cy.visit('/settings');

    cy.get('[data-testid=settings-nav-desktop]').contains('Users').click();
    cy.location('pathname').should('eq', '/settings/users');
  });

  it('resolves the user from the path', () => {
    cy.visit('/users/1/settings/main');

    cy.get('[data-testid=settings-nav-desktop]')
      .contains('Password')
      .should('have.attr', 'href', '/users/1/settings/password');
  });

  it('keeps the page in the URL and resets it when the filter changes', () => {
    cy.visit('/settings/logs?page=2');

    cy.get('#filter').select('info');
    cy.location('pathname').should('eq', '/settings/logs');
    cy.location('search').should('eq', '');
  });

  it('shows the not found page for an unknown path', () => {
    cy.visit('/does-not-exist');

    cy.contains('404');
  });
});
