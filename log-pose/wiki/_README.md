# Como popular a Wiki do GitHub com estes arquivos

A Wiki do GitHub é, por baixo, um repositório `git` separado do código:
`https://github.com/<usuario>/<repo>.wiki.git`

## Modo 1: copy/paste pelo navegador (mais simples)
1. No seu repo, aba **Wiki** → **Create the first page**.
2. Para cada arquivo desta pasta:
   - Clique em **New page**.
   - Como **título** use o nome do arquivo SEM extensão (ex.: `Plano Tecnico`).
   - Cole o conteúdo do `.md` correspondente.
   - **Save Page**.
3. A página `Home.md` é a landing page automática da Wiki.

## Modo 2: clone + push (rápido para muitos arquivos)
```bash
git clone https://github.com/<seu-usuario>/log-pose.wiki.git
cd log-pose.wiki
cp ../log-pose/wiki/*.md .
git add .
git commit -m "docs: importa documentação inicial"
git push
```
Pronto — todas as páginas aparecem na aba Wiki.

> **Atenção:** o GitHub Wiki precisa ter ao menos uma página criada via UI **antes** do clone funcionar. Crie qualquer página dummy primeiro, então clone e dê push.

## Convenções
- `Home.md` é especial: vira a landing page.
- Nomes de arquivo viram títulos das páginas. Use `-` no lugar de espaços (`Plano-Tecnico.md` → "Plano Tecnico").
- Links entre páginas usam `[[Nome da Pagina]]` (com espaços) ou `[texto](Nome-Da-Pagina)` (com hyphens).
