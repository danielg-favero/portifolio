# Data Model: Animação de fundo das seções

Não há dados persistidos nem conteúdo do Prismic. As "entidades" são a configuração estática do fundo (constante no código, igual no servidor e no cliente) e o estado de execução do animator (só no cliente).

Desde a atualização de 2026-12-08, a configuração é organizada por **preset de seção** (ver research R11–R15).

## Configuração estática (`src/components/SectionBackground/`)

### Tone

Token de cor, mapeado para classes Tailwind literais num mapa fixo (`TONE_CLASS`), para o Tailwind encontrar as classes.

| Valor | Classe | Onde pode |
|---|---|---|
| `action.bg` | `text-action-bg` | todos os presets |
| `action.hover` | `text-action-hover` | todos os presets |
| `surface.strong` | `text-surface-strong` | todos os presets |
| `content.accent` | `text-content-accent` | **só** no preset `hero` (R13) |

Tipos: `Tone` (os 4) e `ContentTone = Exclude<Tone, "content.accent">`, usado nos presets de conteúdo.

### DepthLayer

| Campo | Tipo | Regra |
|---|---|---|
| `id` | `"far" \| "mid" \| "near"` | `far` = brilhos, `mid` = formas, `near` = partículas |
| `parallax` | número | Fração da meia-largura: `far` 0,02 · `mid` 0,05 · `near` 0,09 (deslocamento máx. ≤ 4,5% da largura) |
| `followDuration` | segundos | 1,2 · 1,0 · 0,8 (camadas próximas reagem mais rápido) |

Igual em todos os presets.

### Glow

| Campo | Tipo | Regra |
|---|---|---|
| `id` | string | único no preset |
| `x`, `y` | % do bloco vertical (ver Tiling) | posição de base; na Hero, fora da zona calma |
| `size` | % da menor dimensão da viewport (`vmin`) | 35–60 |
| `tone` | `Tone` | `action.bg` \| `action.hover` \| `content.accent` (este só na Hero) |
| `opacity` | 0–1 | ≤ 0,35 |
| `drift` | `{ x, y, scale, duration }` | deslocamento yoyo de ±4–8%, escala 0,9–1,15, 14–22 s |

### Shape

| Campo | Tipo | Regra |
|---|---|---|
| `id` | string | único no preset |
| `kind` | `"triangle" \| "circle" \| "hexagon"` | cada tipo aparece ao menos uma vez por preset |
| `variant` | `"filled" \| "outline" \| "dashed"` | cada variante aparece ao menos uma vez por preset (FR-006) |
| `x`, `y` | % do bloco vertical (ver Tiling) | na Hero, fora da zona calma; nos demais, de preferência nas laterais (x ≤ 15 ou ≥ 85) e espalhadas na altura |
| `size` | px (base) | 24–96. Triângulo: lado; círculo: diâmetro; hexágono: 2 × raio circunscrito |
| `tone` | `Tone` | conforme a tabela de tons |
| `opacity` | 0–1 | ≤ 0,4 |
| `period` | segundos por volta | ≥ 20 (FR-007); de 24 a 60 |
| `direction` | `1 \| -1` | sentido da rotação |
| `mobile` | boolean | `false` → escondida abaixo de 640 px |

**Geometria** (centrada na origem, caixa delimitadora com centro em (0,0), gira no lugar):
- triângulo equilátero: `(0, −h/2) (s/2, h/2) (−s/2, h/2)`, com `h = s·√3/2`;
- círculo: `r = size/2`;
- hexágono regular de ponta para cima: vértices `(R·cos θ, R·sin θ)` para `θ = −90° + 60°·k`, `k = 0…5`, com `R = size/2`.

### ParticleSettings

| Campo | Valor | Regra |
|---|---|---|
| `areaPerParticle` | 14 000 px² | densidade (FR-005) |
| `min` / `max` | 24 / 80 | limites por seção |
| `radius` | 0,8–2,4 px | variação de tamanho = profundidade |
| `alpha` | 0,25–0,7 | variação de opacidade |
| `speed` | 6–28 px/s | velocidade de cruzeiro |
| `repelRadius` | 120 px | alcance do cursor (FR-010) |
| `repelForce` | 260 px/s² | intensidade no centro, decai com `(1 − d/r)²` |
| `damping` | 0,92/quadro a 60 fps (normalizado por `dt`) | volta à velocidade de cruzeiro |
| `maxDpr` | 2 | limite do canvas |
| canvas | janela | o canvas tem a altura `min(seção, viewport)` e é `sticky` dentro da camada `near`; as partículas são deslocadas pelo deslocamento do canvas na seção, então rolam com o conteúdo |

Igual em todos os presets que têm partículas; a cor vem do preset (`particleTone`).

