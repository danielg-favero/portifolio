---

description: "Task list for the Hero background animation"
---

# Tasks: Animação de fundo das seções

**Input**: Design documents from `specs/002-hero-background-animation/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/section-background.md](./contracts/section-background.md), [quickstart.md](./quickstart.md)

**Tests**: A spec não pede testes automatizados e o projeto não tem suíte de testes. A validação usa `yarn lint`, `yarn check:contrast`, axe, Lighthouse e o roteiro do [quickstart.md](./quickstart.md), conforme o checkpoint de cada história.

**Organization**: Tarefas agrupadas por história de usuário; cada história pode ser implementada e validada sozinha.

**Revisão 2026-12-08**: Phases 1–6 entregaram a Hero (código em `src/slices/Hero/HeroBackground/`). As Phases 7–10 aplicam a revisão da spec: hexágonos, componente compartilhado `SectionBackground` com presets, US4 (Sobre Mim, Experiência, Projetos, Na Mídia). As tarefas de validação ainda abertas da Hero (T011, T014, T017) podem ser feitas junto com a T030.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivo diferente, sem dependência de tarefa incompleta)
- **[Story]**: história de usuário da tarefa (US1, US2, US3)

## Path Conventions

Projeto Next.js único. Código da feature em `src/slices/Hero/HeroBackground/` (Phases 1–6) e, a partir da Phase 7, em `src/components/SectionBackground/`; scripts em `scripts/` e documentação em `docs/`.

**Regras válidas para todas as tarefas**:
- Cores só por tokens Tailwind de `tailwind.config.js` (`action.bg`, `action.hover`, `content.accent`, `surface.strong`); nenhum hex novo no código (research R8). `content.accent` só no preset `hero` (R13).
- O animator localiza elementos só por atributos `data-*` (contrato, seção "Estrutura DOM").
- Nada visível pode depender de `Math.random` na marcação SSR (risco de hydration mismatch). Aleatoriedade só no canvas, no cliente.
- APIs GSAP usadas: `useGSAP` (`@gsap/react`), `gsap.matchMedia`, `gsap.to`, `gsap.quickTo`, `gsap.ticker.add/remove` (research, fontes).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: estrutura de pastas e a configuração estática que todas as histórias leem.

- [X] T001 Criar a pasta `src/slices/Hero/HeroBackground/` e o arquivo `src/slices/Hero/HeroBackground/config.ts`. Ele exporta os tipos e as constantes de [data-model.md](./data-model.md):
  - `DEPTH_LAYERS`: `far` parallax 0.02 e followDuration 1.2; `mid` 0.05 e 1.0; `near` 0.09 e 0.8.
  - `GLOWS`: 3 itens com x/y em %, size em % da menor dimensão (35–60), `toneClass` (classe Tailwind de token), opacity ≤ 0.35 e `drift { x, y, scale, duration }` (±4–8%, escala 0.9–1.15, 14–22 s). Posições fora da elipse central de 60%×45%, por exemplo cantos superior esquerdo, direito e inferior.
  - `SHAPES`: 8 itens, 4 `triangle` e 4 `circle`, com `variant` `filled | outline | dashed` (cada variante ao menos 2 vezes), x/y em % fora da elipse central, size 24–96, `toneClass`, opacity ≤ 0.4, `period` 24–60 s, `direction` 1 | -1 e `mobile` (exatamente 5 com `true`, cobrindo as 3 variantes e os 2 tipos).
  - `PARTICLES`: areaPerParticle 14000, min 24, max 80, radius [0.8, 2.4], alpha [0.25, 0.7], speed [6, 28], repelRadius 120, repelForce 260, damping 0.92, maxDpr 2.
  - `CALM_ZONE`: rx "30%", ry "22.5%", minAlpha 0.1.
  - Uma função `calmZoneMask(): string` que retorna o `radial-gradient(...)` usado como `mask-image`: alfa `minAlpha` no centro até ~0.55 do raio, depois subindo até 1 na borda da elipse ampliada.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: casca do fundo integrada à Hero, animator com ciclo de vida completo (movimento reduzido, pausa fora da tela, resize) e a trava de contraste. As histórias só adicionam camadas a essa base.

**⚠️ CRITICAL**: nenhuma história começa antes desta fase.

- [X] T002 Criar `src/slices/Hero/HeroBackground/index.tsx` (`"use client"`) exportando `HeroBackground`, que renderiza a estrutura do contrato:
  - Raiz: `<div data-hero-bg aria-hidden="true" className="pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden">` com `style={{ maskImage: calmZoneMask(), WebkitMaskImage: calmZoneMask() }}`.
  - Dentro dela, três contêineres de camada vazios por enquanto, cada um `absolute -inset-[5%]` (sobra para a paralaxe não revelar bordas): `<div data-layer="far">`, `<svg data-layer="mid" focusable="false" className="absolute -inset-[5%] h-[110%] w-[110%] overflow-visible">` e `<canvas data-layer="near" className="absolute -inset-[5%] h-[110%] w-[110%] text-content-accent">`.
  - Ao final, `const HeroBackgroundAnimator = dynamic(() => import("./HeroBackgroundAnimator").then(m => m.HeroBackgroundAnimator), { ssr: false })`, renderizado como irmão da raiz (dentro de um fragmento) e recebendo `rootRef` (ref da raiz).
- [X] T003 Criar `src/slices/Hero/HeroBackground/HeroBackgroundAnimator.tsx` (`"use client"`) exportando `HeroBackgroundAnimator({ rootRef })`, que retorna `null` e chama `useGSAP(() => { ... }, { scope: rootRef })`. Dentro do hook:
  - `const mm = gsap.matchMedia()` com `mm.add({ motionOK: "(prefers-reduced-motion: no-preference)", reduceMotion: "(prefers-reduced-motion: reduce)", finePointer: "(hover: hover) and (pointer: fine)" }, (ctx) => { ... })`.
  - No handler, criar um registro local `const loops: Array<{ start(): void; stop(): void }> = []` e um `const tweens: gsap.core.Tween[] = []`, com as funções `pauseAll()` (`tweens.forEach(t => t.pause())` e `loops.forEach(l => l.stop())`) e `resumeAll()`.
  - Um `IntersectionObserver` (threshold 0) em `rootRef.current.parentElement`, a `<section>` da Hero, que chama `pauseAll`/`resumeAll`.
  - Um `ResizeObserver` em `rootRef.current` que emite as dimensões para os assinantes registrados numa lista `onResize: Array<(w: number, h: number) => void>`.
  - Retornar um cleanup que desconecta os dois observers e para os loops. Os tweens são revertidos pelo `matchMedia` e pelo `useGSAP`; não chamar `revert` manualmente.
  - Deixar marcados no código os pontos de extensão (`// US1`, `// US2`, `// US3`), onde as histórias registram tweens, loops e listeners.
  - Com `reduceMotion`, não criar tweens, loops nem listeners; só os desenhos estáticos que cada história definir.
