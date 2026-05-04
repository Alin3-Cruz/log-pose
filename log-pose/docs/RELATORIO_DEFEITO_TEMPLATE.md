# Template — Relatório de Defeito

> Use este template ao abrir uma issue no GitHub. Substitua o conteúdo entre `[ ]` e remova as linhas que não se aplicarem.

## Identificação
- **ID**: `BUG-YYYYMMDD-NN` (ex.: BUG-20260430-01)
- **Título**: [resumo objetivo do problema, ≤ 80 caracteres]
- **Reportado por**: [nome] · `@usuario`
- **Data**: [YYYY-MM-DD]
- **Charter / caso**: [VC-03 ou CT-EP-07, se aplicável]

## Severidade e prioridade
- **Severidade**: [ ] Crítica · [ ] Alta · [ ] Média · [ ] Baixa
- **Prioridade**: [ ] P0 · [ ] P1 · [ ] P2 · [ ] P3
- **Tipo**: [ ] Funcional · [ ] Performance · [ ] Segurança · [ ] UX/Doc · [ ] Dados

## Ambiente
| Item        | Valor                              |
|-------------|------------------------------------|
| Build/SHA   | [hash do commit]                   |
| Ambiente    | [Local / QA / Stage]               |
| Browser/CLI | [curl 8.7 / Postman 11 / Cypress]  |
| OS          | [macOS 14 / Ubuntu 22]             |
| Node        | [20.11]                            |

## Descrição
[O que está acontecendo? Em 2-3 frases.]

## Passos para reproduzir
1. [Passo 1]
2. [Passo 2]
3. [Passo 3]

```bash
# request usado
curl -i -X POST http://localhost:3000/api/episodes \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"anime":"X","title":"Y","number":1,"status":"INVALIDO"}'
```

## Resultado esperado
[O que deveria acontecer, conforme regra/contrato/swagger.]

## Resultado atual
[O que está acontecendo, com response/log relevante.]

```http
HTTP/1.1 500 Internal Server Error
{"error":{"code":"INTERNAL_ERROR","message":"..."}}
```

## Evidências
- [ ] Print/screenshot
- [ ] Vídeo
- [ ] Log do servidor (com PII removida)
- [ ] Coleção Postman / arquivo `.cy.js`

## Análise inicial
[Hipótese, suspeitas (rota, módulo, commit), testes laterais já feitos.]

## Impacto
[Quem é afetado, com que frequência, qual o blast radius.]

## Workaround
[Existe? Qual?]

## Referências
- Caso(s) de teste: [CT-EP-08]
- Charter: [VC-03]
- Linha do código (se conhecida): [`src/modules/episodes/episode.controller.js:32`]

---

## Exemplo preenchido

### BUG-20260430-01 — Status inválido retorna 500 em vez de 422
- **Severidade**: Alta · **Prioridade**: P1 · **Tipo**: Funcional
- **Charter**: VC-03 · **Caso**: CT-EP-08
- **Build**: `a1b2c3d` · **Ambiente**: Local · **Node**: 20.11

**Descrição**: ao criar um episódio com `status` fora do enum, a API responde **500** em vez de **422**, expondo stacktrace nos logs.

**Passos**:
1. Logar e obter `TOKEN`.
2. `POST /api/episodes` com `{"anime":"X","title":"Y","number":1,"status":"ASSISTINDO"}`.
3. Observar resposta.

**Esperado**: HTTP 422 com `error.code = VALIDATION_ERROR`.
**Atual**: HTTP 500 com `INTERNAL_ERROR`.

**Análise**: provavelmente o middleware `validate(createEpisodeSchema)` não está sendo aplicado antes do controller, ou o schema não inclui o enum.

**Impacto**: erros de validação caem como 500, induzindo alarmes falsos no monitoramento e dificultando integração de clientes.

**Workaround**: nenhum — cliente precisa validar antes de chamar.
