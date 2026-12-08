# Specification Quality Checklist: Animação de fundo da seção Hero

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-12-08
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- GSAP aparece só em Assumptions, como restrição herdada do pedido do usuário. Requisitos e critérios de sucesso continuam independentes de tecnologia.
- Defaults escolhidos sem marcador de esclarecimento: repulsão (em vez de atração) das partículas perto do cursor, sem interação alternativa em telas de toque, escopo limitado à Hero, composição estática com "reduzir movimento". Todos podem ser revistos em `/speckit-clarify`.
- Validação aprovada na primeira iteração.

### Implementação (2026-12-08)

- **Desvio — zona calma**: `CALM_ZONE.minAlpha` caiu de 0,1 para 0,03. O plano calculou o alfa efetivo só com `action.bg` e a opacidade máx. 0,4; com `content.accent` a 0,04 o `content.display` fica em 2,97:1 (FAIL), e as partículas (alfa até 0,7, tom `content.accent`) chegariam a 0,07 → 2,88:1. Com 0,03 o pior caso é 0,021 → 3,04:1. `yarn check:contrast` usa `minAlpha × 0,7`.
- **Desvio — brilhos**: centralizados por `left/top: calc(x% − size/2)` em vez de `translate(-50%,-50%)` + `xPercent: -50`; a pose SSR fica idêntica à animada (sem salto quando o animator carrega) e a deriva usa `xPercent/yPercent` a partir de 0.
- **Desvio — conteúdo da Hero**: o `div` de conteúdo **não** recebeu `relative`; isso reancoraria o `ul` social (`absolute bottom-32` em ≥1024 px) no `div`. O fundo `-z-10` dentro da seção `isolate` já pinta abaixo do conteúdo.
- **Seção**: `Section` envolve os filhos em `div.max-w-7xl`; o animator localiza a `<section>` por `closest("section")`.
- **Verificado**: `yarn lint`, `tsc`, `yarn check:contrast` (26/26 PASS), `next build` (GSAP em chunks assíncronos, fora do first-load); no navegador (1470 px): 3 brilhos, 8 formas girando no lugar (deslocamento do centro 0 px), raiz `aria-hidden` sem focáveis, paralaxe máx. 65 px de 1455 (4,5%) e retorno a 0 após `pointerleave`, pausa fora da tela e retomada, sem erros de console do app; SSR contém o fundo estático completo.
- **Pendente (manual)**: `yarn build` completo falha no `prebuild` (`check:labels`: nenhum `ui_labels` publicado no Prismic — independente desta feature); axe e Lighthouse vs `main`; movimento reduzido (emulação no DevTools, incl. alternar ao vivo); 375 px / 5 formas; emulação de toque; repulsão vista a olho; leitor de tela; troca de idioma repetida.


### Implementação da revisão (2026-12-08, Phases 7–9)

- **Feito**: `SectionBackground` em `src/components/SectionBackground/` com presets (`presets.ts`), hexágonos (`shapes.ts`), prop `background` na `Section`; Hero, Sobre Mim, Experiência, Projetos e Na Mídia ligados. O compilador recusa `content.accent` em presets de conteúdo (testado com um arquivo temporário).
- **Desvio — seções altas**: Experiência tem ~6 900 px. O canvas de partículas passou a ter a altura da viewport e ser `sticky` (antes: 110% da seção → ~3 200 × 15 000 px com DPR 2). A raiz usa `overflow: clip` (não `hidden`) para o `sticky` funcionar. Paralaxe vertical e ponteiro normalizados pela parte visível da seção.
- **Desvio — esmaecimento das bordas**: 96 px fixos em vez de 12% da altura.
- **Achado — superfícies alternadas**: as seções alternam `surface.base`/`surface.alt`; o `check:contrast` testa os presets de conteúdo sobre as duas (74/74 PASS; pior caso `content.accent` sobre `alt + action.hover @ 0,306` = 5,01:1).
- **Verificado no navegador (1470 × 747)**: 5 fundos, cada um filho direto da `<section>` com `isolate`; Projetos e Na Mídia sem canvas nem brilhos; intensidades por camada aplicadas; formas (inclusive hexágonos) giram no lugar (deslocamento do centro 0 px); canvases do tamanho da viewport e `sticky`; seções fora da tela não desenham nem giram; paralaxe em Experiência 66 × 33 px (≤ 4,5% da viewport); troca de idioma 4× sem duplicar fundos nem erros de console; `next build` com GSAP só em chunk assíncrono.
- **Pendente (manual, T030/T034/T021)**: movimento reduzido (emulação), 375 px (a janela do navegador não redimensiona abaixo de ~1 400 px aqui), emulação de toque, repulsão a olho, leitor de tela, axe e Lighthouse vs `main`, `yarn build` completo (bloqueado pelo `check:labels`/Prismic).
- **Ajuste pós-feedback (T037)**: todas as camadas viraram janelas `sticky` de altura `min(seção, viewport)`; em Experiência a composição inteira (9 elementos) fica na tela durante toda a rolagem. Hero, Sobre Mim e Na Mídia sem mudança; o canvas de Sobre Mim deixou de ser maior que a seção (690 px).
- **Ajuste pós-feedback 2 (T039–T041)**: as janelas `sticky` da T037 deixavam as formas paradas na tela. Agora brilhos e formas rolam com o conteúdo e se repetem em blocos de ~1 viewport (ímpares espelhados); as partículas são deslocadas pela rolagem. Experiência: 9 blocos, ~10 elementos na tela em qualquer ponto; deslocamento 1:1 com a rolagem medido para formas e partículas.
