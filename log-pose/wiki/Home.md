# Log Pose — Wiki

Bem-vindo(a) à documentação do **Log Pose**, API REST para catalogar episódios de anime (em andamento / finalizados) com autenticação JWT.

> **Sobre o nome:** Log Pose é a bússola usada para navegar pela Grand Line em One Piece — aqui ela te orienta pela sua watchlist.

## Sumário

- [[Plano Tecnico]] — arquitetura, stack, estrutura, modelo de dados, endpoints, roadmap
- [[Plano de Testes]] — escopo, estratégia híbrida, riscos, cronograma, métricas
- [[Casos de Teste]] — 26 CTs (P0–P3) cobrindo Auth, Episodes e Docs
- [[Test Charters VADER]] — 5 sessões exploratórias guiadas
- [[Relatorio de Defeito Template]] — modelo padronizado para issues de bug
- [[Como Compartilhar]] — como subir no GitHub e empacotar em ZIP

## Quick start

```bash
git clone https://github.com/<seu-usuario>/log-pose.git
cd log-pose
cp .env.example .env
npm install
npm run dev
```

A API sobe em `http://localhost:3000`. Documentação Swagger interativa em `http://localhost:3000/docs`.

## Stack
- Node.js 20 + Express 4
- Storage em memória (Map, sem banco externo)
- bcryptjs · jsonwebtoken · zod
- Swagger UI (`/docs`)
- Cypress (testes de API) + JMeter (performance)

## Como contribuir
1. Crie uma branch a partir de `main`.
2. Abra um PR usando o template do projeto.
3. Garanta que o CI esteja verde.
4. Atualize os artefatos relevantes ([[Casos de Teste]], [[Plano Tecnico]]) quando mudar contrato.

## Reportar defeitos
Use o [template de bug](https://github.com/<seu-usuario>/log-pose/issues/new?template=bug_report.md) ou o modelo em [[Relatorio de Defeito Template]].
