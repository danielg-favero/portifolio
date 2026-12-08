# Research: Animação de fundo das seções

**Feature**: `002-hero-background-animation` | **Date**: 2026-12-08

Fontes de API: documentação do GSAP 3 (`gsap.quickTo`, `gsap.ticker`, `gsap.matchMedia`) e do `@gsap/react` (`useGSAP`, `contextSafe`), consultadas via Context7.

## R1. Técnica de renderização por camada

- **Decision**: híbrido.
  - **Brilhos**: 3 `div` com `radial-gradient` (sem `filter: blur`), animados só por `transform` (x, y, scale) e `opacity` com tweens GSAP `yoyo` e `repeat: -1`.
  - **Formas**: um `<svg>` com `<polygon>` (triângulos) e `<circle>`, nos estilos preenchido, `stroke` e `stroke-dasharray`. Cada forma gira com tween GSAP `rotation: ±360`, `ease: "none"`, `repeat: -1` e `transformOrigin: "50% 50%"`.
  - **Partículas**: um único `<canvas>`, atualizado pelo `gsap.ticker`.
- **Rationale**: até ~80 partículas como elementos DOM gerariam 80 nós com estilo recalculado a cada quadro. Um canvas desenha tudo em uma passada e permite a repulsão do cursor (física simples por partícula). Brilhos e formas são poucos (≤ 12 nós), ficam nítidos em SVG/CSS em qualquer DPR e podem ser renderizados no servidor, de modo que o fundo existe sem JavaScript. Gradiente radial em vez de `blur()` evita um filtro caro por quadro.
- **Alternatives considered**: tudo em canvas (perde o SSR e a nitidez das linhas tracejadas, além de exigir redesenho manual da rotação); tudo em DOM (custo das partículas); WebGL (complexidade e peso desproporcionais para ~100 elementos 2D).

## R2. Integração com React/Next.js e custo de carregamento

- **Decision**: `HeroBackground` (componente cliente, renderizado no servidor) emite a marcação estática: brilhos, SVG das formas e canvas vazio. O `HeroBackgroundAnimator` é carregado com `next/dynamic(..., { ssr: false })`, roda `useGSAP` com `scope` no contêiner e não renderiza nada visível. Listeners e callbacks criados depois da execução do hook usam `contextSafe` e são removidos no cleanup.
- **Rationale**: o GSAP (~27 KB gz) sai do caminho crítico. O conteúdo da Hero e o fundo estático aparecem no primeiro HTML, e a animação chega depois sem bloquear nada (FR-017, SC-002). `useGSAP` reverte todos os tweens ao desmontar (navegação entre idiomas) e evita vazamento.
- **Alternatives considered**: import estático (põe o GSAP no bundle inicial e piora o LCP/TBT); `useEffect` com `gsap.context()` manual (é o que o `useGSAP` já faz, com mais código).

## R3. Movimento reduzido e capacidade de ponteiro

- **Decision**: `gsap.matchMedia()` dentro do `useGSAP` com as condições `reduceMotion: "(prefers-reduced-motion: reduce)"` e `finePointer: "(hover: hover) and (pointer: fine)"`.
  - `reduceMotion`: nenhum tween, nenhum ticker, nenhum listener. O canvas é desenhado **uma vez** com as partículas em posições fixas. Brilhos e formas ficam na pose estática do SSR.
  - Sem `finePointer`: animação ambiente completa, sem listeners de ponteiro.
  - Mudança de preferência em tempo real: o `matchMedia` reverte e reexecuta sozinho.
- **Rationale**: atende FR-015, SC-004 e US3-4 com um único mecanismo que se limpa sozinho. O `globals.css` já zera animações CSS com movimento reduzido, mas não alcança o GSAP, então a checagem precisa existir no JS.
- **Alternatives considered**: o hook `usePrefersReducedMotion` existente (funciona, mas exigiria reexecutar o `useGSAP` por dependência; o `matchMedia` do GSAP já trata a reversão).

## R4. Interação com o cursor (paralaxe + repulsão)

- **Decision**:
  - O listener de `pointermove` e `pointerleave` fica na `<section>` da Hero (o fundo tem `pointer-events: none`). A posição é normalizada para `[-1, 1]` em cada eixo.
  - **Paralaxe**: cada camada (brilhos = distante, formas = média, partículas = próxima) tem dois `gsap.quickTo` (x, y) com `duration` 0.8–1.2 e `ease: "power3"`. O deslocamento alvo é `n × fator × largura/2`, com fatores 0.02 / 0.05 / 0.09, o que dá no máximo 1%, 2,5% e 4,5% da largura (< 5%, US3-1).
  - **Repulsão**: o loop do canvas guarda um ponteiro suavizado (lerp a cada quadro). Partículas a menos de 120 px recebem um empurrão proporcional a `(1 − d/120)²`, que se dissipa por amortecimento até voltarem à velocidade de cruzeiro (US3-2).
  - `pointerleave`: todos os `quickTo` vão para 0 e o ponteiro de repulsão é desativado (FR-011).