- [X] T004 Alterar `src/slices/Hero/index.tsx`:
  - Importar `HeroBackground` de `./HeroBackground` e renderizá-lo como primeiro filho do `Section`.
  - Acrescentar `overflow-hidden isolate` ao `className` do `Section` (ele já tem `relative`).
  - Acrescentar `relative` ao `div` de conteúdo (`flex flex-col justify-center items-center gap-14`), para garantir o empilhamento acima do fundo.
  - Conferir que o `ul` dos botões sociais continua com o posicionamento absoluto atual.
- [X] T005 [P] Estender `scripts/check-contrast.mjs` com pares compostos:
  - Criar o helper `mix(fgHex, bgHex, alpha)`, que retorna hex.
  - Adicionar ao array `pairs` entradas cujo fundo é `mix(resolve(glowToken), resolve("surface.base"), 0.04)` para `glowToken` em `action.bg`, `action.hover` e `content.accent`, testando `content.display` (mín. 3, nota "h1 over calm zone") e `content.secondary` (mín. 4.5).
  - Adaptar o loop para aceitar um fundo já em hex (por exemplo, um objeto `{ fg, bgHex, label, min, note }`), mantendo a saída `PASS`/`FAIL` no formato atual.
  - O alfa 0.04 vem de `CALM_ZONE.minAlpha × opacidade máxima (0.4)` (research R6). Documentar isso em comentário.
- [X] T006 Rodar `yarn lint` e `yarn check:contrast` e abrir `/pt-br` com `yarn dev`: a Hero aparece igual à atual, sem erros de hydration ou de console, o conteúdo é clicável e `yarn check:contrast` mostra os novos pares com PASS.

**Checkpoint**: fundo vazio integrado, animator montando e desmontando sem erros; as histórias podem começar.

---

## Phase 3: User Story 1 - Fundo vivo e ambiente na primeira impressão (Priority: P1) 🎯 MVP

**Goal**: brilhos roxos difusos flutuando e partículas roxas cruzando a Hero, com densidade constante, estáticos com movimento reduzido e pausados fora da tela.

**Independent Test**: [quickstart.md](./quickstart.md), passos 1, 6, 7, 8, 9, 10, 11, 12, 14 e 15.

### Implementation for User Story 1

