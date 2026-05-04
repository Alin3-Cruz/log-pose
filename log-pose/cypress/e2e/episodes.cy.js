describe('Episodes — CRUD e isolamento', () => {
  let token;
  let user;

  beforeEach(() => {
    cy.register().then((r) => {
      user = r.user;
      cy.login(user.email, user.password).then((res) => {
        token = res.body.token;
      });
    });
  });

  const episodePayload = (over = {}) => ({
    anime: 'Frieren',
    title: 'A Jornada do Fim',
    season: 1,
    number: 1,
    status: 'EM_ANDAMENTO',
    ...over,
  });

  it('CT-EP-01: cria episódio', () => {
    cy.authedRequest(token, {
      method: 'POST',
      url: '/api/episodes',
      body: episodePayload(),
    }).then((res) => {
      expect(res.status).to.eq(201);
      expect(res.body).to.include({ anime: 'Frieren', status: 'EM_ANDAMENTO' });
      expect(res.body.id).to.be.a('number');
    });
  });

  it('CT-EP-03/04: filtra por status', () => {
    cy.authedRequest(token, { method: 'POST', url: '/api/episodes', body: episodePayload() });
    cy.authedRequest(token, { method: 'POST', url: '/api/episodes', body: episodePayload({ number: 2, status: 'FINALIZADO' }) });

    cy.authedRequest(token, { method: 'GET', url: '/api/episodes?status=FINALIZADO' }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.data.every((e) => e.status === 'FINALIZADO')).to.eq(true);
    });

    cy.authedRequest(token, { method: 'GET', url: '/api/episodes?status=EM_ANDAMENTO' }).then((res) => {
      expect(res.body.data.every((e) => e.status === 'EM_ANDAMENTO')).to.eq(true);
    });
  });

  it('CT-EP-05: atualiza status para FINALIZADO', () => {
    cy.authedRequest(token, { method: 'POST', url: '/api/episodes', body: episodePayload() }).then((res) => {
      const id = res.body.id;
      cy.authedRequest(token, { method: 'PATCH', url: `/api/episodes/${id}`, body: { status: 'FINALIZADO' } }).then((u) => {
        expect(u.status).to.eq(200);
        expect(u.body.status).to.eq('FINALIZADO');
      });
    });
  });

  it('CT-EP-06: deleta episódio', () => {
    cy.authedRequest(token, { method: 'POST', url: '/api/episodes', body: episodePayload() }).then((res) => {
      const id = res.body.id;
      cy.authedRequest(token, { method: 'DELETE', url: `/api/episodes/${id}` }).then((d) => {
        expect(d.status).to.eq(204);
        cy.authedRequest(token, { method: 'GET', url: `/api/episodes/${id}` }).then((g) => {
          expect(g.status).to.eq(404);
        });
      });
    });
  });

  it('CT-EP-07: usuário B não enxerga episódio do A', () => {
    cy.authedRequest(token, { method: 'POST', url: '/api/episodes', body: episodePayload() }).then((res) => {
      const id = res.body.id;
      cy.register().then((r2) => {
        cy.login(r2.user.email, r2.user.password).then((l) => {
          const tokenB = l.body.token;
          cy.authedRequest(tokenB, { method: 'GET', url: `/api/episodes/${id}` }).then((g) => {
            expect(g.status).to.eq(404);
          });
        });
      });
    });
  });

  it('CT-EP-08: status inválido retorna 422', () => {
    cy.authedRequest(token, {
      method: 'POST',
      url: '/api/episodes',
      body: episodePayload({ status: 'ASSISTINDO' }),
    }).then((res) => {
      expect(res.status).to.eq(422);
      expect(res.body.error.code).to.eq('VALIDATION_ERROR');
    });
  });

  it('CT-EP-11: sem token retorna 401', () => {
    cy.request({ method: 'GET', url: '/api/episodes', failOnStatusCode: false }).then((res) => {
      expect(res.status).to.eq(401);
      expect(res.body.error.code).to.eq('UNAUTHORIZED');
    });
  });

  it('CT-EP-12: token inválido retorna 401', () => {
    cy.authedRequest('abc.def.ghi', { method: 'GET', url: '/api/episodes' }).then((res) => {
      expect(res.status).to.eq(401);
      expect(res.body.error.code).to.eq('INVALID_TOKEN');
    });
  });
});
