# Plano de Testes — Log Pose

| Item        | Valor                                       |
|-------------|---------------------------------------------|
| Projeto     | Log Pose                                    |
| Versão alvo | 1.0.0                                       |
| Autora      | Aline Cruz                                  |
| Atualização | 2026-04-30                                  |

## 1. Escopo
Em escopo: endpoints REST de autenticação (`/api/auth/*`), CRUD de episódios (`/api/episodes/*`), validação, autorização JWT, persistência SQLite e documentação Swagger.

Fora de escopo: front-end, infraestrutura de produção, integração com plataformas de streaming.

## 2. Objetivos
Garantir que a API atenda aos requisitos funcionais e não funcionais documentados no plano técnico, com qualidade adequada para release v1.0.

## 3. Estratégia híbrida
| Camada              | Abordagem        | Ferramentas       |
|---------------------|------------------|-------------------|
| Smoke + regressão   | Automatizado     | Cypress (cy.request) |
| Performance         | Automatizado     | JMeter            |
| Exploratório        | Manual (VADER)   | Postman, browser  |
| Segurança básica    | Manual + auto    | Postman, JWT.io   |

Distribuição alvo: 70 % automatizado, 20 % exploratório, 10 % performance.

## 4. Critérios de entrada
- Build do código no `main` rodando localmente.
- `npm install` executa sem erros.
- Banco SQLite criado automaticamente.
- Swagger acessível em `/docs`.

## 5. Critérios de saída
- 100 % dos casos de teste P0/P1 executados.
- 0 defeitos críticos abertos, ≤ 2 defeitos médios documentados com workaround.
- Performance: p95 < 300 ms em `/api/episodes` com 50 VUs por 1 min.
- Cobertura mínima de 80 % nos módulos críticos (auth + episodes).

## 6. Ambientes
| Ambiente | URL                          | Banco                   |
|----------|------------------------------|-------------------------|
| Local    | http://localhost:3000        | SQLite (`./data`)       |
| QA       | http://qa.log-pose.local     | SQLite (volume separado)|
| Stage    | a definir                    | a definir               |

## 7. Riscos
| Risco                                            | Probabilidade | Impacto | Mitigação                                    |
|--------------------------------------------------|---------------|---------|----------------------------------------------|
| Vazamento de senha em log                        | Média         | Alto    | Redact em pino + revisão de logs             |
| JWT_SECRET fraco em prod                         | Alta          | Alto    | CI valida tamanho mínimo                     |
| Quebra de contrato (Swagger desatualizado)       | Média         | Médio   | Pipeline valida `openapi.yaml` e responses   |
| Performance ruim no list de episódios            | Média         | Médio   | Índices SQLite + paginação obrigatória       |
| Brute force no login                             | Alta          | Alto    | Rate limit de 5 req/min/IP                   |

## 8. Cronograma
| Fase                    | Período           | Entregáveis                        |
|-------------------------|-------------------|------------------------------------|
| Setup e smoke           | Sprint 1          | Suite Cypress smoke                |
| Regressão funcional     | Sprint 2-3        | Suite Cypress regressão            |
| Exploratório            | Sprint 4          | Charters VADER + relatórios        |
| Performance             | Sprint 5          | Plano JMeter + relatório p95       |
| Hardening + release     | Sprint 6          | Defeitos resolvidos + sign-off     |

## 9. Papéis
| Papel               | Responsável        |
|---------------------|--------------------|
| QA Lead             | Aline Cruz         |
| Dev Backend         | Time core          |
| DevOps / CI         | Time plataforma    |

## 10. Métricas
- Defeitos por severidade (crítico/alto/médio/baixo).
- Densidade de defeitos por módulo (`auth`, `episodes`).
- p50/p95/p99 latência por endpoint.
- Taxa de falha do pipeline Cypress (alvo < 2 %).

## 11. Referências
- `docs/CASOS_DE_TESTE.md`
- `docs/TEST_CHARTERS_VADER.md`
- `docs/RELATORIO_DEFEITO_TEMPLATE.md`
- `src/docs/openapi.yaml`