- [X] T007 [P] [US1] Criar `src/slices/Hero/HeroBackground/particles.ts`, com funções puras sem GSAP:
  - Tipo `Particle { x, y, vx, vy, cx, cy, r, a }`.
  - `targetCount(w, h)`: `clamp(round(w*h/areaPerParticle), min, max)`.
  - `createParticle(w, h, rand = Math.random)`: posição aleatória; `r` e `a` nos intervalos de `PARTICLES`; velocidade de cruzeiro `(cx, cy)` com direção aleatória e módulo em `speed`; `vx = cx`, `vy = cy`.
  - `syncParticles(list, prevW, prevH, w, h)`: reescala x/y proporcionalmente à nova área e adiciona ou remove partículas até `targetCount`.
  - `stepParticles(list, dt, w, h)`, com `dt` em segundos limitado a 0.05: `x += vx*dt` e `y += vy*dt`; `vx/vy` convergem para `cx/cy` com fator `1 - damping^(dt*60)`. Wrap: se `x < -r` volta para `w + r` (e vice-versa); idem para `y` (FR-004).
  - `drawParticles(ctx, list, color, dpr)`: `clearRect` e um `arc` preenchido por partícula, com `globalAlpha = a`.
- [X] T008 [US1] Em `src/slices/Hero/HeroBackground/index.tsx`, preencher `<div data-layer="far">` mapeando `GLOWS`: cada um é um `<div data-glow>` `absolute rounded-full`, posicionado por `left/top` em % com `translate(-50%,-50%)`, `width`/`height` iguais (em `vmin` ou % via estilo, conforme `size`), `opacity` e `background: radial-gradient(circle, currentColor 0%, transparent 70%)`, com a classe de cor `toneClass` (`text-action-bg` etc.). Sem `filter: blur`.
- [X] T009 [US1] Em `src/slices/Hero/HeroBackground/HeroBackgroundAnimator.tsx`, no ponto `// US1`, quando `motionOK`: para cada `[data-glow]` (via `gsap.utils.toArray` no escopo), com a config de mesmo índice em `GLOWS`, criar `gsap.to(el, { xPercent: drift.x, yPercent: drift.y, scale: drift.scale, duration: drift.duration, ease: "sine.inOut", yoyo: true, repeat: -1 })`, preservando o `translate(-50%,-50%)`. Para isso, usar `xPercent: -50 + drift.x` e `yPercent: -50 + drift.y` e definir antes `gsap.set(el, { xPercent: -50, yPercent: -50 })`, removendo o `translate` do estilo inline do T008. Empurrar cada tween para `tweens` (FR-002).
- [X] T010 [US1] Em `src/slices/Hero/HeroBackground/HeroBackgroundAnimator.tsx`, no ponto `// US1`, configurar o canvas:
  - Obter `[data-layer="near"]` e o contexto 2D.
  - `color = getComputedStyle(canvas).color`.
  - `dpr = Math.min(devicePixelRatio, PARTICLES.maxDpr)`.
  - Assinar `onResize`, ajustando `canvas.width = w*dpr`, `canvas.height = h*dpr` e `ctx.setTransform(dpr,0,0,dpr,0,0)` e chamando `syncParticles`. `w/h` são o tamanho do canvas (`getBoundingClientRect`), não da raiz.
  - Se `reduceMotion`: chamar `drawParticles` uma vez após cada resize (pose estática, FR-015) e nada mais.
  - Se `motionOK`: criar `const tick = (_t, deltaTime) => { stepParticles(list, deltaTime/1000, w, h); drawParticles(...) }` e registrar em `loops` `{ start: () => gsap.ticker.add(tick), stop: () => gsap.ticker.remove(tick) }`, chamando `start()` em seguida.
  - Garantir que o cleanup do handler do `matchMedia` chame `stop()`.
- [ ] T011 [US1] Validar a US1 com o [quickstart.md](./quickstart.md), passos 1, 6–12, 14 e 15. Em especial: com DevTools → Rendering → `prefers-reduced-motion: reduce`, nada se move, e alternar a emulação com a página aberta liga e desliga o movimento sem recarregar.

**Checkpoint**: MVP entregue. A Hero tem fundo vivo, acessível e eficiente.

---

## Phase 4: User Story 2 - Formas geométricas decorativas (Priority: P2)

**Goal**: 4 triângulos e 4 círculos nos estilos preenchido, contornado e tracejado, fixos e girando devagar.

**Independent Test**: [quickstart.md](./quickstart.md), passos 2, 7, 8 e 12 (formas e zona calma).

### Implementation for User Story 2

