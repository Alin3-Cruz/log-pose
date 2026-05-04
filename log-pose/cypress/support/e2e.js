// Helpers globais para os testes de API
Cypress.Commands.add('register', (overrides = {}) => {
  const suffix = Date.now() + '-' + Math.floor(Math.random() * 1000);
  const user = {
    name: 'Aline Tester',
    email: `aline+${suffix}@test.com`,
    password: 'Senha@123',
    ...overrides,
  };
  return cy.request({
    method: 'POST',
    url: '/api/auth/register',
    body: user,
    failOnStatusCode: false,
  }).then((res) => ({ res, user }));
});

Cypress.Commands.add('login', (email, password) =>
  cy.request({
    method: 'POST',
    url: '/api/auth/login',
    body: { email, password },
    failOnStatusCode: false,
  })
);

Cypress.Commands.add('authedRequest', (token, options) =>
  cy.request({
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...(options.headers || {}) },
    failOnStatusCode: false,
  })
);
