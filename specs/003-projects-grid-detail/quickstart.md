# Quickstart: validar grade de projetos e página de detalhes

Contratos: [prismic-project](./contracts/prismic-project.md) · [ui-labels-delta](./contracts/ui-labels-delta.md) · [ui-projects](./contracts/ui-projects.md). Modelo: [data-model.md](./data-model.md).

## 0. Ordem de deploy (obrigatória)

1. `yarn slicemachine` → enviar `project` (novo), `projects` (slice alterado) e `ui_labels` (alterado).
2. No Prismic, em **cada idioma**:
   - criar um documento `project` por projeto existente (copiar conteúdo do slice; `uid` ex.: `microred`, `pnld`; preencher `brief`; ligar traduções);
   - adicionar ≥ 1 projeto com galeria mista (imagens + 1 vídeo de arquivo + 1 YouTube) para teste;
   - preencher os novos `ui_labels`;
   - no `homepage`, trocar os itens do slice Projetos pelas relações, na ordem desejada;
   - publicar tudo.
3. Publicar o código.

> Publicar o código antes do conteúdo deixa a seção Projetos vazia (itens sem relação são descartados).

## 1. Checagens automáticas

```bash
yarn check:labels   # todos os idiomas com os 9 rótulos novos e placeholders {n}/{total}
yarn lint
yarn build          # gera /{lang}/projects/{uid} estáticos para todos os idiomas
yarn start
```

Opcional: `npx @axe-core/cli http://localhost:3000/pt-br http://localhost:3000/pt-br/projects/microred`.

## 2. Roteiro manual

| # | Passo | Esperado | Req. |
|---|---|---|---|
| 1 | Home em 1440×900, rolar até Projetos | grade 2 colunas, sem setas de carrossel; cards com imagem à esquerda, título, brief (≤ 3 linhas) e botões | FR-001–003 |
| 2 | Passar o mouse sobre um card | eleva igual aos cards de Na Mídia | FR-004 |
| 3 | Clicar no botão GitHub de um card | abre só o GitHub em nova aba | FR-005 |
| 4 | Clicar na imagem/brief de um card | vai para `/pt-br/projects/<uid>` | FR-005, FR-010 |
| 5 | Com > 6 projetos: contar cards; acionar "Mostrar mais"; depois "Mostrar menos" | 6 → todos (foco no 7º) → 6 (foco no botão, visível) | FR-006, SC-004 |
| 6 | Com ≤ 6 projetos | sem botão | FR-006 |
| 7 | Detalhe em 1280×720, 1440×900 e 1920×1080 | nada de rolagem da página; descrição longa rola dentro da coluna | FR-017, SC-001 |
| 8 | Detalhe: tags | todas visíveis, quebrando linha, sem "+N" | FR-016, SC-005 |
| 9 | Galeria: clicar miniatura de vídeo (arquivo) | vira destaque, não toca sozinho, toca com controles | FR-014/015 |
| 10 | Galeria: item YouTube | pôster + play; iframe só após acionar; host `youtube-nocookie.com` | FR-015, R4 |
| 11 | Projeto sem galeria / com 1 mídia | só a imagem destaque, sem faixa de miniaturas | Edge cases |
| 12 | "Voltar para projetos" | home no mesmo idioma, rolada até `#projects` | FR-013, SC-003 |
| 13 | Trocar idioma no detalhe | mesma página do projeto no outro idioma | R11 |
| 14 | `/pt-br/projects/nao-existe` | página 404 | FR-019 |
| 15 | Detalhe em 375×812 e 320×640 | galeria em cima, detalhes embaixo, rolagem vertical, nenhuma rolagem horizontal | FR-018, SC-002 |
| 16 | Home em 320px e zoom 200% | cards empilham imagem/texto, nada cortado | SC-002 |
| 17 | Só teclado: Tab até um card, Enter; na galeria ←/→ e Enter; Tab até a descrição e setas; Tab até "Voltar" | todo o fluxo funciona, foco sempre visível | FR-020, SC-006 |
| 18 | `prefers-reduced-motion: reduce` | sem escala nos cards, troca da galeria instantânea, fundo estático | FR-004, Edge cases |
| 19 | Ver código-fonte do detalhe | `<title>`, `meta description`, `og:image`, `link rel=alternate hreflang` do projeto | FR-021 |
| 20 | Lighthouse mobile do detalhe | LCP < 2 s em 4G simulado | SC-007 |
