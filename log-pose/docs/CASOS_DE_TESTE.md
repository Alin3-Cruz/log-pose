# Casos de Teste — Log Pose

Convenção de IDs: `CT-<MÓDULO>-<NN>`. Prioridades: **P0** (bloqueante), **P1** (alto), **P2** (médio), **P3** (baixo).

## Auth — Registro

### CT-AUTH-01 (P0) — Registro com dados válidos
- **Pré-condições**: e-mail não cadastrado.
- **Passos**: `POST /api/auth/register` com `{name, email, password=Senha@123}`.
- **Esperado**: HTTP 201, corpo com `id`, `name`, `email`, sem campo `password`.

### CT-AUTH-02 (P0) — Senha é armazenada como hash
- **Passos**: registrar usuário e inspecionar registro no SQLite.
- **Esperado**: campo `password` no banco começa com `$2a$` ou `$2b$` (bcrypt) e é diferente da senha enviada.

### CT-AUTH-03 (P1) — E-mail duplicado
- **Pré-condições**: usuário já cadastrado com mesmo e-mail.
- **Passos**: `POST /api/auth/register` com mesmo e-mail.
- **Esperado**: HTTP 409, `error.code = EMAIL_TAKEN`.

### CT-AUTH-04 (P1) — Senha fraca
- **Passos**: enviar `password=12345`.
- **Esperado**: HTTP 422, `error.details.password` com motivo.

### CT-AUTH-05 (P2) — Campos ausentes
- **Passos**: enviar payload sem `email`.
- **Esperado**: HTTP 422 listando o campo faltante.

### CT-AUTH-06 (P2) — Normalização de e-mail
- **Passos**: enviar `email=ALINE@TEST.COM `.
- **Esperado**: e-mail salvo como `aline@test.com` (lowercase, trim).

## Auth — Login

### CT-AUTH-07 (P0) — Login com credenciais válidas
- **Esperado**: HTTP 200 com `token` JWT válido (header `alg=HS256`) e `user`.

### CT-AUTH-08 (P0) — Login com senha errada
- **Esperado**: HTTP 401, `INVALID_CREDENTIALS`.

### CT-AUTH-09 (P1) — Login com e-mail inexistente
- **Esperado**: HTTP 401 (mensagem genérica para não vazar existência de usuário).

### CT-AUTH-10 (P1) — Rate limit
- **Passos**: enviar 6 logins em < 60 s do mesmo IP.
- **Esperado**: 6º request retorna HTTP 429.

### CT-AUTH-11 (P2) — Token expira
- **Passos**: gerar token, esperar `JWT_EXPIRES`, chamar rota privada.
- **Esperado**: HTTP 401 `INVALID_TOKEN`.

## Episodes — CRUD

### CT-EP-01 (P0) — Criar episódio
- **Pré-condições**: token válido.
- **Passos**: `POST /api/episodes` com payload mínimo (`anime`, `title`, `number`).
- **Esperado**: HTTP 201, `status` default `EM_ANDAMENTO`, `season` default 1.

### CT-EP-02 (P0) — Listar episódios do usuário
- **Pré-condições**: 3 episódios criados.
- **Passos**: `GET /api/episodes`.
- **Esperado**: 3 itens, paginação default `page=1, pageSize=20, total=3`.

### CT-EP-03 (P0) — Filtrar por status andamento
- **Passos**: `GET /api/episodes?status=EM_ANDAMENTO`.
- **Esperado**: somente episódios com esse status.

### CT-EP-04 (P0) — Filtrar por status finalizado
- **Passos**: `GET /api/episodes?status=FINALIZADO`.
- **Esperado**: somente finalizados.

### CT-EP-05 (P1) — Atualizar status para FINALIZADO
- **Passos**: `PATCH /api/episodes/:id` com `{status: 'FINALIZADO'}`.
- **Esperado**: HTTP 200, episódio com novo status.

### CT-EP-06 (P0) — Deletar episódio
- **Passos**: `DELETE /api/episodes/:id`.
- **Esperado**: HTTP 204, GET subsequente retorna 404.

### CT-EP-07 (P0) — Não acessar episódio de outro usuário
- **Pré-condições**: usuário A cria episódio.
- **Passos**: usuário B faz `GET /api/episodes/:id` com seu token.
- **Esperado**: HTTP 404 (não vaza existência).

### CT-EP-08 (P1) — Status inválido
- **Passos**: `POST /api/episodes` com `status=ASSISTINDO`.
- **Esperado**: HTTP 422 com motivo no campo `status`.

### CT-EP-09 (P2) — Paginação
- **Pré-condições**: 25 episódios.
- **Passos**: `GET /api/episodes?page=2&pageSize=10`.
- **Esperado**: 10 itens, `total=25`, `page=2`.

### CT-EP-10 (P2) — Buscar por anime (LIKE)
- **Passos**: `GET /api/episodes?anime=Frieren`.
- **Esperado**: lista contendo apenas episódios de "Frieren".

### CT-EP-11 (P1) — Sem token
- **Passos**: `GET /api/episodes` sem header.
- **Esperado**: HTTP 401 `UNAUTHORIZED`.

### CT-EP-12 (P1) — Token inválido
- **Passos**: enviar `Authorization: Bearer abc.def.ghi`.
- **Esperado**: HTTP 401 `INVALID_TOKEN`.

### CT-EP-13 (P3) — `notes` muito grandes
- **Passos**: `POST /api/episodes` com `notes` de 1500 caracteres.
- **Esperado**: HTTP 422.

## Documentação

### CT-DOC-01 (P2) — Swagger acessível
- **Passos**: abrir `GET /docs`.
- **Esperado**: HTTP 200, página HTML do Swagger UI carregando `openapi.yaml`.

### CT-DOC-02 (P2) — Healthcheck
- **Passos**: `GET /health`.
- **Esperado**: HTTP 200, `{"status":"ok"}`.

## Resumo de cobertura

| Módulo     | Total | P0 | P1 | P2 | P3 |
|------------|-------|----|----|----|----|
| Auth       | 11    | 3  | 4  | 3  | 1  |
| Episodes   | 13    | 5  | 4  | 3  | 1  |
| Docs       | 2     | 0  | 0  | 2  | 0  |
| **Total**  | **26**| **8**|**8**|**8**|**2**|
