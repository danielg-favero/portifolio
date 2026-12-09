# Implementation Plan: Grade de projetos e página de detalhes do projeto

**Branch**: `003-projects-grid-detail` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-projects-grid-detail/spec.md`

## Summary

Trocar o carrossel da seção Projetos por uma grade (2 colunas desktop, 1 mobile) de cards horizontais com imagem, título, breve descrição e links, limitada a 6 com "Mostrar mais/menos". Cada card leva a uma página nova `/{lang}/projects/{uid}` com o fundo da seção Projetos, link de volta, galeria de imagens/vídeos e os detalhes completos, sem rolagem no desktop.

Abordagem técnica:

1. **Conteúdo** (R1–R3, R10): novo custom type repetível `project` com `uid`, `title`/`brief` (Key Text), `description`, `image`, `tags`, 4 links, `gallery` e SEO. O slice `projects` passa a ter só uma Content Relationship por item; a home busca os campos do card com `fetchLinks`. Migração manual dos projetos existentes antes do deploy do código.
2. **Grade** (R7, R8): `ProjectsGrid` (client, estado expandido + foco) e `ProjectCard` (server-friendly) com "stretched link" no título, botões externos acima do link e a mesma elevação da OnTv.
3. **Página de detalhes** (R5, R6, R11): rota App Router com `generateStaticParams` em todos os idiomas, fallback de idioma, `notFound()`, `generateMetadata` e seletor de idioma apontando para o mesmo projeto. O `Footer` sai do layout raiz para a home. Layout em grid de altura `100dvh` quando a tela é desktop e tem ≥ 700px de altura (`desk`); abaixo disso, empilhado com rolagem.
4. **Galeria** (R4): `ProjectGallery` (client) com mídia ativa + faixa de miniaturas (roving tabindex). Vídeo de arquivo com `<video controls>`; YouTube/Vimeo por iframe montado a partir de ID validado por allowlist, nunca HTML do oEmbed.
5. **Rótulos** (R9): 9 rótulos novos em `ui_labels`, 7 removidos; `check:labels` atualizado.
6. **Limpeza**: remover `ProjectsCarroussel` (e `SliderButton`, que só ele usa); `embla-carousel*` continua (usado por `ExperiencesCarroussel`). Atualizar `docs/design-guidelines.md`.

Decisões: [research.md](./research.md). Dados: [data-model.md](./data-model.md). Contratos: [contracts/](./contracts/). Validação: [quickstart.md](./quickstart.md).

## Technical Context

**Language/Version**: TypeScript 5.1, React 18.2

**Primary Dependencies**: Next.js 14.2 (App Router), Tailwind CSS 3.3, `@prismicio/client` 7, `@prismicio/next` 1.3, `@prismicio/react` 2.7, Slice Machine. **Nenhuma dependência nova.**

**Storage**: Prismic (CMS): novo tipo `project`, slice `projects` e `ui_labels` alterados

**Testing**: Sem suíte de testes no projeto. Validação: `yarn check:labels`, `yarn lint`, `yarn build`, axe-core e Lighthouse via `npx`, roteiro manual do [quickstart.md](./quickstart.md)

**Target Platform**: Navegadores evergreen, desktop e mobile

**Project Type**: Web app Next.js (App Router), conteúdo via Prismic, multi-idioma (`/[lang]`)

**Performance Goals**: LCP < 2 s em 4G no detalhe (SC-007); páginas estáticas (SSG) revalidadas pelo webhook existente; iframes/vídeos só montados quando ativos

**Constraints**:
- Sem rolagem da página de detalhes em desktop ≥ 1024×700 (FR-017); sem rolagem horizontal em 320px e zoom 200% (SC-002).
- WCAG 2.2 AA; fluxo completo por teclado (SC-006); movimento reduzido sem escala/transição.
- Nenhum texto de interface no código (`ui_labels`).
- Nenhum HTML do CMS injetado (`dangerouslySetInnerHTML`).

**Scale/Scope**: ~5–15 projetos × 2 idiomas; galerias de até ~10 mídias; 1 rota nova

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` ainda é o template sem princípios ratificados: **PASS por ausência de regras**.

Gate de fato: `docs/design-guidelines.md`.

