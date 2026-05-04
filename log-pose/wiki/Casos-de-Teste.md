# Casos de Teste — Log Pose

Convenção de IDs: `CT-<MÓDULO>-<NN>`. Prioridades: **P0** (bloqueante), **P1** (alto), **P2** (médio), **P3** (baixo).

## Auth — Registro

### CT-AUTH
ID - 01
Titulo  — Registro com dados válidos
Prioridade - (P0)
- **Pré-condições**: e-mail não cadastrado.
- **Passos**: `POST /api/auth/register` com `{name, email, password=Senha@123}`.
- **Esperado**: HTTP 201, corpo com `id`, `name`, `email`, sem campo `password`.

### CT-AUTH
ID - 02 
Titulo — Senha é armazenada como hash
Prioridade - (P0) 
- **Passos**: registrar usuário e inspecionar registro .
- **Esperado**: campo `password` no banco começa com `$2a$` ou `$2b$` (bcrypt) e é diferente da senha enviada.

### CT-AUTH
ID - 03  
Titulo — E-mail duplicado
Prioridade - (P1)
- **Pré-condições**: usuário já cadastrado com mesmo e-mail.
- **Passos**: `POST /api/auth/register` com mesmo e-mail.
- **Esperado**: HTTP 409, `error.code = EMAIL_TAKEN`.

### CT-AUTH
ID - 04 
Titulo — Senha fraca
Prioridade - (P1) 
- **Passos**: enviar `password=12345`.
- **Esperado**: HTTP 422, `error.details.password` com motivo.

### CT-AUTH
ID - 05  
Titulo — Campos ausentes
Prioridade - (P2)
- **Passos**: enviar payload sem `email`.
- **Esperado**: HTTP 422 listando o campo faltante.

### CT-AUTH
ID - 06  
Titulo — Normalização de e-mail
Prioridade - (P2)
- **Passos**: enviar `email=ALINE@TEST.COM `.
- **Esperado**: e-mail salvo como `aline@test.com` (lowercase, trim).

## Auth — Login

### CT-AUTH
ID - 07  
Titulo — Login com credenciais válidas
Prioridade - (P0)
- **Esperado**: HTTP 200 com `token` JWT válido (header `alg=HS256`) e `user`.

### CT-AUTH
ID - 08 
Titulo — Login com senha errada 
Prioridade - (P0) 
- **Esperado**: HTTP 401, `INVALID_CREDENTIALS`.

### CT-AUTH
ID - 09  
Titulo — Login com e-mail inexistente
Prioridade - (P1)
- **Esperado**: HTTP 401 (mensagem genérica para não vazar existência de usuário).

### CT-AUTH
ID - 10  
Titulo — Rate limit
Prioridade - (P1)
- **Passos**: enviar 6 logins em < 60 s do mesmo IP.
- **Esperado**: 6º request retorna HTTP 429.

### CT-AUTH
ID - 11  
Titulo — Token expira
Prioridade - (P2)
- **Passos**: gerar token, esperar `JWT_EXPIRES`, chamar rota privada.
- **Esperado**: HTTP 401 `INVALID_TOKEN`.

## Episodes — CRUD

### CT-EP
ID - 01  
Titulo — Criar episódio
Prioridade - (P0)
- **Pré-condições**: token válido.
- **Passos**: `POST /api/episodes` com payload mínimo (`anime`, `title`, `number`).
- **Esperado**: HTTP 201, `status` default `EM_ANDAMENTO`, `season` default 1.

### CT-EP
ID - 02  
Titulo — Listar episódios do usuário
Prioridade - (P0)
- **Pré-condições**: 3 episódios criados.
- **Passos**: `GET /api/episodes`.
- **Esperado**: 3 itens, paginação default `page=1, pageSize=20, total=3`.

### CT-EP
ID - 03 
Titulo — Filtrar por status andamento
Prioridade - (P0)
- **Passos**: `GET /api/episodes?status=EM_ANDAMENTO`.
- **Esperado**: somente episódios com esse status.

### CT-EP
ID - 04 
Titulo — Filtrar por status finalizado
Prioridade - (P0)
- **Passos**: `GET /api/episodes?status=FINALIZADO`.
- **Esperado**: somente finalizados.

### CT-EP
ID - 05 
Titulo — Atualizar status para FINALIZADO
Prioridade - (P1)
- **Passos**: `PATCH /api/episodes/:id` com `{status: 'FINALIZADO'}`.
- **Esperado**: HTTP 200, episódio com novo status.

### CT-EP
ID - 06 
Titulo — Deletar episódio
Prioridade - (P0)
- **Passos**: `DELETE /api/episodes/:id`.
- **Esperado**: HTTP 204, GET subsequente retorna 404.

### CT-EP
ID - 07 
Titulo — Não acessar episódio de outro usuário
Prioridade - (P0)
- **Pré-condições**: usuário A cria episódio.
- **Passos**: usuário B faz `GET /api/episodes/:id` com seu token.
- **Esperado**: HTTP 404 (não vaza existência).

### CT-EP
ID - 08 
Titulo — Status inválido
Prioridade - (P1)
- **Passos**: `POST /api/episodes` com `status=ASSISTINDO`.
- **Esperado**: HTTP 422 com motivo no campo `status`.

### CT-EP
ID - 09 
Titulo — Paginação
Prioridade - (P2)
- **Pré-condições**: 25 episódios.
- **Passos**: `GET /api/episodes?page=2&pageSize=10`.
- **Esperado**: 10 itens, `total=25`, `page=2`.

### CT-EP
ID - 10 
Titulo — Buscar por anime (LIKE)
Prioridade - (P2)
- **Passos**: `GET /api/episodes?anime=Frieren`.
- **Esperado**: lista contendo apenas episódios de "One Piece".

### CT-EP
ID - 11 
Titulo — Sem token
Prioridade - (P1)
- **Passos**: `GET /api/episodes` sem header.
- **Esperado**: HTTP 401 `UNAUTHORIZED`.

### CT-EP
ID - 12 
Titulo — Token inválido
Prioridade - (P1)
- **Passos**: enviar `Authorization: Bearer abc.def.ghi`.
- **Esperado**: HTTP 401 `INVALID_TOKEN`.

### CT-EP
ID - 13 
Titulo — `notes` muito grandes
Prioridade - (P3)
- **Passos**: `POST /api/episodes` com `notes` de 1500 caracteres.
- **Esperado**: HTTP 422.

## Documentação

### CT-DOC
ID - 01 
Titulo — Swagger acessível
Prioridade - (P2)
- **Passos**: abrir `GET /docs`.
- **Esperado**: HTTP 200, página HTML do Swagger UI carregando `openapi.yaml`.

### CT-DOC
ID - 02 
Titulo — Healthcheck
Prioridade - (P2)
- **Passos**: `GET /health`.
- **Esperado**: HTTP 200, `{"status":"ok"}`.

## Resumo de cobertura

| Módulo     | Total | P0 | P1 | P2 | P3 |
|------------|-------|----|----|----|----|
| Auth       | 11    | 3  | 4  | 3  | 1  |
| Episodes   | 13    | 5  | 4  | 3  | 1  |
| Docs       | 2     | 0  | 0  | 2  | 0  |
| **Total**  | **26**| **8**|**8**|**8**|**2**|
