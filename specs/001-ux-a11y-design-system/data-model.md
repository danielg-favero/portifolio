# Data Model: Revisão e padronização de UX, design e acessibilidade

Não há persistência. As "entidades" são os artefatos de design que o guia documenta e o código consome.

## 1. Design Token

| Campo | Descrição |
|---|---|
| `name` | nome semântico (`content.secondary`, `space.section`) |
| `category` | `color` · `fontSize` · `fontWeight` · `space` · `radius` · `shadow` · `motion` |
| `value` | valor bruto (hex, rem, ms + easing) |
| `allowedOn` | (cores de conteúdo) superfícies permitidas |
| `contrast` | (cores) razão medida contra cada `allowedOn` |

**Validação**: texto normal ≥ 4.5:1; texto grande (≥ 24 px ou ≥ 18.66 px bold), ícones e indicadores ≥ 3:1. `scripts/check-contrast.mjs` falha se algum par declarado ficar abaixo.

### Cores

| Token | Valor | Uso | Permitido sobre (contraste) |
|---|---|---|---|
| `surface.base` | `#0B0A14` (primary-100) | fundo de seções ímpares | — |
| `surface.alt` | `#0F0E1D` (primary-95) | seções pares, rodapé, menu mobile | — |
| `surface.raised` | `#181635` (primary-80) | cartões, InfoCard, SliderButton | — |
| `surface.strong` | `#29255A` (primary-70) | badges secundários | — |
| `content.primary` | `#FEFEFE` | texto principal | todas (≥ 13.8) e `action.bg` (6.71) |
| `content.secondary` | `#9A94E0` (novo) | datas, cargos, ícones, "ler mais", setas | base 7.20 · alt 6.98 · raised 6.38 · strong 5.10 |
| `content.accent` | `#A57CFF` (novo) | links de navegação, texto de destaque | base 6.49 · alt 6.29 · raised 5.75 · strong 4.60 |
| `content.display` | `#6A26FC` (primary-60) | **apenas** h1 do Hero (texto grande) | base 3.09 |
| `action.bg` | `#6219FF` (primary-50) | botões primários/hexagonais, badge primário | texto `content.primary` 6.71 |
| `action.hover` | `#6A26FC` (primary-60) | hover | texto 6.0+ |
| `action.active` | `#423B9C` (primary-40) | pressionado | texto 8.9 |
| `focus` | `#B392FF` (novo) | anel de foco | base 7.93 · raised 7.03 |
| `decor.rail` / `decor.railActive` | primary-70 / primary-50 | linha do tempo (decorativo) | não informativo |

### Tipografia (rem, respeitam a fonte do usuário)

| Token | Mobile | ≥ lg | Uso |
|---|---|---|---|
| `caption` | 0.75 | 0.875 | badges, metadados (mínimo absoluto) |
| `body-sm` | 0.875 | 1 | texto de cartão |
| `body` | 1 | 1.125 | parágrafos |
| `title-sm` | 1.25 | 1.5 | h3 de cartões |
| `title` | 1.5 | 1.875 | h2 de seção |
| `display` | 2 | 3.75 | h1 |

Pesos: 300 (corpo), 400, 500 (títulos/links), 600 (h1). Poppins via `next/font` apenas.

### Espaçamento, raio, movimento

- `space`: escala 4 px do Tailwind; tokens nomeados `section-y` (`py-20`), `stack-sm` (gap 2), `stack-md` (gap 4), `stack-lg` (gap 8), `title-gap` (`mb-20 lg:mb-32`).
- `radius`: `sm` (rounded – botões), `lg` (link-ícone, slider), `full` (badges); cartões sem raio (identidade atual).
- `motion`: `fast 150ms`, `base 300ms ease-out`; escala de hover `1.05` só em `motion-safe`; fade-in deslocamento máx. 24 px (hoje 50% da altura).
- Alvos: mínimo 24×24 px, meta 44×44 px.

## 2. Componente padrão

| Campo | Descrição |
|---|---|
| `name` | nome exportado |
| `purpose` | quando usar / não usar |
| `variants` | variações visuais permitidas |
| `states` | normal · hover · focus-visible · active · disabled (+ expanded/pressed/current quando aplicável) |
| `semantics` | elemento/papel renderizado |
| `keyboard` | teclas suportadas |
| `labelRule` | origem do nome acessível (texto visível ou campo de `ui_labels` no Prismic) |

Relação: cada componente consome ≥ 1 token; cada instância no site corresponde a exatamente uma variante. Catálogo completo em [contracts/components.md](./contracts/components.md).

### Transições de estado

- **MobileMenu**: `closed → open` (clique/Enter/Espaço no botão; foco → 1º link) · `open → closed` (Esc, clique no botão, escolha de link; foco → botão ou seção).
- **Disclosure** (descrição do projeto, tags ocultas): `collapsed ↔ expanded`, refletido em `aria-expanded`.
- **Typewriter**: `playing ↔ paused` (botão, `aria-pressed`); `static` quando reduced motion.
- **Carousel**: `index ∈ [0, total-1]`; `prev.disabled = index==0`, `next.disabled = !canScrollNext`; cada mudança atualiza a live region.
- **FadeIn**: `visible` (SSR/sem JS/reduced motion) · `pending → visible` (cliente com movimento permitido, abaixo da dobra).

## 3. Rótulos de interface (`ui_labels`, Prismic)

Custom type singleton localizado: um documento por idioma do repositório, campos Key Text (lista em [contracts/prismic-ui-labels.md](./contracts/prismic-ui-labels.md)). Não há textos de interface no código.

**Validação**: todo idioma do repositório tem `ui_labels` publicado; nenhum campo vazio; campos com placeholder (`project_position`, `show_more_tags`) contêm os placeholders esperados (`{n}`, `{total}`). Verificado por `scripts/check-prismic-labels.mjs`.

**Relações**: `ui_labels` (por idioma) ↔ `homepage` e `page_header` do mesmo idioma; o seletor de idioma lê `language_name` de todos os documentos `ui_labels`.

## 4. Guideline e checklist de revisão

- **Guideline**: `id`, `area` (a11y · ux · visual · motion · idioma/conteúdo do CMS), `rule`, `rationale`, `verification` (como checar).
- **Checklist de PR**: lista de `guideline.id` obrigatórios; uma feature está pronta quando todos estão marcados. Vive em `docs/design-guidelines.md`.