- [X] T012 [US2] Em `src/slices/Hero/HeroBackground/index.tsx`, preencher `<svg data-layer="mid">` mapeando `SHAPES`:
  - Cada forma fica em um `<svg x={`${x}%`} y={`${y}%`} overflow="visible">` aninhado (posicionamento em %, sem `viewBox`), contendo um `<g data-shape>`.
  - Dentro do `<g>`, centrado na origem (0,0): `triangle` é um `<polygon>` equilátero de lado `size`; `circle` é um `<circle r={size/2}>`.
  - `filled`: `className="fill-current"`, sem stroke.
  - `outline`: `fill="none"`, `className="stroke-current"`, `strokeWidth={1.5}`.
  - `dashed`: igual ao `outline` com `strokeDasharray="6 6"`.
  - Opacidade da config; classe de tom `toneClass`; `vectorEffect="non-scaling-stroke"`.
  - Formas com `mobile: false` recebem `className="hidden sm:block"` no `<g>` (FR-006, FR-008, R7).
- [X] T013 [US2] Em `src/slices/Hero/HeroBackground/HeroBackgroundAnimator.tsx`, no ponto `// US2`, quando `motionOK`: para cada `[data-shape]` com a config de mesmo índice, criar `gsap.to(el, { rotation: 360 * direction, duration: period, ease: "none", repeat: -1, transformOrigin: "50% 50%" })` e empurrar para `tweens` (FR-007). O GSAP resolve `transformOrigin` em SVG pela caixa da própria forma, então ela gira no lugar. Conferir no navegador que nenhuma forma orbita.
- [ ] T014 [US2] Validar a US2 com o [quickstart.md](./quickstart.md), passos 2, 7, 8 e 12: as 3 variantes aparecem, cada volta leva ≥ 20 s, nenhuma forma fica visível atrás do título e em 375 px aparecem 5 formas.

**Checkpoint**: US1 e US2 funcionam juntas e separadas.

---

## Phase 5: User Story 3 - Interação com o cursor (Priority: P3)

**Goal**: paralaxe por camada e repulsão das partículas, amortecidas e só com ponteiro fino.

**Independent Test**: [quickstart.md](./quickstart.md), passos 3, 4, 5, 9 e 13.

### Implementation for User Story 3

- [X] T015 [P] [US3] Em `src/slices/Hero/HeroBackground/particles.ts`:
  - Adicionar o tipo `Pointer { x: number; y: number; active: boolean }`.
  - Adicionar a `stepParticles` o parâmetro opcional `pointer?: Pointer`. Quando `pointer?.active`, para cada partícula com distância `d < repelRadius` e `d > 0`, somar à velocidade `(dx/d, dy/d) * repelForce * (1 - d/repelRadius)^2 * dt`.
  - O amortecimento já existente devolve a partícula à velocidade de cruzeiro (FR-010).
- [X] T016 [US3] Em `src/slices/Hero/HeroBackground/HeroBackgroundAnimator.tsx`, no ponto `// US3`, quando `motionOK && finePointer` (FR-009, FR-011, US3-4):
  - Para cada camada (`far`, `mid`, `near`), criar `xTo`/`yTo` com `gsap.quickTo(layerEl, "x" | "y", { duration: DEPTH_LAYERS[id].followDuration, ease: "power3" })`.
  - Criar `const onMove = contextSafe((e: PointerEvent) => { ... })`, com `contextSafe` do segundo argumento do `useGSAP`. Nele: normalizar a posição na `<section>` (`rect = section.getBoundingClientRect()`, `nx = (e.clientX - rect.left)/rect.width*2-1`, idem `ny`); chamar `xTo(nx * parallax * rect.width/2)` e `yTo(ny * parallax * rect.height/2)` por camada; e atualizar o ponteiro alvo da repulsão em coordenadas do canvas (descontar o `getBoundingClientRect` do canvas e somar o deslocamento atual da camada `near`, obtido com `gsap.getProperty(nearEl, "x")`).
  - Criar `onLeave`, que manda todos os `xTo/yTo` para 0 e põe `pointer.active = false`.
  - Registrar `pointermove` (`{ passive: true }`) e `pointerleave` na `<section>`, removendo-os no cleanup do handler do `matchMedia`.
  - No `tick` do T010, suavizar o ponteiro de repulsão com lerp (`p += (alvo - p) * (1 - 0.85^(dt*60))`) e passá-lo a `stepParticles`.
- [ ] T017 [US3] Validar a US3 com o [quickstart.md](./quickstart.md), passos 3, 4, 5, 9 e 13: deslocamento máximo ≤ ~5% da largura, reação imediata, assentamento em ~1 s, nenhum listener de ponteiro no modo toque (DevTools → Elements → Event Listeners da `<section>`) e nenhum erro no console.

