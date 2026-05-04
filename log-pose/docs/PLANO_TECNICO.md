# Plano Técnico — Log Pose

## 1. Visão geral
**Log Pose** é uma API REST para catalogar episódios de anime — uma bússola pessoal para navegar pela watchlist. O usuário autenticado pode cadastrar, listar, atualizar e remover episódios, separando-os por **status**: `EM_ANDAMENTO` ou `FINALIZADO`. Inclui registro de usuário com senha criptografada e autenticação via JWT.

## 2. Objetivos
- Praticar API REST com autenticação JWT.
- Aplicar abordagem híbrida de testes: automação (API + performance) e exploratório (VADER).
- Entregar artefatos de QA: plano de teste, casos de teste, charters, relatório de defeito.
- Publicar tudo no GitHub com documentação Swagger e wiki.

## 3. Stack
| Camada            | Tecnologia                                  |
|-------------------|---------------------------------------------|
| Runtime           | Node.js 20 LTS                              |
| Framework         | Express 4                                   |
| Persistência      | Map em memória (zero dependências, dados perdidos no restart)  |
| Hash de senha     | bcryptjs                                    |
| Auth              | jsonwebtoken (JWT)                          |
| Validação         | zod                                         |
| Documentação API  | swagger-ui-express + openapi.yaml           |
| Logger            | pino                                        |
| Testes API        | Cypress (cy.request)                        |
| Performance       | Apache JMeter                               |
| CI                | GitHub Actions                              |

Justificativas: SQLite zera dependência externa (basta `npm install` para rodar). Express é o padrão do mercado. Cypress foi pedido pela equipe e cobre API + futura camada de UI. JMeter cobre carga e estresse.

## 4. Arquitetura
```
Cliente HTTP ──► Express (rotas) ──► Controllers ──► Services ──► Repositories ──► SQLite
                       │
                       ├──► Middleware: auth (JWT), validação (zod), errorHandler
                       └──► /docs (Swagger UI)
```
Princípios:
- Camadas bem separadas (controller fino, service com regra, repository com SQL).
- Erros padronizados em JSON `{ error: { code, message } }`.
- Variáveis de ambiente em `.env` (nunca commitadas).

## 5. Estrutura de pastas
```
log-pose/
├── src/
│   ├── app.js                 # cria o app Express
│   ├── server.js              # sobe o servidor
│   ├── config/
│   │   ├── env.js             # carrega/valida variáveis de ambiente
│   │   └── db.js              # conexão SQLite
│   ├── middlewares/
│   │   ├── auth.js            # valida JWT
│   │   ├── validate.js        # zod
│   │   └── errorHandler.js
│   ├── modules/
│   │   ├── users/
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js
│   │   │   ├── user.repository.js
│   │   │   └── user.schema.js
│   │   └── episodes/
│   │       ├── episode.controller.js
│   │       ├── episode.service.js
│   │       ├── episode.repository.js
│   │       └── episode.schema.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── auth.routes.js
│   │   └── episodes.routes.js
│   └── docs/
│       └── openapi.yaml
├── cypress/
│   ├── e2e/
│   │   ├── auth.cy.js
│   │   └── episodes.cy.js
│   └── support/
├── performance/
│   └── log-pose.jmx
├── docs/                      # documentação para wiki
│   ├── PLANO_TECNICO.md
│   ├── PLANO_DE_TESTES.md
│   ├── CASOS_DE_TESTE.md
│   ├── TEST_CHARTERS_VADER.md
│   └── RELATORIO_DEFEITO_TEMPLATE.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 6. Modelo de dados
**users**
| Campo       | Tipo    | Restrição                |
|-------------|---------|--------------------------|
| id          | INTEGER | PK, AUTOINCREMENT        |
| name        | TEXT    | NOT NULL                 |
| email       | TEXT    | NOT NULL UNIQUE          |
| password    | TEXT    | NOT NULL (hash bcrypt)   |
| created_at  | TEXT    | DEFAULT CURRENT_TIMESTAMP|

**episodes**
| Campo       | Tipo    | Restrição                                 |
|-------------|---------|-------------------------------------------|
| id          | INTEGER | PK, AUTOINCREMENT                         |
| user_id     | INTEGER | FK users(id), NOT NULL                    |
| anime       | TEXT    | NOT NULL                                  |
| title       | TEXT    | NOT NULL                                  |
| season      | INTEGER | DEFAULT 1                                 |
| number      | INTEGER | NOT NULL                                  |
| status      | TEXT    | CHECK(status IN ('EM_ANDAMENTO','FINALIZADO')) |
| watched_at  | TEXT    | NULL                                      |
| notes       | TEXT    | NULL                                      |
| created_at  | TEXT    | DEFAULT CURRENT_TIMESTAMP                 |

Índices: `episodes(user_id, status)` e `episodes(user_id, anime)`.

## 7. Endpoints
| Método | Rota                          | Auth | Descrição                                          |
|--------|-------------------------------|------|----------------------------------------------------|
| POST   | /api/auth/register            | não  | Cria usuário com senha criptografada (bcrypt)      |
| POST   | /api/auth/login               | não  | Devolve JWT (HS256, expira em 1h)                  |
| GET    | /api/episodes                 | sim  | Lista episódios do usuário (filtro `?status=`)     |
| GET    | /api/episodes/:id             | sim  | Detalha episódio                                   |
| POST   | /api/episodes                 | sim  | Cria episódio                                      |
| PATCH  | /api/episodes/:id             | sim  | Atualiza campos (inclusive `status`)               |
| DELETE | /api/episodes/:id             | sim  | Remove episódio                                    |
| GET    | /docs                         | não  | Swagger UI                                         |
| GET    | /health                       | não  | Healthcheck                                        |

Códigos de resposta: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable Entity, 500 Internal Server Error.

## 8. Segurança
- Senha sempre armazenada como hash bcrypt (`saltRounds=10`).
- JWT assinado com `JWT_SECRET` (≥ 32 caracteres em produção).
- Middleware `auth` valida `Authorization: Bearer <token>`.
- `helmet`, `cors` configurado por allowlist.
- Rate limit em `/api/auth/login` (5 tentativas/min/IP).
- Validação rigorosa de input com zod (whitelist de campos).
- Sem PII em logs.

## 9. Estratégia de testes (resumo)
Abordagem **híbrida**:
- **Automação**: Cypress para API (smoke + regressão), JMeter para performance.
- **Exploratório**: charters VADER cobrindo registro, login, CRUD e segurança.
- **Pirâmide**: 70 % testes de API, 20 % exploratório, 10 % performance.
Detalhes em `PLANO_DE_TESTES.md`.

## 10. Roadmap (sprints curtas)
| Sprint | Entrega                                                                 |
|--------|-------------------------------------------------------------------------|
| 1      | Setup repo, scaffold Express, /health, CI básico                        |
| 2      | Registro + login + JWT + middleware auth                                |
| 3      | CRUD de episódios + filtros por status                                  |
| 4      | Swagger + validação zod + tratamento de erros                           |
| 5      | Testes Cypress (smoke + regressão)                                      |
| 6      | Testes JMeter + sessão exploratória VADER + relatório de defeitos       |
| 7      | Hardening (rate limit, helmet) + wiki final + release v1.0              |

## 11. Critérios de aceite (DoD)
- Cobertura mínima de 80 % nas rotas críticas (auth, episodes).
- Todos os endpoints documentados no Swagger.
- Suite Cypress passando 100 % no CI.
- JMeter mostrando p95 < 300 ms em 50 VUs por 1 min na rota `/api/episodes`.
- Wiki contendo: plano de teste, casos de teste, charters, template de defeito.
