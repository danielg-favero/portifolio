# Implementation Plan: Animação de fundo das seções

**Branch**: `002-hero-background-animation` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-hero-background-animation/spec.md`

**Revisão 2026-12-08**: hexágonos e extensão do fundo para Sobre Mim, Experiência Profissional (fundo completo) e Projetos, Na Mídia (só formas). A Hero já está implementada (Phases 1–5 de [tasks.md](./tasks.md)); a revisão generaliza o componente.

## Summary

Adicionar à Hero um fundo animado e decorativo, em três camadas de profundidade: brilhos roxos difusos, formas geométricas girando (triângulos e círculos preenchidos, contornados e tracejados) e partículas roxas em movimento. O fundo reage ao cursor com paralaxe e repulsão.

**Revisão**: o mesmo fundo, com composição própria e intensidade reduzida, vai para Sobre Mim e Experiência Profissional; Projetos e Na Mídia recebem só as formas. Hexágonos entram como terceiro tipo de forma em todos os presets.

Abordagem técnica:

1. **Marcação estática renderizada no servidor** (`HeroBackground`): brilhos como `div` com gradiente radial, formas em um `<svg>` e um `<canvas>` vazio. Tudo `aria-hidden`, `pointer-events: none`, atrás do conteúdo, com cores vindas dos tokens. Sem JavaScript, o fundo aparece parado.
2. **Animator carregado depois** (`next/dynamic`, `ssr: false`): `useGSAP` + `gsap.matchMedia` (movimento reduzido e ponteiro fino). Tweens contínuos para brilhos e formas, `gsap.ticker` desenhando as partículas no canvas, `gsap.quickTo` para a paralaxe por camada e física simples de repulsão.
3. **Zona calma**: máscara radial sobre todas as camadas. O título (`content.display`) tem só 3,09:1 sobre o fundo base, e qualquer brilho atrás dele derruba o contraste para menos de 3:1. A máscara limita o alfa efetivo atrás do conteúdo a ≤ 0,04, e o `check:contrast` passa a verificar esses pares compostos.
4. **Eficiência**: pausa por `IntersectionObserver`, densidade de partículas proporcional à área, DPR ≤ 2 e `ResizeObserver`.
5. **Presets por seção** (R11–R15): `HeroBackground` vira `SectionBackground` em `src/components`, ligado pela prop `background` da `Section`. Cada preset define camadas, elementos, intensidade e proteção de contraste. Nas seções com conteúdo em largura total não há zona calma: as camadas são atenuadas (tinta máx. ≈ 0,31 com as três camadas; 0,2 só com formas) e o tom `content.accent` fica proibido; o `check:contrast` cobre esses pares. Uma máscara vertical dissolve o fundo nas bordas de toda seção.
6. **Governança**: sem controle de pausa, por decisão do dono. A ausência entra como exceção WCAG 2.2.2 em `docs/design-guidelines.md`, junto com uma regra para fundos decorativos.

Detalhes e decisões: [research.md](./research.md). Configuração e estados: [data-model.md](./data-model.md). Contrato de UI: [contracts/section-background.md](./contracts/section-background.md). Validação: [quickstart.md](./quickstart.md).

## Technical Context

**Language/Version**: TypeScript 5.1, React 18.2

**Primary Dependencies**: Next.js 14.2 (App Router), Tailwind CSS 3.3, GSAP 3.15 e `@gsap/react` 2.1 (já instalados e hoje sem uso), Prismic (sem mudanças). **Nenhuma dependência nova.**

**Storage**: N/A (configuração estática no código; nenhum conteúdo novo no Prismic, porque o fundo não tem texto)

**Testing**: Sem suíte de testes no projeto. Validação: `yarn lint`, `yarn check:contrast` (estendido), axe-core e Lighthouse via `npx`, roteiro manual do [quickstart.md](./quickstart.md)

**Target Platform**: Navegadores evergreen, desktop (mouse/trackpad) e mobile (toque)

**Project Type**: Web app single-page (Next.js App Router), conteúdo via Prismic

**Performance Goals**: Taxa de quadros nativa da tela em notebook médio e celular intermediário (SC-001); +≤ 100 ms até o conteúdo da Hero aparecer e −≤ 5 pontos no Lighthouse de desempenho (SC-002); custo próximo de zero fora da tela (SC-005)

**Constraints**:
- WCAG 2.2 AA com contraste mantido em todo quadro (`content.display` ≥ 3, `content.secondary` ≥ 4,5).
- Movimento reduzido = zero movimento.
- Fundo fora da árvore de acessibilidade e sem receber eventos.
- O GSAP não entra no bundle crítico.
- Identidade visual mantida (paleta roxa, tema escuro).

**Scale/Scope**: 5 seções (Hero, Sobre Mim, Experiência, Projetos, Na Mídia). Por seção: até 3 brilhos, 6–9 formas e 24–80 partículas (só Hero, Sobre Mim e Experiência). Só as seções visíveis animam.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` continua sendo o template sem princípios ratificados, então **nenhum gate formal se aplica: PASS por ausência de regras**.