**Checkpoint**: todas as histórias funcionando.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T018 [P] Atualizar `docs/design-guidelines.md`:
  - Na tabela "Exceções registradas", adicionar a linha: `| Fundo animado do Hero sem pausa | Animação decorativa contínua sem controle de pausa (WCAG 2.2.2 pede um) | Decisão do dono por estética (2026-12-08). Mitigação: fundo \`aria-hidden\` e sem informação; estático com movimento reduzido; pausado fora da tela; zona calma garante o contraste do conteúdo. |`
  - Na seção de movimento (perto das regras "Animação contínua por mais de 5 s..."), adicionar a regra: "Fundos decorativos animados: `aria-hidden`, `pointer-events: none`, cores por tokens, sob máscara de zona calma que mantém os pares de contraste (`yarn check:contrast` cobre os pares compostos), estáticos com movimento reduzido e pausados fora da tela."
- [X] T019 [P] Revisar `src/slices/Hero/HeroBackground/HeroBackgroundAnimator.tsx`:
  - Nenhum `gsap.globalTimeline`, `gsap.ticker.lagSmoothing` ou listener em `window`/`document`.
  - Todos os tweens criados dentro do `matchMedia` ou do `contextSafe`.
  - Todos os observers e listeners desconectados no cleanup.
  - Nenhum tipo `any`.
- [X] T020 Rodar `yarn lint`, `yarn check:contrast` e `yarn build` sem erros. Confirmar no relatório do build (ou no Network do navegador) que o GSAP fica num chunk separado, carregado depois do conteúdo da Hero, e não no chunk da página.
- T021: movida para a Phase 10 (validação final, depois da revisão).

---

## Phase 7: Generalização do fundo (Foundational da revisão)

**Purpose**: transformar `HeroBackground` em `SectionBackground` com presets e hexágonos, sem mudar o comportamento da Hero. Bloqueia a US4.

**⚠️ CRITICAL**: a US4 não começa antes desta fase.

- [X] T022 Mover `src/slices/Hero/HeroBackground/` para `src/components/SectionBackground/` com `git mv`, preservando `particles.ts` sem mudanças:
  - `index.tsx` passa a exportar `SectionBackground({ preset }: { preset: SectionBackgroundPresetId })`; `HeroBackgroundAnimator.tsx` vira `SectionBackgroundAnimator.tsx`.
  - Atributos da raiz: `data-section-bg` e `data-preset={preset}` (em vez de `data-hero-bg`).
  - Exportar `SectionBackground` e o tipo `SectionBackgroundPresetId` em `src/components/index.ts`.
- [X] T023 Em `src/components/SectionBackground/config.ts` (ver [data-model.md](./data-model.md)):
  - Tipos `Tone` e `ContentTone = Exclude<Tone, "content.accent">`; mapa `TONE_CLASS: Record<Tone, string>` com as classes literais (`text-action-bg`, `text-action-hover`, `text-surface-strong`, `text-content-accent`).
  - `ShapeKind` ganha `"hexagon"`. `Glow` e `Shape` trocam `toneClass` por `tone`; ambos genéricos no tom (`Glow<T extends Tone = Tone>`, `Shape<T …>`).
  - Tipo `SectionBackgroundPreset` (campos do data-model) como união discriminada: `{ id: "hero"; calmZone: true; glows: Glow[]; shapes: Shape[]; particleTone: Tone; … }` | `{ id: "about" | "experience" | "projects" | "media"; calmZone: false; glows: Glow<ContentTone>[]; shapes: Shape<ContentTone>[]; particleTone: ContentTone; … }`, para o compilador recusar `content.accent` fora da Hero.
  - `EDGE_FADE = { size: "12%" }` e `backgroundMask(preset)`, que retorna `{ maskImage, WebkitMaskImage, maskComposite, WebkitMaskComposite }`: sempre a máscara linear vertical (`linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)`); na Hero, combinada com `calmZoneMask()` por `intersect` / `source-in` (R14).
  - `GLOWS` e `SHAPES` saem daqui (vão para `presets.ts`); `DEPTH_LAYERS`, `PARTICLES`, `CALM_ZONE` e `calmZoneMask` ficam.
