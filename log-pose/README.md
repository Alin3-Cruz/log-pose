# Log Pose

API REST para catalogar episódios de anime — sua bússola para navegar entre o que está **em andamento** e o que já foi **finalizado**. O usuário autenticado pode incluir, atualizar e remover episódios. Inclui registro com senha criptografada (bcrypt) e autenticação JWT.

## Stack
- Node.js 20 + Express 4
- Storage em memória (Map)
- bcryptjs + jsonwebtoken + zod
- Swagger UI (`/docs`)
- Cypress (testes de API) + JMeter (performance)

## Como rodar
```bash
git clone https://github.com/<sua-org>/log-pose.git
cd log-pose
cp .env.example .env
npm install
npm run dev
```
A API sobe em `http://localhost:3000`. A documentação Swagger fica em `http://localhost:3000/docs`.

## Variáveis de ambiente
| Variável     | Descrição                                  | Default                |
|--------------|--------------------------------------------|------------------------|
| PORT         | Porta HTTP                                 | 3000                   |
| JWT_SECRET   | Chave para assinar JWT (≥ 32 chars em prod)| `dev-secret-change-me` |
| JWT_EXPIRES  | Expiração do token                         | 1h                     |
| DB_FILE      | Caminho do arquivo SQLite                  | `./data/anime.sqlite`  |
| BCRYPT_ROUNDS| Rounds do bcrypt                           | 10                     |

## Endpoints principais
| Método | Rota                      | Auth |
|--------|---------------------------|------|
| POST   | /api/auth/register        | não  |
| POST   | /api/auth/login           | não  |
| GET    | /api/episodes?status=...  | sim  |
| POST   | /api/episodes             | sim  |
| GET    | /api/episodes/:id         | sim  |
| PATCH  | /api/episodes/:id         | sim  |
| DELETE | /api/episodes/:id         | sim  |

## Exemplos rápidos
```bash
# registrar
curl -X POST localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Aline","email":"aline@test.com","password":"Senha@123"}'

# login
TOKEN=$(curl -s -X POST localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"aline@test.com","password":"Senha@123"}' | jq -r .token)

# criar episódio
curl -X POST localhost:3000/api/episodes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"anime":"Frieren","title":"A Jornada do Fim","season":1,"number":1,"status":"EM_ANDAMENTO"}'
```

## Testes
### Unidade / API (Cypress)
```bash
npm run dev          # em outro terminal
npx cypress run      # headless
npx cypress open     # interativo
```

### Performance (JMeter)
```bash
jmeter -n -t performance/log-pose.jmx -l results.jtl -e -o report/
```

## Documentação
- [`docs/PLANO_TECNICO.md`](docs/PLANO_TECNICO.md)
- [`docs/PLANO_DE_TESTES.md`](docs/PLANO_DE_TESTES.md)
- [`docs/CASOS_DE_TESTE.md`](docs/CASOS_DE_TESTE.md)
- [`docs/TEST_CHARTERS_VADER.md`](docs/TEST_CHARTERS_VADER.md)
- [`docs/RELATORIO_DEFEITO_TEMPLATE.md`](docs/RELATORIO_DEFEITO_TEMPLATE.md)

## Estrutura
```
src/        código da API
cypress/    testes automatizados de API
performance/plano JMeter
docs/       documentação para a wiki
```

## Licença
MIT