### CalmZone (só Hero)

| Campo | Valor | Regra |
|---|---|---|
| `rx`, `ry` | 30% × 22,5% (elipse de 60% × 45%) | centrada na seção |
| `minAlpha` | 0,03 | alfa da máscara no centro; alfa efetivo ≤ 0,021 (0,03 × 0,7 das partículas). Era 0,1 no plano original: com `content.accent` a 0,04 o h1 caía para 2,97:1 |
| `feather` | elipse da máscara 1,8× maior; `minAlpha` até 56% do raio, depois sobe até 1 | transição suave |

### EdgeFade (todos os presets)

| Campo | Valor | Regra |
|---|---|---|
| `size` | 96 px | máscara linear vertical: 0 na borda superior e inferior, 1 a partir de 96 px (FR-023). Era 12% da altura no plano: em Experiência (~6 900 px de altura) isso daria ~830 px de esmaecimento |

### Tiling (seções altas)

| Campo | Valor | Regra |
|---|---|---|
| `tiles` | `max(1, round(altura da seção / altura da viewport))` | brilhos e formas repetidos em `tiles` blocos de `100/tiles %` da altura; medido no cliente, 1 no SSR |
| espelhamento | blocos ímpares | `x → 100 − x`; rotação das formas e deriva horizontal dos brilhos invertidas |

### SectionBackgroundPreset

| Campo | Tipo | Regra |
|---|---|---|
| `id` | `"hero" \| "about" \| "experience" \| "projects" \| "media"` | um por seção |
| `glows` | `Glow[]` | vazio = camada `far` não é renderizada |
| `shapes` | `Shape[]` | sempre presente |
| `particles` | boolean | `false` = camada `near` (canvas) não é renderizada |
| `particleTone` | `Tone` | `content.accent` na Hero; `action.hover` nos demais |
| `intensity` | `{ far, mid, near }` | opacidade do contêiner de cada camada |
| `calmZone` | boolean | `true` só na Hero |

**Presets**:

| Preset | Brilhos | Formas (total / visíveis < 640 px) | Partículas | Intensidade far / mid / near | Proteção de contraste | Tinta máx. no pior caso |
|---|---|---|---|---|---|---|
| `hero` | 3 | 9 (3 de cada tipo) / 6 | sim (`content.accent`) | 1 / 1 / 1 | zona calma | 0,021 no centro |
| `about` | 2 | 7 / 4 | sim (`action.hover`) | 0,3 / 0,3 / 0,17 | atenuação global, sem `content.accent` | ≈ 0,306 |
| `experience` | 2 | 7 / 4 | sim (`action.hover`) | 0,3 / 0,3 / 0,17 | atenuação global, sem `content.accent` | ≈ 0,306 |
| `projects` | — | 6 / 3 | não | — / 0,5 / — | atenuação global, sem `content.accent` | 0,2 |
| `media` | — | 6 / 3 | não | — / 0,5 / — | atenuação global, sem `content.accent` | 0,2 |

Em todo preset, as formas visíveis abaixo de 640 px cobrem os 3 tipos e as 3 variantes quando a contagem permite (≥ 3); a composição (posições, tipos e tons) é diferente entre presets (FR-021).

## Estado de execução (animator, só no cliente, uma instância por seção)

### Particle

| Campo | Descrição |
|---|---|
| `x`, `y` | posição em px CSS |
| `vx`, `vy` | velocidade atual |
| `cx`, `cy` | velocidade de cruzeiro (para onde o amortecimento converge) |
| `r`, `a` | raio e alfa fixos da partícula |

**Ciclo de vida**:
- Criada no `init` ou no aumento de área.
- Ao sair por uma borda, com margem de `r`, reentra pela borda oposta, mantendo a outra coordenada (FR-004).
- Removida quando a área diminui.

### BackgroundState (por seção)

| Estado | Entrada | Efeito |
|---|---|---|
| `static` | `prefers-reduced-motion: reduce`, ou antes do animator carregar | Pose SSR; canvas desenhado uma vez (ou vazio antes do JS) |
| `running` | motion OK e seção visível | Tweens tocando, ticker ativo (se houver partículas), listeners de ponteiro só com `finePointer` |
| `paused` | seção fora da tela | Tweens pausados, ticker removido; o estado das partículas é preservado |

**Transições**:
- `static → running`: o animator carrega, ou a preferência de movimento muda para `no-preference`.
- `running ⇄ paused`: o `IntersectionObserver` da seção dispara.
- `running/paused → static`: a preferência muda para `reduce` (o `matchMedia` reverte tudo).
- Desmontagem: o `useGSAP` reverte tudo e os observers e listeners são desconectados.