- [X] T024 [P] Criar `src/components/SectionBackground/shapes.ts` com `trianglePoints(side)` (movida de `index.tsx`) e `hexagonPoints(size)`: hexágono regular de ponta para cima, `R = size/2`, vértices em `θ = −90° + 60°·k`, arredondados a 2 casas (R12).
- [X] T025 Criar `src/components/SectionBackground/presets.ts` com `PRESETS: Record<SectionBackgroundPresetId, SectionBackgroundPreset>`, seguindo a tabela de presets do [data-model.md](./data-model.md):
  - `hero`: os 3 brilhos atuais; 9 formas, 3 de cada tipo (`triangle`, `circle`, `hexagon`), cada variante ≥ 2 vezes, todas fora da elipse central de 60% × 45%; exatamente 6 com `mobile: true`, cobrindo os 3 tipos e as 3 variantes. Partir das 8 atuais: trocar `circle-outline-left` por um hexágono `outline` e `tri-filled-bottom` por um hexágono `filled`, e acrescentar um hexágono `dashed` (`mobile: true`). `particleTone: "content.accent"`, `intensity { far: 1, mid: 1, near: 1 }`, `calmZone: true`, `particles: true`.
  - `about` e `experience`: 2 brilhos cada (tons `action.bg`/`action.hover`, posições diferentes entre si e da Hero, de preferência nas laterais), 7 formas cada (os 3 tipos e as 3 variantes; 4 com `mobile: true`, cobrindo os 3 tipos), `particles: true`, `particleTone: "action.hover"`, `intensity { far: 0.3, mid: 0.3, near: 0.17 }`, `calmZone: false`.
  - `projects` e `media`: `glows: []`, 6 formas cada (2 de cada tipo, as 3 variantes; 3 com `mobile: true`, uma de cada tipo), `particles: false`, `intensity { far: 0, mid: 0.5, near: 0 }`, `calmZone: false`.
  - Nos presets de conteúdo, formas principalmente nas laterais (`x ≤ 15` ou `x ≥ 85`) e espalhadas por toda a altura (as seções são altas), com tons só de `ContentTone`. Composições diferentes entre os 5 presets (FR-021).
- [X] T026 Em `src/components/SectionBackground/index.tsx`, renderizar a partir de `PRESETS[preset]`:
  - Raiz com `style={backgroundMask(p)}`.
  - `<div data-layer="far">` só se `p.glows.length > 0`; `<canvas data-layer="near">` só se `p.particles`; `<svg data-layer="mid">` sempre. Cada camada com `style={{ opacity: p.intensity[id] }}` quando a intensidade for < 1.
  - Classe de tom via `TONE_CLASS[x.tone]` (brilhos, formas) e `TONE_CLASS[p.particleTone]` no canvas.
  - `ShapeMark` desenha `hexagon` com `<polygon points={hexagonPoints(size)}>`, com as mesmas regras de variante (`filled`, `outline`, `dashed`, `vectorEffect`).
  - Passar `preset={p}` ao animator, além do `rootRef`.
- [X] T027 Em `src/components/SectionBackground/SectionBackgroundAnimator.tsx`:
  - Receber `preset: SectionBackgroundPreset` e usar `preset.glows[i]` / `preset.shapes[i]` no lugar de `GLOWS` / `SHAPES`.
  - Camadas ausentes: `LAYER_IDS` filtrado pelos elementos que existem (já ocorre com `flatMap`); sem canvas, nenhum loop no ticker é registrado.
  - O `IntersectionObserver` continua sendo criado com `motionOK` mesmo sem partículas (pausa os tweens de rotação, R15).
  - Sem outras mudanças de comportamento.
- [X] T028 Em `src/components/Section/` (`index.tsx` e `types.ts`):
  - Prop opcional `background?: SectionBackgroundPresetId`.
  - Quando presente: renderizar `<SectionBackground preset={background} />` como **primeiro filho direto do `<section>`**, antes do `div.m-auto.max-w-7xl`, e acrescentar `relative isolate` ao `className` com `cn`.
  - Não acrescentar `overflow-hidden` à seção (a raiz do fundo já recorta; os carrosséis não podem ser recortados, R11).
- [X] T029 Em `src/slices/Hero/index.tsx`: remover o import local e o `<HeroBackground />`, passar `background="hero"` à `Section` e retirar `overflow-hidden isolate` do `className` (a `Section` aplica `isolate`; manter `relative`). Conferir que nenhum arquivo ainda importa de `./HeroBackground` e que a pasta antiga não existe mais.
- [ ] T030 Validar a regressão da Hero: `yarn lint`, `npx tsc --noEmit`, `yarn check:contrast`; no navegador, a Hero se comporta como antes (quickstart 1–16) e agora mostra 9 formas com 3 hexágonos girando no lugar; sem corte reto na borda inferior (máscara de borda). Aproveitar para fechar T011, T014 e T017.

**Checkpoint**: Hero igual, componente pronto para as outras seções.

---

## Phase 8: User Story 4 - Fundo nas demais seções (Priority: P2)

**Goal**: Sobre Mim e Experiência com o fundo completo e atenuado; Projetos e Na Mídia só com formas.

**Independent Test**: [quickstart.md](./quickstart.md), passos 17–24.

### Implementation for User Story 4