- **Rationale**: o `quickTo` reaproveita um único tween por propriedade e é o padrão documentado para seguir o mouse. A resposta começa no próximo quadro (< 100 ms) e assenta em ~1 s (SC-007).
- **Alternatives considered**: `gsap.to` a cada `mousemove` (cria tweens em excesso); listener em `window` (reagiria fora da Hero, o que contradiz as Assumptions da spec).

## R5. Pausa fora da tela

- **Decision**: um `IntersectionObserver` na `<section>` (threshold 0). Quando a Hero sai da tela: `gsap.ticker.remove(loop)` e `.pause()` em todos os tweens contínuos (lista mantida pelo animator). Quando volta: o inverso. Aba em segundo plano: o `requestAnimationFrame` (base do `gsap.ticker`) já para sozinho; o `lagSmoothing` padrão (500 ms / 33 ms) evita o salto no retorno, e o loop do canvas também limita `dt` a 50 ms.
- **Rationale**: FR-016 e SC-005, sem pausar `gsap.globalTimeline`, o que afetaria qualquer outro uso futuro do GSAP na página.
- **Alternatives considered**: ScrollTrigger (plugin extra só para visibilidade).

## R6. Contraste e "zona calma" central

- **Medição** (fórmula WCAG, cores do `tailwind.config.js`):

  | Fundo sob o texto | `content.display` (h1, mín. 3) | `content.secondary` (mín. 4,5) |
  |---|---|---|
  | `surface.base` puro | **3,09** | 6,9 |
  | + `action.bg` a 15% | 2,87 ✗ | 6,70 |
  | + `action.bg` a 30% | 2,54 ✗ | 5,92 |
  | + `content.accent` a 30% | 1,96 ✗ | 4,56 |

  O título já está no limite (3,09), e qualquer brilho roxo atrás dele reprova.
- **Decision**: todas as camadas do fundo ficam dentro de um contêiner com `mask-image` radial: uma elipse central (~60% × 45% da seção, cobrindo título, badge e descrição) com alfa ≤ 0,1, que sobe até 1 nas bordas. Combinado com a opacidade máxima de cada elemento (brilho ≤ 0,35, formas ≤ 0,4, partículas ≤ 0,7), o alfa efetivo atrás do título fica ≤ 0,04, o que mantém `content.display` ≥ 3,0. O `scripts/check-contrast.mjs` ganha pares compostos (`content.display` e `content.secondary` sobre `surface.base` + `action.bg`/`content.accent` no alfa máximo da zona calma) para impedir regressão.
- **Rationale**: FR-014 e SC-003 garantidos por construção, não por posicionamento cuidadoso; a máscara acompanha o redimensionamento sem lógica extra. A paralaxe move as camadas **dentro** da máscara, e a máscara fica fixa.
- **Alternatives considered**: escurecer o título ou trocar o token (muda a identidade visual, fora de escopo); confiar nas trajetórias dos brilhos (frágil com paralaxe e redimensionamento).

## R7. Densidade, redimensionamento e DPR

- **Decision**: partículas = `clamp(round(área / 14 000 px²), 24, 80)`. Formas: 8 no total (4 triângulos e 4 círculos, cobrindo os 3 estilos); abaixo de 640 px de largura, 5 ficam visíveis (as demais recebem `hidden sm:block`). O canvas usa `devicePixelRatio` limitado a 2. Um `ResizeObserver` no contêiner redimensiona o canvas, reescala as posições das partículas proporcionalmente e ajusta a quantidade (FR-005, FR-018).
- **Rationale**: ~1 partícula por quadrado de 118 px mantém a densidade parecida entre celular (~24–30) e desktop 1440×900 (~80). O DPR 2 evita custo 9× em telas de DPR 3 sem perda visível em pontos de 1–3 px.

## R8. Cores via tokens

- **Decision**: brilhos e formas usam classes Tailwind dos tokens (`action.bg`, `action.hover`, `content.accent`, `surface.strong`) com `fill-current`/`stroke-current` e opacidade. O canvas lê a cor de `getComputedStyle(canvas).color`, com o canvas recebendo `text-content-accent`. Nenhum hex fica duplicado no código.
- **Rationale**: FR-008 e o guia de design (tokens semânticos como fonte única).

