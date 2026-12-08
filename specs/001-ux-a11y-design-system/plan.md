# Implementation Plan: Revisão e padronização de UX, design e acessibilidade

**Branch**: `001-ux-a11y-design-system` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-ux-a11y-design-system/spec.md`

## Summary

Levar o portfólio a WCAG 2.2 AA e padronizar sua UI sem mudar a identidade visual. A abordagem técnica:

1. **Fundação**: tokens semânticos no Tailwind (superfície, conteúdo, ação, foco) sobre a paleta roxa existente, com dois tons novos para texto/ícone que passam contraste; escala tipográfica em rem (remove o `* { font-size: 0.8rem }`); estilo global de `:focus-visible`; utilitários `motion-safe`/`motion-reduce`.
2. **Estrutura**: mover o root layout para `src/app/[lang]/layout.tsx` para declarar `<html lang>` por idioma e gerar metadados localizados; skip link, `<main>`, `<footer>`, âncoras estáveis.
3. **Componentes**: uma única primitiva de ação (`Action`) que renderiza **link ou botão, nunca os dois**, com variantes `primary | icon | hexagon | slider | nav`; menu mobile com disclosure + trap de foco + Esc; carrossel com semântica de carrossel e controles em todas as larguras; disclosure acessível para descrição e tags dos projetos (remove `react-tooltip`); `FadeIn` e typewriter que respeitam movimento reduzido e nunca escondem conteúdo sem JS.
4. **Textos de interface no Prismic (sem i18n local)**: idiomas e traduções vêm só do Prismic. Novo custom type singleton `ui_labels` (um documento por idioma) com todos os rótulos de interface e acessibilidade; metadados vêm dos campos `meta_*` já existentes no `homepage`. Os objetos de tradução embutidos hoje no código são removidos.
5. **Governança**: `docs/design-guidelines.md` (guia + checklist de PR), script `scripts/check-contrast.mjs` que valida os pares de tokens aprovados e princípios a registrar na constituição via `/speckit-constitution`.

Detalhes e decisões: [research.md](./research.md). Textos de interface: [contracts/prismic-ui-labels.md](./contracts/prismic-ui-labels.md). Tokens e componentes: [data-model.md](./data-model.md). Contratos de UI: [contracts/](./contracts/). Validação: [quickstart.md](./quickstart.md).

## Technical Context

**Language/Version**: TypeScript 5.1, React 18.2

**Primary Dependencies**: Next.js 14.2 (App Router), Tailwind CSS 3.3, Prismic (`@prismicio/client` 7, `@prismicio/next` 1, `@prismicio/react` 2, Slice Machine), Embla Carousel 8.6 (+ wheel gestures), react-icons 4, `clsx` + `tailwind-merge` (`src/utils/cn.ts`). `react-tooltip` será removido; GSAP está instalado mas não é usado nos componentes auditados.

**Storage**: Prismic (conteúdo, idiomas e todos os textos de interface, incluindo o novo custom type `ui_labels`); nenhum arquivo de tradução local

**Testing**: Não há suíte de testes. Validação por: `next lint` (inclui `jsx-a11y` via `next/core-web-vitals`), axe-core CLI e Lighthouse via `npx` (sem nova dependência), script de contraste dos tokens e roteiro manual de teclado/leitor de tela ([quickstart.md](./quickstart.md)).

**Target Platform**: Web, navegadores evergreen desktop e mobile; NVDA + Firefox/Chrome e VoiceOver + Safari (macOS/iOS)

**Project Type**: Web app single-page (Next.js App Router), conteúdo CMS headless

**Performance Goals**: Manter as pontuações Lighthouse atuais de desempenho/boas práticas (commit `0a8d6c4` "boost lighthouse stats"); acessibilidade ≥ 95; sem aumento relevante de JS no cliente (remoção de `react-tooltip` compensa o código novo)

**Constraints**: Identidade mantida (paleta roxa escura, Poppins, hexágono); somente tema escuro; pt-br e en-us; slices e custom types do Prismic preservados (mudança de âncora `midia` → `media` exige ajuste de conteúdo no Prismic); **sem i18n local**: nenhuma string de interface no código, tudo vem de documentos localizados do Prismic

**Scale/Scope**: 1 página, 5 slices (Hero, About, Professional, Projects, OnTv), ~20 componentes em `src/components`, 2 idiomas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` ainda é o template sem princípios ratificados → **nenhum gate aplicável; PASS por ausência de regras**. Esta feature produz os princípios de UX/design/a11y (FR-033); a proposta está em [research.md § R12](./research.md#r12-princípios-para-a-constituição) para ser ratificada com `/speckit-constitution` antes de `/speckit-implement`.

**Re-check pós-design**: PASS. O design não introduz novos projetos, camadas nem dependências de runtime (remove uma). Ao ratificar a constituição, re-executar este check contra os princípios novos.

## Project Structure

### Documentation (this feature)

```text
specs/001-ux-a11y-design-system/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── components.md        # contrato de UI de cada componente (semântica, teclado, rótulos, estados)
│   └── prismic-ui-labels.md # custom type `ui_labels` e origem de cada texto no Prismic
├── checklists/requirements.md
└── tasks.md                 # /speckit-tasks
```

### Source Code (repository root)

```text
docs/
└── design-guidelines.md              # NOVO: guia de design/UX/a11y + checklist de PR

scripts/
├── check-contrast.mjs                # NOVO: valida pares de tokens (WCAG) a partir do tailwind.config
└── check-prismic-labels.mjs          # NOVO (prebuild): falha se algum idioma não tem `ui_labels` completo

customtypes/
└── ui_labels/index.json              # NOVO custom type singleton (Slice Machine) com os rótulos de interface

tailwind.config.js                    # tokens semânticos, escala tipográfica, ring de foco
src/app/
├── globals.css                       # remove @import Google Fonts e font-size global; focus-visible; reduced-motion
├── layout.tsx                        # REMOVIDO (vira [lang]/layout.tsx)
├── loading.tsx                       # MOVIDO para [lang]/loading.tsx, paleta + texto localizado
└── [lang]/
    ├── layout.tsx                    # NOVO root layout: <html lang>, generateMetadata (meta_* do homepage), busca ui_labels, skip link, <main>, <footer>
    ├── loading.tsx
    └── page.tsx                      # remove ";" residual
src/utils/
├── getUiLabels.ts                    # NOVO: busca `ui_labels` (por idioma e `lang: "*"`), com cache
├── formatLabel.ts                    # NOVO: substitui placeholders {n}/{total} em textos do Prismic
└── toHtmlLang.ts                     # NOVO: `pt-br` → `pt-BR` (formato BCP 47, não tradução)
src/hooks/
├── useLocale.ts                      # mantido
├── usePrefersReducedMotion.ts        # NOVO
└── useFocusTrap.ts                   # NOVO (menu mobile)
src/components/
├── Action/                           # NOVO: primitiva link|botão + variantes (substitui Button/HexagonButton/LinkButton/SliderButton internamente)
├── UiLabelsProvider/                 # NOVO: contexto + useUiLabels() para componentes cliente
├── SkipLink.tsx                      # NOVO
├── VisuallyHidden.tsx                # NOVO (sr-only)
├── Button/ HexagonButton/ LinkButton/ SliderButton/   # passam a ser wrappers finos de Action (API compatível)
├── Header/ (MobileHeader, DesktopHeader, HeaderLink)  # disclosure, aria-expanded, focus trap, landmark rotulado
├── LanguageSwitcher/                 # aria-current, lang/hrefLang, alvos 44px
├── FadeIn/                           # div, visível por padrão, respeita reduced motion
├── Typewritter/ MultiTypewritter/    # texto completo sr-only, pausa, estático em reduced motion
├── ProjectsCarroussel/               # semântica de carrossel, controles em todas as larguras, live region, disclosure de tags/descrição
├── ExperiencesCarroussel/            # datas via Intl com o idioma do Prismic, rótulo de posição atual do `ui_labels`, remove ";" e classe inválida, lista semântica
├── Section/ SectionTitle/            # aria-labelledby, scroll-margin, escala tipográfica
├── Badge.tsx InfoCard.tsx Footer.tsx Icon.tsx   # tamanhos mínimos, <footer>, ícones aria-hidden por padrão
└── prismic/ (Image, RichText)        # alt vindo do campo; heading2/4 mapeados na escala
src/slices/*/index.tsx                # ids estáveis, rótulos via `ui_labels`
```

**Structure Decision**: Projeto único Next.js existente (`src/`). Nada de novos pacotes; novos módulos ficam em `src/utils`, `src/hooks`, `src/components/UiLabelsProvider`, `src/components/Action` e o guia em `docs/`. Os componentes antigos mantêm seus nomes/exports para não quebrar slices, mas delegam a `Action`.

## Complexity Tracking

Nenhuma violação a justificar.