- [X] T031 [P] [US4] Estender `scripts/check-contrast.mjs` com os pares compostos dos presets de conteúdo (R13):
  - Constantes espelhando `presets.ts` e `config.ts`: máximos por camada (brilho 0,35, forma 0,4, partícula 0,7) e intensidades (`ambient`: 0,3 / 0,3 / 0,17; `shapes`: 0,5 na camada de formas).
  - Tinta do pior caso: `ambient = 1 − Π(1 − max·intensity)` (≈ 0,306) e `shapes = 0,4 × 0,5` (0,2), arredondadas a 3 casas.
  - Para cada tom permitido (`action.bg`, `action.hover`, `surface.strong`) e cada tinta, testar `content.primary`, `content.secondary` e `content.accent` (mín. 4,5) e `focus` (mín. 3) sobre `mix(tom, surface.base, tinta)`, com notas `"<preset> worst case"`.
  - Comentário dizendo quais arquivos precisam ficar em sincronia.
- [X] T032 [US4] Passar `background="about"` à `Section` em `src/slices/About/index.tsx` e `background="experience"` em `src/slices/Professional/index.tsx` (FR-019).
- [X] T033 [US4] Passar `background="projects"` à `Section` em `src/slices/Projects/index.tsx` e `background="media"` em `src/slices/OnTv/index.tsx` (FR-020).
- [ ] T034 [US4] Validar a US4 com o [quickstart.md](./quickstart.md), passos 17–24. Em especial: Projetos e Na Mídia sem `canvas` nem `[data-glow]` no DOM; carrosséis de Experiência e Projetos sem recorte; nenhuma emenda visível entre seções; com a página rolada até Na Mídia, `gsap.ticker` sem loops das seções fora da tela.

**Checkpoint**: as 5 seções com fundo, cada uma funcionando e validada sozinha.

---

## Phase 9: Polish da revisão

- [X] T035 [P] Atualizar `docs/design-guidelines.md`:
  - Em "Exceções registradas", a linha "Fundo animado do Hero sem pausa" passa a cobrir os fundos de todas as seções (Hero, Sobre Mim, Experiência, Projetos, Na Mídia), mantendo a mitigação.
  - Na regra de fundos decorativos (seção Movimento): a Hero usa zona calma; seções com conteúdo em largura total usam atenuação por camada e não podem usar o tom `content.accent`; toda mudança de preset exige `yarn check:contrast`.
  - Trocar a linha "Fundo animado" de "Hero / Typewriter" por uma entrada `### SectionBackground — src/components/SectionBackground` em Componentes: uso pela prop `background` da `Section`, presets disponíveis e onde ajustar (`presets.ts`, respeitando os limites do data-model).
- [X] T036 [P] Revisar `src/components/SectionBackground/` com os mesmos critérios da T019 (sem `globalTimeline`, sem `lagSmoothing`, sem listeners em `window`/`document`, cleanup completo, sem `any`) e conferir que `content.accent` só aparece no preset `hero` (o compilador deve recusar o contrário).

---

## Phase 9b: Ajuste pós-feedback (2026-12-08)

- [X] T037 [US4] *(substituída pela T039 após feedback)* Densidade em seções altas (Experiência mostrava poucos elementos): em `src/components/SectionBackground/index.tsx`, cada camada vira trilho de altura total (`absolute inset-y-0 -inset-x-[5%]`, recebe a paralaxe) com uma janela `sticky top-0 h-[min(100%,100svh)]` (div dos brilhos, `<svg>` das formas, canvas). Ver research R15.
- [X] T038 [US4] Validar: em Experiência, 9 elementos (7 formas + 2 brilhos) na tela a 5%, 50% e 95% da rolagem; janelas = `min(seção, viewport)` nas 5 seções; Hero sem mudança visual; sem erros de console.

- [X] T039 [US4] Formas e brilhos rolam com o conteúdo (feedback: com T037 ficavam parados na tela): camadas `far`/`mid` voltam a ter a altura da seção e a composição é repetida em blocos verticais (`src/components/SectionBackground/tiles.ts`: `tileCount`, `mirrorX`, `isMirrored`; hook `useTiles` em `index.tsx`; blocos ímpares espelhados). O animator recebe `tiles`, lê o bloco por `[data-tile]`, inverte rotação/deriva nos blocos espelhados e é recriado quando `tiles` muda.
- [X] T040 [US4] Partículas rolam com o conteúdo: o canvas continua `sticky` do tamanho da viewport, e o loop desloca as partículas pelo deslocamento do canvas na camada; *wrap* modular em `particles.ts`.
- [X] T041 [US4] Validar: Experiência com 9 blocos e ~10 elementos na tela a 5/30/50/75/95% da rolagem; forma desloca 200 px para 200 px de rolagem; partículas deslocam 120 px para 120 px de rolagem (correlação do canvas); formas do último bloco giram; Hero, Sobre Mim e Na Mídia com 1 bloco, Projetos com 2; sem erros de console.

---