## R9. Controle de pausa (WCAG 2.2.2)

- **Decision**: **sem** controle de pausa. A ausência entra como exceção registrada em `docs/design-guidelines.md § Exceções registradas`, com o mesmo critério do typewriter do Hero (decisão do dono em 2026-12-08).
- **Mitigação**: fundo `aria-hidden` e sem informação; estático com movimento reduzido; pausado fora da tela; zona calma garante a leitura.
- **Alternatives considered**: botão de pausa no canto da Hero com rótulos em `ui_labels` (recomendado e recusado pelo dono).

## R10. Testes

- **Decision**: o projeto não tem suíte de testes (ver plano da 001). Validação por `yarn lint`, `yarn check:contrast` (com os pares novos), axe e Lighthouse via `npx`, e o roteiro manual de [quickstart.md](./quickstart.md) (DevTools: Rendering → emular `prefers-reduced-motion`, Performance → FPS, emulação de toque).
- **Rationale**: a animação é visual; o que dá para automatizar (contraste, a11y, desempenho) já está coberto pelas ferramentas existentes.

---

## Atualização 2026-12-08: hexágonos e demais seções

Pedido: hexágonos como forma possível; o mesmo fundo em Sobre Mim e Experiência Profissional; em Projetos e Na Mídia, só as formas, sem brilhos nem partículas. As decisões R1–R10 continuam valendo; R6 (zona calma) passa a valer só para a Hero.

## R11. Componente compartilhado e presets por seção

- **Decision**: `HeroBackground` vira `SectionBackground` em `src/components/SectionBackground/`, com a prop `preset: "hero" | "about" | "experience" | "projects" | "media"`. Cada preset declara, em `presets.ts`, as camadas presentes, os brilhos, as formas, o tom das partículas, a intensidade por camada e a proteção de contraste. O animator recebe o preset resolvido por prop e não lê mais constantes globais de brilhos e formas.
  - `Section` ganha a prop opcional `background?: SectionBackgroundPreset`. Quando presente, renderiza `<SectionBackground>` como **filho direto** do `<section>` (fora do `div.max-w-7xl`) e acrescenta `relative isolate` à seção.
  - O `overflow-hidden` sai da `<section>` da Hero: a raiz do fundo já tem `overflow-hidden` e recorta as camadas. Assim os carrosséis de Experiência e Projetos não são recortados pela seção.
- **Rationale**: o próprio plano previa subir o componente para `src/components` se outra seção precisasse dele. Uma prop na `Section` mantém as slices enxutas e evita repetir a classe de empilhamento em cada uma. Uma única implementação garante comportamento igual (movimento reduzido, pausa, cleanup) em todas as seções.
- **Alternatives considered**: um componente por seção (duplica o animator); um único fundo fixo para a página inteira (perde a pausa por seção e não permite variar as camadas entre seções).

## R12. Hexágonos

- **Decision**: novo `kind: "hexagon"`: `<polygon>` regular de ponta para cima (como o `HexagonButton` e o marcador do `SectionTitle`), raio circunscrito `size/2`, vértices a `-90° + 60°·k`. Centrado na origem, a caixa delimitadora tem centro em (0,0), então gira no lugar com `transformOrigin: "50% 50%"`, como as outras formas. Os três estilos (preenchido, contornado, tracejado) valem para ele.
- **Rationale**: reforça a linguagem hexagonal que o site já usa; nenhum custo novo.

## R13. Contraste nas seções com conteúdo em largura total

- **Problema**: em Sobre Mim, Experiência, Projetos e Na Mídia, texto, cartões e carrosséis ocupam a largura do contêiner (até 1280 px). Não existe área central livre para uma zona calma. Os textos diretamente sobre o fundo base são `content.primary`, `content.secondary`, `content.accent` (hover de links e ícones) e o indicador `focus`. Cartões (`surface.raised`) são opacos e cobrem o fundo.
- **Decision**: atenuação global por camada (opacidade do contêiner da camada), sem máscara central, com um orçamento de tinta no pior caso de sobreposição das três camadas:
  - preset **ambiente** (`about`, `experience`): brilhos × 0,3 (≤ 0,105), formas × 0,3 (≤ 0,12), partículas × 0,17 (≤ 0,119). Combinado: `1 − (1−0,105)(1−0,12)(1−0,119)` ≈ **0,306**.
  - preset **formas** (`projects`, `media`): formas × 0,5 (≤ **0,2**).
  - **Tom `content.accent` proibido** nesses presets (formas, brilhos e partículas usam `action.bg`, `action.hover` ou `surface.strong`); as partículas usam `action.hover`.