Gate de fato: `docs/design-guidelines.md` (resultado da feature 001).

| Regra do guia | Situação |
|---|---|
| Animação respeita `prefers-reduced-motion` | ✅ R3: estático com movimento reduzido |
| Nenhuma informação depende de animação | ✅ fundo puramente decorativo, `aria-hidden` |
| Contraste dos pares de tokens aprovados | ✅ R6: zona calma + pares compostos no `check:contrast` |
| Conteúdo visível sem JS | ✅ R2: SSR do fundo estático; o conteúdo não depende do animator |
| Cores só por tokens semânticos | ✅ R8; tons tipados por preset (R13) |
| Contraste em seções com conteúdo em largura total | ✅ R13: atenuação por camada + pares compostos no `check:contrast` |
| Animação contínua > 5 s precisa de pausa | ⚠️ **exceção registrada** (R9), decisão do dono em 2026-12-08, mesmo critério do typewriter |

**Re-check pós-design**: PASS. Uma exceção justificada (abaixo). Nenhuma dependência, camada ou projeto novo.

## Project Structure

### Documentation (this feature)

```text
specs/002-hero-background-animation/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── section-background.md   # contrato de UI do fundo (semântica, DOM, comportamento)
├── checklists/requirements.md
└── tasks.md                 # /speckit-tasks
```

### Source Code (repository root)

```text
src/components/
├── Section/
│   ├── index.tsx                      # ALTERADO: prop `background?: SectionBackgroundPreset`; renderiza <SectionBackground/> como filho direto e aplica `relative isolate`
│   └── types.ts                       # ALTERADO: tipo da prop
├── SectionBackground/                 # NOVO (movido de src/slices/Hero/HeroBackground)
│   ├── index.tsx                      # "use client"; marcação estática (SSR) a partir do preset: máscaras, brilhos, SVG das formas, canvas; next/dynamic do animator
│   ├── SectionBackgroundAnimator.tsx  # useGSAP + gsap.matchMedia; recebe o preset; ignora camadas ausentes
│   ├── config.ts                      # tipos (Tone, Glow, Shape, Preset…), DEPTH_LAYERS, PARTICLES, CALM_ZONE, EDGE_FADE, TONE_CLASS, máscaras
│   ├── presets.ts                     # PRESETS: hero, about, experience, projects, media
│   ├── shapes.ts                      # geometria: trianglePoints, hexagonPoints
│   └── particles.ts                   # funções puras (inalterado)
└── index.ts                           # ALTERADO: exporta SectionBackground

src/slices/
├── Hero/index.tsx                     # ALTERADO: `background="hero"`; sem import local, sem overflow-hidden/isolate manuais
├── About/index.tsx                    # ALTERADO: `background="about"`
├── Professional/index.tsx             # ALTERADO: `background="experience"`
├── Projects/index.tsx                 # ALTERADO: `background="projects"`
└── OnTv/index.tsx                     # ALTERADO: `background="media"`
(src/slices/Hero/HeroBackground/ é removida)

scripts/
└── check-contrast.mjs                 # ALTERADO: pares compostos da zona calma (Hero) e dos presets ambiente (≈0,306) e formas (0,2)

docs/
└── design-guidelines.md               # ALTERADO: exceção WCAG 2.2.2 cobrindo todas as seções; regra de fundos decorativos com presets e tons proibidos; SectionBackground na seção de componentes
```

**Structure Decision**: o fundo começou dentro da slice `Hero`. Com cinco seções usando-o, sobe para `src/components/SectionBackground`, como o plano original previa. A ligação pela prop `background` da `Section` evita repetir empilhamento e posicionamento em cada slice e garante que o fundo fique fora do `div.max-w-7xl`. A física das partículas continua isolada em `particles.ts`.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Animação contínua > 5 s sem controle de pausa (WCAG 2.2.2, guia de design) | Decisão estética do dono (2026-12-08) | O botão de pausa com rótulos em `ui_labels` foi oferecido e recusado. Mitigação: decorativo e `aria-hidden`, estático com movimento reduzido, pausado fora da tela, zona calma garante a leitura. |
| Atenuação global nas seções de conteúdo, em vez de "o mesmo fundo" literal | Conteúdo em largura total; a intensidade da Hero reprova `content.accent` e chega no limite de `content.secondary` (R13) | Zona calma no formato da coluna de conteúdo: sobra só a calha lateral, quase nula no celular. |
| Renderização híbrida (DOM + SVG + canvas) | Partículas com repulsão em canvas; brilhos e formas no SSR, nítidos e visíveis sem JS | Tudo em canvas perde o SSR e a nitidez dos tracejados; tudo em DOM custa caro com ~80 partículas animadas por quadro. |