## Phase 10: Validação final

- [ ] T021 Rodar `yarn lint`, `yarn check:contrast` e `yarn build` (o `prebuild` exige `ui_labels` publicado no Prismic; ver Notes do checklist) e executar o roteiro completo do [quickstart.md](./quickstart.md), passos 1–24:
  - Checagens automáticas: axe com 0 violações críticas ou sérias em `/pt-br` e `/en-us`, com a página inteira (todas as seções com fundo).
  - Lighthouse de desempenho comparado ao `main`: queda ≤ 5 pontos (SC-002).
  - Os 24 passos manuais, incluindo o 16 (troca de idioma repetida sem loops duplicados) e o 23 (só seções visíveis animam).
  - Registrar os resultados e qualquer desvio em `specs/002-hero-background-animation/checklists/requirements.md` § Notes.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende do T001; bloqueia todas as histórias.
- **US1 (Phase 3)**, **US2 (Phase 4)**: dependem só da Phase 2; são independentes entre si.
- **US3 (Phase 5)**: depende da Phase 2. A paralaxe funciona sobre camadas vazias, mas a repulsão (T015, e a parte de partículas do T016) depende do loop do canvas do T010 (US1).
- **Polish (Phase 6)**: depois das histórias desejadas.
- **Generalização (Phase 7)**: depende das Phases 1–5 (código da Hero existente); bloqueia a US4. Dentro dela: T022 → T023 → (T024 [P]) → T025 → T026 → T027 → T028 → T029 → T030.
- **US4 (Phase 8)**: depende da Phase 7. T031 em paralelo com T032/T033.
- **Polish da revisão (Phase 9)**: depois da US4.
- **Validação final (Phase 10, T021)**: por último.

### User Story Dependencies

- **US1 (P1)**: independente.
- **US2 (P2)**: independente (camada `mid`).
- **US3 (P3)**: paralaxe independente; repulsão depende da US1.
- **US4 (P2)**: depende da generalização (Phase 7); Sobre Mim/Experiência dependem também da US1–US3 (camadas e interação), Projetos/Na Mídia só da US2 e da paralaxe da US3.

### Within Each Story

- Os arquivos `index.tsx` e `HeroBackgroundAnimator.tsx` são compartilhados entre histórias. Tarefas que tocam o mesmo arquivo **não** são paralelas, mesmo em histórias diferentes.
- Marcação (index.tsx) antes da animação (Animator); `particles.ts` antes do loop do canvas.

### Parallel Opportunities

- T005 (script de contraste) em paralelo com T002–T004.
- T007 (`particles.ts`) em paralelo com T008 (marcação dos brilhos).
- T015 (repulsão em `particles.ts`) em paralelo com o trecho de paralaxe do T016.
- T018 (docs) e T019 (revisão) em paralelo.
- T024 (`shapes.ts`) em paralelo com T023.
- T031 (script de contraste) em paralelo com T032 e T033.
- T035 (docs) e T036 (revisão) em paralelo.

---

## Parallel Example: User Story 1

```bash
Task: "T007 Criar src/slices/Hero/HeroBackground/particles.ts (create/sync/step/draw)"
Task: "T008 Marcação dos brilhos em src/slices/Hero/HeroBackground/index.tsx"
# depois, em sequência no mesmo arquivo:
Task: "T009 Tweens de deriva dos brilhos em HeroBackgroundAnimator.tsx"
Task: "T010 Loop do canvas em HeroBackgroundAnimator.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (T001) → Phase 2 (T002–T006).
2. Phase 3 (T007–T011).
3. **PARAR e validar**: o fundo vivo, acessível e pausável já entrega a primeira impressão pedida.

### Incremental Delivery

1. Setup + Foundational → Hero inalterada visualmente, base pronta.
2. + US1 → brilhos e partículas (MVP).
3. + US2 → formas geométricas.
4. + US3 → paralaxe e repulsão.
5. Polish → guia de design.
6. Generalização (Phase 7) → Hero igual, agora com hexágonos e via `SectionBackground`.
7. + US4 → Sobre Mim, Experiência, Projetos e Na Mídia.
8. Polish da revisão + validação final (T021).

---

## Notes

- Commit após cada fase ou checkpoint.
- Ajustes visuais finos (posições, tons, velocidades) mexem só em `presets.ts` (antes da Phase 7, `config.ts`) e precisam respeitar os limites do [data-model.md](./data-model.md) (opacidades máximas, ≥ 20 s por volta, posições fora da zona calma).
- Se a zona calma ficar visível demais ou de menos, ajustar `CALM_ZONE` e rodar `yarn check:contrast` de novo; o alfa usado no script precisa acompanhar. O mesmo vale para as intensidades dos presets de conteúdo (T031).
