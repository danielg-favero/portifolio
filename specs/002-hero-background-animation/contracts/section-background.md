# UI Contract: `SectionBackground`

Contrato do componente de fundo das seções, no mesmo formato de `specs/001-ux-a11y-design-system/contracts/components.md`. Até a atualização de 2026-12-08 se chamava `HeroBackground` e só existia na Hero.

## Uso

O fundo é ligado pela prop `background` da `Section`, que o renderiza como filho direto do `<section>` (fora do `div.max-w-7xl`) e acrescenta `relative isolate` à seção:

```tsx
<Section id="hero" background="hero" className="...">…conteúdo…</Section>
<Section id="about" background="about">…</Section>
<Section id="experience" background="experience">…</Section>
<Section id="projects" background="projects">…</Section>
<Section id="media" background="media">…</Section>
```

Uso direto, quando necessário: `<SectionBackground preset="about" />`, como primeiro filho de um elemento `relative isolate`.

| Prop | Tipo | Regra |
|---|---|---|
| `Section.background` | `SectionBackgroundPreset \| undefined` | opcional; sem ela, a `Section` não muda |
| `SectionBackground.preset` | `"hero" \| "about" \| "experience" \| "projects" \| "media"` | obrigatório; a configuração vem de `presets.ts` (ver [data-model.md](../data-model.md)) |

## Semântica e acessibilidade

| Item | Contrato |
|---|---|
| Raiz | `<div aria-hidden="true">` com `pointer-events: none`, `user-select: none` e `overflow: clip` (recorta sem criar contêiner de rolagem, para o canvas `sticky` funcionar) |
| Foco | nenhum descendente focável; `<svg focusable="false">`; canvas sem `tabindex` |
| Árvore de a11y | o fundo inteiro fica fora dela (FR-013); nenhum texto, `title` ou `role` |
| Empilhamento | `absolute inset-0 -z-10` dentro de uma seção com `isolate`; o conteúdo fica sempre por cima (FR-012). A seção **não** recebe `overflow-hidden` (carrosséis) |
| Contraste | Hero: máscara de zona calma. Demais: atenuação por camada e tons sem `content.accent`. `yarn check:contrast` cobre os pares compostos de cada preset (FR-014, FR-022) |
| Bordas | máscara linear vertical em todos os presets; sem corte reto na fronteira entre seções (FR-023) |
| Movimento reduzido | pose estática, sem nenhum movimento (FR-015) |
| Sem JavaScript | brilhos e formas estáticos visíveis; canvas vazio; conteúdo intacto (FR-017) |
| Pausa | sem controle; exceção registrada no guia de design (WCAG 2.2.2) |

## Estrutura DOM (estável, usada como escopo do animator)

```text
div[data-section-bg][data-preset="<id>"]   aria-hidden, máscaras (bordas + zona calma na Hero)
├── div[data-layer="far"]                  brilhos — só se o preset tiver brilhos; opacity = intensity.far
│   └── div[data-tile] × tiles             bloco vertical (100/tiles % da altura)
│       └── div[data-glow] × n
├── div[data-layer="mid"]                  formas — sempre; opacity = intensity.mid
│   └── svg (focusable=false)
│       └── svg[data-tile] × tiles
│           └── g[data-shape] × n          (polygon | circle), rotação em torno do próprio centro
└── div[data-layer="near"]                 partículas — só se preset.particles; opacity = intensity.near
    └── canvas                             sticky top-0, altura min(seção, viewport)

Cada `[data-layer]` tem a altura da seção (`absolute inset-y-0`, recebe a paralaxe). Brilhos e formas rolam com o conteúdo e se repetem em `tiles` blocos (blocos ímpares espelhados); o canvas fica na tela e as partículas são deslocadas pela rolagem. O animator lê o bloco de cada elemento pelo ancestral `[data-tile]`.
```

O animator localiza os elementos só pelos atributos `data-*` (seletores com escopo no `useGSAP`), nunca por classes de estilo. As listas `[data-glow]` e `[data-shape]` seguem a ordem de `preset.glows` e `preset.shapes`. Camadas ausentes são simplesmente ignoradas (sem tweens, sem loop, sem `quickTo`).

## Comportamento

| Condição | Comportamento |
|---|---|
| Seção visível, movimento permitido | Brilhos flutuam (yoyo), formas giram (≥ 20 s/volta), partículas se deslocam e reentram pelas bordas — cada um só se a camada existir no preset |
| Ponteiro fino sobre a seção | Paralaxe por camada presente (≤ 4,5% da largura; no eixo vertical, relativa à parte visível da seção); partículas a menos de 120 px são repelidas |
| Ponteiro sai da seção | Camadas voltam a 0 em ~1 s; repulsão desativada |
| Toque / sem `hover` | Sem listeners de ponteiro; animação ambiente normal |
| Seção fora da tela | Tudo daquela seção pausado; retoma do mesmo estado |
| Seção mais alta que a tela | Brilhos, formas e partículas rolam com o conteúdo; a composição se repete a cada ~altura da tela (blocos ímpares espelhados), mantendo a densidade |
| Redimensionamento | Canvas e quantidade de partículas recalculados; brilhos e formas em % se reposicionam sozinhos |
| Desmontagem | Tweens revertidos, ticker removido, observers e listeners desconectados |
