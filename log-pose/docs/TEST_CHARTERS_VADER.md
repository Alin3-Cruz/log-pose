# Test Charters — Abordagem VADER

A abordagem **VADER** estrutura sessões exploratórias em cinco eixos:
- **V**ariations — variações de input, contexto e usuário.
- **A**ttacks — tentativas de quebrar o sistema (entradas maliciosas, abuso).
- **D**ata — qualidade, integridade e limites dos dados.
- **E**xecution — fluxos, ordem de operações, concorrência.
- **R**isks — riscos do negócio e implicações de segurança/UX.

Cada charter é uma sessão time-boxed (60–90 min) com um foco específico.

---

## VC-01 — Registro de usuário
- **Missão**: explorar o endpoint `POST /api/auth/register` para descobrir cenários onde validação ou criptografia falham.
- **Áreas**: validação de campos, normalização de e-mail, robustez do hash.
- **Tempo**: 60 min.
- **VADER**:
  - **V**: e-mails com `+alias`, unicode, espaços; senhas no limite (8, 72); nomes com emojis; cabeçalho `Content-Type` ausente.
  - **A**: SQL injection no `email`; payloads com `__proto__`; senha de 1000 caracteres; payload com chaves extras (`role: 'admin'`).
  - **D**: case-sensitivity de e-mail; mesmo e-mail em concorrência; verificar persistência do `created_at`.
  - **E**: registrar → registrar de novo (esperar 409); registrar e logar imediatamente.
  - **R**: senha em log? hash sempre presente? campo `password` retornado por engano?
- **Oráculos**: respostas conformes à OpenAPI, banco sem texto em claro, logs sem PII.
- **Notas / bugs**: registrar no template de defeito.

---

## VC-02 — Login e JWT
- **Missão**: validar segurança do login, expiração e formato do JWT.
- **Áreas**: rate limit, mensagens, claims do token.
- **Tempo**: 75 min.
- **VADER**:
  - **V**: login com e-mail em maiúsculas, com espaços, com formato inválido.
  - **A**: brute force (≥ 6 tentativas em 1 min); JWT com `alg=none`; token modificado; token de outro ambiente.
  - **D**: usuário deletado após login (token ainda válido); claims extras; verificar `iat`, `exp`, `sub`.
  - **E**: logar → consumir API → esperar expirar → tentar de novo (401); logar em paralelo de IPs diferentes.
  - **R**: vazamento de existência de usuário (mensagem diferente para e-mail x senha)?
- **Oráculos**: 401 genérico, 429 quando rate limit, JWT decodificado tem `sub` e `email`.

---

## VC-03 — CRUD de episódios
- **Missão**: explorar criação, listagem, atualização e exclusão de episódios.
- **Áreas**: validação, paginação, ordenação, isolamento por usuário.
- **Tempo**: 90 min.
- **VADER**:
  - **V**: `season=0`, `season=100`, `number=-1`, `status` em minúsculas, payload sem campos opcionais; `notes` com markdown, `notes` com 1500 chars.
  - **A**: criar episódio para outro `user_id` (mass assignment); injeções no `anime` (`%' OR 1=1 --`); criar com `id` no body.
  - **D**: criar 1000 episódios; paginar com `page=99999`; `pageSize` extremo (0, 1000, -1).
  - **E**: criar → atualizar → deletar → atualizar (esperar 404); deletar em paralelo (mesmo id).
  - **R**: usuário A enxerga episódio de B? `404` x `403` consistentes? watched_at aceita string não-ISO?
- **Oráculos**: isolamento total por `user_id`, paginação correta, validação 422 para inputs ruins.

---

## VC-04 — Documentação e contrato
- **Missão**: garantir que Swagger reflete a API real.
- **Áreas**: exemplos, schemas, responses, segurança.
- **Tempo**: 45 min.
- **VADER**:
  - **V**: cada operação tem exemplos coerentes; schemas batem com response real.
  - **A**: enviar payloads do exemplo da doc — devem funcionar.
  - **D**: verificar enums `status` e tipos numéricos.
  - **E**: navegar Swagger UI; usar "Try it out" e validar 401 em endpoints protegidos.
  - **R**: documentação com endpoint inexistente? endpoint não documentado?
- **Oráculos**: 100 % das rotas implementadas estão no `openapi.yaml` e vice-versa.

---

## VC-05 — Concorrência e dados sujos
- **Missão**: provocar condições de corrida e dados inconsistentes.
- **Áreas**: SQLite WAL, idempotência, transações implícitas.
- **Tempo**: 60 min.
- **VADER**:
  - **V**: criar mesmo episódio (anime+season+number) duas vezes — política definida?
  - **A**: 50 requests paralelos de DELETE no mesmo id; criar/deletar no mesmo id ao mesmo tempo.
  - **D**: registros órfãos se `user` for removido? `ON DELETE CASCADE` cobre?
  - **E**: simular falha (kill) entre INSERT e SELECT — `lastInsertRowid` ainda confiável?
  - **R**: corrupção do arquivo SQLite em escrita concorrente (WAL mitiga, mas registrar).
- **Oráculos**: nenhum 500 silencioso; mensagens claras; banco íntegro após carga.

---

## Como reportar achados
Para cada bug encontrado durante a sessão, abrir uma issue usando o template em `docs/RELATORIO_DEFEITO_TEMPLATE.md` e linkar o charter de origem (`VC-XX`).
