# Como compartilhar o projeto Log Pose

Dois caminhos: **GitHub** (recomendado, permite review e histórico) e **ZIP** (rápido, anexa em e-mail/Slack/Drive).

## 1. GitHub

### Pré-requisitos
- Conta no GitHub.
- `git` instalado (`git --version`).

### Passo a passo
1. Crie o repositório vazio em https://github.com/new
   - **Repository name**: `log-pose`
   - **Visibility**: Public ou Private (sua escolha)
   - **NÃO** marque "Add a README", "Add .gitignore" ou "Choose a license" — você já tem tudo.
   - Clique em **Create repository**.

2. No terminal, dentro da pasta do projeto:
   ```bash
   cd 
   "C:\Users\Estudo\Downloads\log-pose-completo"
   git init
   git add .
   git commit -m "feat: scaffold inicial do Log Pose (Node.js + Express + JWT)"
   git branch -M main
   git remote add origin https://github.com/<seu-usuario>/log-pose.git
   git push -u origin main
   ```
   Substitua `<seu-usuario>` pelo seu username do GitHub.

3. Confira em `https://github.com/<seu-usuario>/log-pose` — todo o código, docs, casos de teste, charters e plano JMeter já vão estar lá.

### Wiki (opcional, mas recomendado)
A documentação de QA já está em `docs/`, mas se quiser hospedar na **Wiki do GitHub**:
1. No repo, aba **Wiki** → **Create the first page**.
2. Crie uma página por documento e cole o conteúdo (o Wiki aceita Markdown):
   - `Plano-de-Testes` ← `docs/PLANO_DE_TESTES.md`
   - `Casos-de-Teste` ← `docs/CASOS_DE_TESTE.md`
   - `Test-Charters-VADER` ← `docs/TEST_CHARTERS_VADER.md`
   - `Relatorio-de-Defeito-Template` ← `docs/RELATORIO_DEFEITO_TEMPLATE.md`
   - `Plano-Tecnico` ← `docs/PLANO_TECNICO.md`

### Issues (para reportar defeitos)
Use o template em `docs/RELATORIO_DEFEITO_TEMPLATE.md` ao abrir issues. Para deixar isso automático:
1. Crie a pasta `.github/ISSUE_TEMPLATE/` no repo.
2. Adicione `bug_report.md` com o conteúdo do template.
3. Toda nova issue do tipo "Bug" já vem com o formulário pronto.

### Comandos úteis depois do primeiro push
```bash
git checkout -b feature/swagger-extra
# ... edita arquivos ...
git add .
git commit -m "docs: completa exemplos do Swagger"
git push -u origin feature/swagger-extra
# Abrir Pull Request pelo GitHub
```

## 2. ZIP

O arquivo já foi gerado em `outputs/log-pose-projeto.zip` (~34 KB, 49 arquivos). Inclui código, docs, Cypress e plano JMeter; **não** inclui `node_modules`, `data/` ou `.env`.

Quem receber roda:
```bash
unzip log-pose-projeto.zip
cd log-pose
cp .env.example .env
npm install
npm run dev
```

## 3. Bônus: deploy gratuito (se quiser uma URL pública)

Para uma URL `https://log-pose.onrender.com` (ou similar) que qualquer um abre:

| Plataforma | Vantagens                              | Plano free                   |
|------------|----------------------------------------|------------------------------|
| Render     | Mais simples, conecta no GitHub        | 750h/mês, dorme se sem uso   |
| Railway    | UI bonita, deploy automático no push   | $5 de crédito/mês            |
| Fly.io     | VPS-like, regions, ótimo para APIs     | Pequenas instâncias gratuitas|

Passos no Render (exemplo):
1. Sign up em render.com com a conta do GitHub.
2. **New** → **Web Service** → escolhe `log-pose`.
3. Configurações:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**:
     - `JWT_SECRET` = (string aleatória de 32+ caracteres)
     - `PORT` = (Render injeta automaticamente)
4. **Create Web Service** → URL pública em ~2 min.

> ⚠️ **Lembrete**: como o storage é em memória, cada restart limpa todos os dados. Pra produção real, troque por Postgres/MongoDB/etc.
