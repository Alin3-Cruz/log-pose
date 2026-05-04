describe('Auth — Registro e Login', () => {
  it('CT-AUTH-01: registra usuário com dados válidos', () => {
    cy.register().then(({ res, user }) => {
      expect(res.status).to.eq(201);
      expect(res.body).to.include({ name: user.name, email: user.email });
      expect(res.body).not.to.have.property('password');
    });
  });

  it('CT-AUTH-03: e-mail duplicado retorna 409', () => {
    cy.register().then(({ user }) => {
      cy.request({
        method: 'POST',
        url: '/api/auth/register',
        body: user,
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(409);
        expect(res.body.error.code).to.eq('EMAIL_TAKEN');
      });
    });
  });

  it('CT-AUTH-04: senha fraca retorna 422', () => {
    cy.register({ password: '12345' }).then(({ res }) => {
      expect(res.status).to.eq(422);
      expect(res.body.error.code).to.eq('VALIDATION_ERROR');
      expect(res.body.error.details).to.have.property('password');
    });
  });

  it('CT-AUTH-07: login com credenciais válidas devolve JWT', () => {
    cy.register().then(({ user }) => {
      cy.login(user.email, user.password).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.token).to.match(/^[\w-]+\.[\w-]+\.[\w-]+$/);
        expect(res.body.user.email).to.eq(user.email);
      });
    });
  });

  it('CT-AUTH-08: login com senha errada retorna 401', () => {
    cy.register().then(({ user }) => {
      cy.login(user.email, 'errada-Senha9').then((res) => {
        expect(res.status).to.eq(401);
        expect(res.body.error.code).to.eq('INVALID_CREDENTIALS');
      });
    });
  });

  it('CT-AUTH-09: login com e-mail inexistente retorna 401', () => {
    cy.login(`naoexiste+${Date.now()}@x.com`, 'Senha@123').then((res) => {
      expect(res.status).to.eq(401);
    });
  });
});