| Regra do guia | Situação |
|---|---|
| Nenhum texto de interface no código | ✅ R9: rótulos novos em `ui_labels`, `check:labels` cobre |
| Movimento reduzido respeitado | ✅ elevação `motion-safe:`; galeria e "Mostrar menos" sem animação |
| 320px / zoom 200% sem corte | ✅ card empilha < 420px; detalhe empilha fora de `desk` |
| Alvos ≥ 44px | ✅ miniaturas ≥ 64px; botões reutilizam `Action` |
| Ordem do DOM = ordem visual | ✅ contrato de UI define a ordem |
| Hierarquia de títulos (h1 único, h2 seções, h3 cards) | ✅ título como Key Text; nível definido no código (R3). **O guia editorial muda**: título de projeto deixa de ser Heading 3 no Rich Text |
| Links externos anunciados | ✅ `LinkButton` + `opens_in_new_tab` |
| Alt obrigatório em thumbnails | ✅ também na galeria |
| Contraste / fundos decorativos | ✅ reutiliza preset `projects` já validado |
| Segurança (charter Lagune) | ✅ embed sem HTML do CMS, allowlist de hosts (R4) |

**Re-check pós-design**: PASS. Nenhuma exceção nova; `docs/design-guidelines.md` precisa ser atualizado (seções ProjectsCarroussel, Conteúdo editorial, Textos e idiomas).

## Project Structure

### Documentation (this feature)

```text
specs/003-projects-grid-detail/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── prismic-project.md
│   ├── ui-labels-delta.md
│   └── ui-projects.md
├── checklists/requirements.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
customtypes/
├── project/index.json                 # NOVO
└── ui_labels/index.json               # +9 / −7 rótulos
prismicio-types.d.ts                   # regenerado
scripts/check-prismic-labels.mjs       # placeholders
docs/design-guidelines.md              # atualizado
tailwind.config.js                     # screen `desk`
src/
├── prismicio.ts                       # route resolver `project`
├── app/[lang]/
│   ├── layout.tsx                     # − Footer
│   ├── page.tsx                       # + Footer, fetchLinks
│   └── projects/[uid]/
│       ├── page.tsx                   # NOVO: detalhe, generateStaticParams, generateMetadata
│       └── not-found.tsx              # NOVO: o site não tem not-found próprio; usa rótulos de ui_labels
├── slices/Projects/
│   ├── model.json                     # items → Content Relationship
│   ├── mocks.json                     # regenerado
│   └── index.tsx                      # usa ProjectsGrid
├── components/
│   ├── ProjectsGrid/                  # NOVO (client): grade + mostrar mais/menos
│   ├── ProjectCard/                   # NOVO: card horizontal (stretched link)
│   ├── ProjectGallery/                # NOVO (client): destaque + miniaturas
│   ├── ProjectLinks/                  # NOVO: lista de LinkButton (card + detalhe)
│   ├── LanguageSwitcher/index.tsx     # href = `/${url}`
│   ├── ProjectsCarroussel/            # REMOVIDO
│   ├── SliderButton/                  # REMOVIDO (só usado pelo carrossel)
│   └── index.ts                       # exports
└── utils/
    ├── projects.ts                    # NOVO: toProjectCardData, splitTags, excerpt, PROJECT_CARD_FIELDS
    ├── gallery.ts                     # NOVO: toGalleryMedia, parseVideoEmbed (allowlist)
    └── getProject.ts                  # NOVO: getByUID + fallback de idioma (cache)
```

**Structure Decision**: Mantém o projeto Next.js único. Lógica de dados pura em `src/utils` (sem React, fácil de testar no futuro); componentes de apresentação em `src/components`, um por pasta, como o restante do código.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Novo custom type + migração de conteúdo | Slug único e galeria por projeto (FR-010, FR-022, FR-023) | Campos no item do slice não garantem unicidade nem suportam galeria (clarificação A) |
| Screen Tailwind `desk` (largura **e** altura) | "Sem rolagem" só é viável com altura mínima (FR-017) | Só `lg` quebraria em notebooks baixos/janelas reduzidas |
| Footer movido do layout raiz | Página de detalhes não pode rolar | Route group com layout extra adiciona arquivos sem ganho |