- **Medição** (pior tom permitido, `action.hover`):

  | Fundo | `content.primary` | `content.secondary` | `content.accent` | `focus` |
  |---|---|---|---|---|
  | base + action.hover a 0,306 | 15,60 | 5,76 | 5,19 | 6,35 |
  | base + action.hover a 0,2 | 17,24 | 6,36 | 5,73 | 7,01 |
  | (rejeitado) base + content.accent a 0,306 | 12,18 | 4,50 | **4,05 ✗** | 4,96 |

- **Rationale**: garante FR-022 por construção, sem depender do layout de cada slice. O tipo do preset impede `content.accent` nessas seções (o tom é um token tipado, não uma classe livre), e o `check:contrast` verifica os pares compostos com os mesmos números.
- **Alternatives considered**: zona calma no formato da coluna de conteúdo (sobraria só a calha lateral, quase nula no celular); manter a intensidade da Hero (reprova `content.accent` e `content.secondary`).

## R14. Fronteiras entre seções

- **Decision**: toda raiz de fundo ganha uma segunda máscara, linear e vertical: transparente na borda, opaca a partir de 96 px (na implementação; o plano dizia 12% da altura, grande demais para seções altas), nas bordas superior e inferior. Na Hero, ela é combinada com a zona calma por `mask-composite: intersect` (`-webkit-mask-composite: source-in`).
- **Rationale**: FR-023. Brilhos grandes perto da borda (por exemplo, `glow-bottom` da Hero) terminariam num corte reto na fronteira com a seção seguinte.

## R15. Várias instâncias na página

- **Decision**: cada seção monta o seu próprio animator, com `IntersectionObserver`, `ResizeObserver` e listeners de ponteiro na própria `<section>`. O chunk do GSAP é um só, carregado na primeira instância, e o `gsap.ticker` é global, de modo que só as seções visíveis registram loop. Presets sem partículas não registram loop no ticker; os seus tweens de rotação também pausam fora da tela.
- **Rationale**: FR-024 e SC-005. Na fronteira entre seções, no máximo duas instâncias animam ao mesmo tempo.
- **Seções altas** (achado na implementação): Experiência tem ~6 900 px de altura. Um canvas de 110% da seção com DPR 2 teria ~3 200 × 15 000 px (~190 MB) limpo a cada quadro, e o teto de 80 partículas ficaria esparso. Decisão: o canvas tem a altura da viewport e é `sticky` dentro da camada `near`; a raiz usa `overflow: clip` em vez de `hidden` (não cria contêiner de rolagem, então o `sticky` segue a viewport). A paralaxe vertical e a normalização do ponteiro usam a parte visível da seção, não a altura total.
- **Densidade em seções altas** (feedback 2026-12-08: Experiência mostrava poucos elementos, porque as 7 formas e os 2 brilhos ficavam espalhados em % de ~6 900 px).
  - 1ª tentativa (descartada após feedback): janelas `sticky` de altura `min(seção, viewport)` para todas as camadas. Resolvia a densidade, mas as formas ficavam paradas na tela durante a rolagem; o dono quer que elas acompanhem o conteúdo.
  - **Decisão**: brilhos e formas rolam com a seção e a composição é **repetida em blocos verticais** (`tiles.ts`): `n = max(1, round(altura da seção / altura da viewport))`, cada bloco com `100/n %` da altura. Blocos ímpares são espelhados na horizontal (`x → 100 − x`), com rotação e deriva invertidas, para disfarçar a repetição. `n` é medido no cliente (`ResizeObserver` na raiz + `resize`); no SSR e sem JS, `n = 1` (sem diferença de hidratação, porque a mudança acontece num efeito). O animator é recriado quando `n` muda. Em Experiência: 9 blocos, ~63 tweens de rotação, todos pausados fora da tela.
  - **Partículas**: o canvas continua do tamanho da viewport e `sticky` (memória), mas a cada quadro o animator mede o deslocamento do canvas dentro da camada e desloca as partículas pelo mesmo valor, de modo que elas também rolam com o conteúdo. O *wrap* passou a ser modular, para que um salto grande de rolagem não acumule todas as partículas na borda oposta.
- **Superfícies alternadas**: as seções alternam `surface.base` e `surface.alt` (`src/app/[lang]/page.tsx`); o `check:contrast` testa os presets de conteúdo sobre as duas.
- **Alternatives considered**: um animator central que gerencia todas as seções (acopla as slices e complica o cleanup na troca de idioma).

