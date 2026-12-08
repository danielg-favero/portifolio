# Guia de design, UX e acessibilidade

Este guia vale para toda mudança de interface do portfólio. Meta: **WCAG 2.2 AA**, mantendo a identidade (paleta roxa escura, Poppins, hexágono). Uma funcionalidade só está pronta quando passa no [checklist de PR](#checklist-de-pr).

Origem das decisões: [specs/001-ux-a11y-design-system](../specs/001-ux-a11y-design-system/) (`research.md`, `data-model.md`, `contracts/`).

---

## Princípios

1. **Acessível por padrão (WCAG 2.2 AA).** Todo controle funciona com teclado, tem foco visível, nome acessível no idioma da página e um único papel (link **ou** botão).
2. **Tokens antes de valores.** Cor, tipografia, espaçamento e movimento só por tokens deste guia. Valor novo entra primeiro aqui (e, se for cor, em `scripts/check-contrast.mjs`).
3. **Componentes padrão.** Reutilize `Action`, `Section`, `SectionTitle`, `Badge` etc. Componente novo entra no [catálogo](#componentes) com variantes, estados, teclado e regra de rótulo.
4. **Movimento opcional.** Nenhuma informação depende de animação; toda animação respeita `prefers-reduced-motion`.
5. **Textos do CMS.** Nenhuma string de interface no código. Todo texto, inclusive rótulos acessíveis, vem do Prismic (`ui_labels`, `homepage`, `page_header`).
6. **Gate de revisão.** `yarn lint`, `yarn check:contrast`, `yarn check:labels`, axe sem violações sérias e o checklist abaixo.

---

## Tokens

Definidos em `tailwind.config.js` (cores, tamanhos, durações) e `src/app/globals.css` (valores da escala tipográfica). `primary-*`/`neutral-*` continuam existindo como cores de marca e preenchimento, mas **nunca** como cor de texto ou ícone.

### Cores

| Token (classe) | Valor | Uso | Permitido sobre (contraste) |
|---|---|---|---|
| `surface-base` | `#0B0A14` | fundo de seções ímpares | — |
| `surface-alt` | `#0F0E1D` | seções pares, rodapé, menu mobile | — |
| `surface-raised` | `#181635` | cartões, InfoCard, SliderButton | — |
| `surface-strong` | `#29255A` | badges secundários | — |
| `content-primary` | `#FEFEFE` | texto principal | todas as superfícies (≥ 13.8) e `action-bg` (6.71) |
| `content-secondary` | `#9A94E0` | datas, cargos, ícones, "ler mais", setas | base 7.20 · alt 6.98 · raised 6.38 · strong 5.10 |
| `content-accent` | `#A57CFF` | links de navegação, destaque | base 6.49 · alt 6.29 · raised 5.75 · strong 4.60 |
| `content-display` | `#6A26FC` | **apenas** o h1 do Hero (texto grande) | **somente** `surface-base` (3.09) |
| `action-bg` | `#6219FF` | botões primários/hexagonais, badge primário | texto `action-fg` 6.71 |
| `action-hover` | `#6A26FC` | hover | texto 6.32 |
| `action-active` | `#423B9C` | pressionado | texto 8.91 |
| `action-fg` | `#FEFEFE` | texto/ícone sobre `action-*` | — |
| `focus` | `#B392FF` | anel de foco | base 7.93 · alt 7.70 · raised 7.03 |
| `decor-rail` / `decor-railActive` | `#29255A` / `#6219FF` | trilho da linha do tempo (decorativo) | não informativo |

Mínimos: texto normal ≥ 4.5:1; texto grande (≥ 24 px, ou ≥ 18.66 px em negrito), ícones e indicadores ≥ 3:1. `yarn check:contrast` falha se algum par aprovado ficar abaixo.

### Tipografia

Tamanhos em `rem` (acompanham a fonte configurada no navegador) e sobem no breakpoint `lg`. Não use `text-xs`, `text-sm`, `text-[8px]` etc.

| Classe | Mobile | ≥ lg | Uso |
|---|---|---|---|
| `text-caption` | 0.75rem | 0.875rem | badges, metadados — **mínimo absoluto (12 px)** |
| `text-body-sm` | 0.875rem | 1rem | texto de cartão, datas |
| `text-body` | 1rem | 1.125rem | parágrafos |
| `text-title-sm` | 1.25rem | 1.5rem | h3/h4 de cartões |
| `text-title` | 1.5rem | 1.875rem | h2 de seção |
| `text-display` | 2rem | 3.75rem | h1 |

Pesos: 300 (`font-light`, corpo), 400, 500 (`font-medium`, títulos e links), 600 (`font-semibold`, h1). Poppins só via `next/font` (no root layout).

### Espaçamento, raio, sombra

- Espaçamento: escala de 4 px do Tailwind. Padrões: seção `py-20 px-4` com conteúdo em `max-w-7xl`; pilhas `gap-2` / `gap-4` / `gap-8`; título de seção `mb-20 lg:mb-32`.
- Raio: `rounded-sm`/`rounded` (botões), `rounded-lg` (ícone, slider), `rounded-full` (badges). Cartões sem raio.
- Sombra: não usada; profundidade vem das superfícies (`surface-*`).

### Movimento

- Durações: `duration-fast` (150 ms) e `duration-base` (300 ms), `ease-out`.
- Escala de hover/pressão (`hover:scale-105`, `active:scale-95`), transições e `scroll-smooth` **sempre** com `motion-safe:`.
- Fade-in desloca no máximo 24 px.
- `globals.css` zera animações e transições com `prefers-reduced-motion: reduce`.

---

## Componentes

Todo componente interativo herda o anel de `:focus-visible` (2 px `focus`, offset 2 px) definido em `globals.css`. Não remova `outline` sem substituto.

### Action (primitiva) — `src/components/Action`

- **Propósito**: o único controle interativo. Com `field` (Prismic) ou `href` renderiza `<a>`; sem destino, `<button type="button">`. **Nunca** um dentro do outro.
- **Variantes**: `primary` (Button), `hexagon` (HexagonButton), `icon` (LinkButton e botões de ícone), `slider` (SliderButton), `nav` (HeaderLink).
- **Estados**: hover (`action-hover` ou `content-accent`), foco (anel), pressionado (`action-active`), desabilitado (50 % de opacidade, sem ponteiro). Escala só em `motion-safe`.
- **Teclado**: Enter (links e botões) e Espaço (botões).
- **Rótulo**: texto visível; se só ícone, `label` (do Prismic) é obrigatório e o ícone fica `aria-hidden`.
- **Links externos**: `target="_blank"` e `rel="noopener noreferrer"` automáticos para links Web/Media do Prismic, `http(s)://` ou `external`; o nome acessível termina com `ui_labels.opens_in_new_tab`; nas variantes com texto (`primary`, `nav`) aparece um ícone de saída.
- **Hexágono**: o `clip-path` fica no `<span>` interno, porque recortaria o anel de foco.
- ✅ Use os wrappers (`Button`, `HexagonButton`, `LinkButton`, `SliderButton`). ❌ Não escreva `<button>`/`<a>` estilizados à mão, nem `role="link"`.

### Header / Nav — `src/components/Header`

- Desktop (≥ lg): `<nav aria-label={nav_label}>` com `<ul>` de links `nav`.
- Mobile (< lg): botão com `aria-expanded`, `aria-controls="mobile-nav"` e rótulo `nav_open`/`nav_close`; painel `invisible` quando fechado (fora da ordem de tabulação).
- Teclado: abrir leva o foco ao 1º link; Tab/Shift+Tab circulam entre botão e links; Esc fecha e devolve o foco ao botão; escolher um link fecha o menu e foca a seção destino.

### LanguageSwitcher — `src/components/LanguageSwitcher`

- `<nav aria-label={language_label}>` com `<ul>`. Ativo: `aria-current="true"`, sublinhado e `content-primary` (sublinhado só como indicador de idioma atual; links não sublinham em hover/foco); inativos em `content-secondary`.
- Cada link tem `lang`/`hrefLang` do destino e mostra o nome nativo (`language_name` do `ui_labels` daquele idioma). Bandeira `aria-hidden`. Alvos ≥ 44×44 px.

### SkipLink

- `<a href="#main-content">` com `skip_to_content`; primeiro elemento focável; aparece ao receber foco.

### SectionBackground — `src/components/SectionBackground`

- Fundo decorativo animado (brilhos, formas, partículas). Ligado pela prop `background` da `Section`, que o põe como filho direto do `<section>` e aplica `relative isolate`. Não acrescente `overflow-hidden` à seção (a raiz do fundo já recorta, com `overflow: clip`).
- Presets: `hero` (completo, zona calma), `about` e `experience` (completo e atenuado), `projects` e `media` (só formas). Formas: triângulo, círculo e hexágono, nos estilos preenchido, contornado e tracejado.
- Ajustes visuais só em `presets.ts`, dentro dos limites de `specs/002-hero-background-animation/data-model.md`. Mudou intensidade ou opacidade máxima? Atualize `scripts/check-contrast.mjs` e rode `yarn check:contrast`.
- Partículas usam um canvas do tamanho da viewport, `sticky` dentro da seção; seções altas não criam canvas gigante.

### Section / SectionTitle

- `Section` exige `id` (âncora estável em inglês: `hero`, `about`, `experience`, `projects`, `media`) e `titleId`; renderiza `<section aria-labelledby tabIndex={-1}>` com `scroll-mt-8`.
- `SectionTitle` exige `id` (= `titleId`) e renderiza o `h2`; o hexágono é `aria-hidden`.

### FadeIn

- Renderiza `<div>` (nunca cria landmark). Conteúdo visível no HTML do servidor; só esconde/revela no cliente, com movimento permitido e abaixo da dobra.

### Hero / Typewriter

- O título é o único `h1` (`content-display`).
- Descrição: texto completo em `VisuallyHidden`; parte animada e cursor `aria-hidden`; sem botão de pausa (decisão do dono, ver Exceções). Sem JavaScript ou com movimento reduzido: descrições estáticas separadas por " · ".
- Sociais: `HexagonButton` com nome `social_{linkedin,github,mail}` + `opens_in_new_tab`, em `<ul>`.
- Fundo animado: `background="hero"` na `Section` (ver SectionBackground).

### About / InfoCard

- InfoCards em `<ul>`; ícone `aria-hidden`; texto via `RichText`.
- Currículo: `Button` com ícone de download e `download_hint` em `VisuallyHidden`.

### ExperiencesCarroussel

- `<ol>` cronológica; período com `<time dateTime>` em `content-secondary`, formatado por `Intl.DateTimeFormat` no idioma da página (sem fim → `experience_present`); tags em `<ul>` de `Badge`; trilho e hexágono `aria-hidden`.

### ProjectsCarroussel / ProjectCard

- Carrossel: `<section aria-roledescription="carousel" aria-label={projects_carousel_label}>`; cada slide `role="group" aria-roledescription="slide"` com `project_position`; botões anterior/próximo em todas as larguras (ocultos se houver um só projeto), desabilitados nas pontas; região `aria-live="polite"` anuncia a posição depois que o carrossel se move; foco num slide fora da tela o traz para a vista (`watchFocus` do Embla); com movimento reduzido a transição é instantânea.
- Cartão: `<article>`; até 2 tags visíveis e botão `+N` (nome `show_more_tags`, `aria-expanded`) só quando N > 0; descrição longa com botão `read_more`/`read_less` (`aria-expanded`, `aria-controls`); links de ícone com `link_{github,website,paper,video}`; sem links, sem barra.

### OnTv (Mídia)

- Cada cartão é **um** link externo cujo nome é o título do post + `opens_in_new_tab`; thumbnail com alt do Prismic ou decorativa; tipo do post em `Badge`.

### Badge, Footer, Icon, VisuallyHidden, Loading

- `Badge`: não interativo (sem `hover:`), texto ≥ `text-caption`; variantes `primary`/`secondary`/`tertiary`, tamanhos `md`/`sm`.
- `Footer`: `<footer>` com `<p>`.
- `Icon`: `aria-hidden` e `focusable="false"` por padrão; tamanho por classe (`h-6 w-6` padrão), sem `style` inline.
- `VisuallyHidden`: texto só para leitor de tela (`sr-only`).
- `Loading`: `role="status"`, cores `action-bg`/`surface-strong`, texto `loading`, sem giro em movimento reduzido.

---

## Layout e responsividade

- Funcionar em **320 px** de largura e com **zoom de 200 %** sem rolagem horizontal, corte ou sobreposição. Larguras fluidas (`w-full max-w-md`), não larguras fixas em px.
- Hero usa `min-h-[100svh]` (não `h-screen`); elementos posicionados de forma absoluta só quando há altura de sobra.
- Alvos de toque/clique: mínimo 24×24 px, meta **44×44 px** (`min-h-[44px] min-w-[44px]`).
- Texto sempre selecionável (não use `select-none`).
- Ordem do DOM = ordem visual de leitura.

## Movimento

- Animação nunca é a única forma de ver um conteúdo.
- Animação contínua por mais de 5 s precisa de controle de pausa.
- Fundos decorativos animados: `aria-hidden`, `pointer-events: none`, cores por tokens, estáticos com movimento reduzido e pausados fora da tela, dissolvidos nas bordas da seção. Contraste garantido por construção: na Hero, máscara de zona calma atrás do conteúdo central; em seções com conteúdo em largura total, atenuação por camada e **sem o tom `content.accent`** (o tipo do preset recusa). `yarn check:contrast` cobre os pares compostos sobre `surface.base` e `surface.alt`.
- Com `prefers-reduced-motion: reduce`: sem fade-in, digitação, escala no hover, rolagem suave ou transição de carrossel.

## Textos e idiomas

- **Nenhum texto de interface no código**, em nenhum idioma. Fontes:
  - conteúdo das seções → slices do `homepage`;
  - menu → `page_header.links`;
  - título/descrição/imagem da página → `homepage` (`meta_title`, `meta_description`, `meta_image`);
  - rótulos de interface e acessibilidade → custom type singleton **`ui_labels`** (um documento por idioma).
- Server components recebem os rótulos por `getUiLabels(lang)` (`@/utils/getUiLabels`) ou pelo `context` da `SliceZone` (`SliceContext`); client components usam `useUiLabels()`.
- Placeholders: `formatLabel(template, { n, total })` substitui `{n}`/`{total}`. Os campos `project_position` (`{n}`, `{total}`) e `show_more_tags` (`{n}`) precisam mantê-los.
- `<html lang>`, `hrefLang` e `Intl` usam `toHtmlLang(lang)` (`pt-br` → `pt-BR`); é conversão de formato, não tradução.
- **Adicionar um rótulo**: crie o campo Key Text em `customtypes/ui_labels/index.json` (Slice Machine), envie o tipo, preencha em todos os idiomas e só então use no código. `yarn check:labels` passa a exigi-lo automaticamente.
- **Adicionar um idioma**: crie o idioma no Prismic e traduza `homepage`, `page_header` e `ui_labels`. Nenhuma mudança de código.

## Conteúdo editorial no Prismic

- **Texto alternativo**: obrigatório nas thumbnails de projetos e de mídia (o título ao lado não descreve a imagem). Descreva o que a imagem mostra, em até ~120 caracteres, sem "imagem de". Imagem sem alt é tratada como decorativa (`alt=""`).
- **Níveis de título**: título do Hero = Heading 1 (único na página); títulos de projetos, empresas e cartões = Heading 3; demais textos = parágrafo. Não use Heading 2 em campos de conteúdo (é o nível dos títulos de seção).
- **Comprimentos**: `meta_title` ≤ 60 caracteres; `meta_description` ≤ 155; título de projeto/post ≤ 70; descrições de projeto acima de 200 caracteres ganham "ler mais".
- **Tags**: separadas por vírgula (`React, Next.js, Prismic`).
- **Links**: links externos abrem em nova aba e são anunciados como tal; o link "Mídia" do menu aponta para `#media`. Âncoras válidas: `#about`, `#experience`, `#projects`, `#media`.
- **Campos ausentes**: projeto sem links não mostra a barra de links; experiência sem data de término mostra `experience_present`; post sem link não é exibido; rótulo vazio em `ui_labels` falha o `yarn check:labels` (e avisa no console em desenvolvimento).

## Exceções registradas

| Onde | Exceção | Justificativa |
|---|---|---|
| Typewriter do Hero sem pausa | A animação em loop não tem controle de pausa (WCAG 2.2.2 pede um) | Decisão do dono por estética. Mitigação: o texto completo fica em `VisuallyHidden`, a animação é `aria-hidden` e quem usa movimento reduzido vê texto estático. |
| Fundos animados das seções sem pausa (Hero, Sobre Mim, Experiência, Projetos, Na Mídia) | Animação decorativa contínua sem controle de pausa (WCAG 2.2.2 pede um) | Decisão do dono por estética (2026-12-08). Mitigação: fundo `aria-hidden` e sem informação; estático com movimento reduzido; cada seção pausa fora da tela; zona calma (Hero) e atenuação por camada (demais) garantem o contraste do conteúdo. |
| Botão `+N` das tags | Texto visível `+N`, nome acessível `show_more_tags` ("Mostrar mais N tecnologias") | O texto visível sozinho não é descritivo; o nome acessível contém o número exibido. |
| Link social de e-mail | `mailto:` também é marcado como externo (nova aba) | Mantém um único comportamento para os links sociais, como antes. |
| `Footer` | Texto de copyright fixo no código | É conteúdo do autor, não rótulo de interface; mover para o Prismic fica para uma próxima mudança de conteúdo. |
| `LanguageSwitcher` | Mapa de bandeiras (emoji) no código | Puramente decorativo (`aria-hidden`); o nome do idioma vem do Prismic. |

---

## Checklist de PR

Marque todos os itens antes de pedir revisão. Os FR referem-se a [spec.md](../specs/001-ux-a11y-design-system/spec.md).

**Comandos**

- [ ] `yarn lint` sem erros (inclui `jsx-a11y`).
- [ ] `yarn check:contrast` passa (FR-013).
- [ ] `yarn check:labels` passa em todos os idiomas (FR-029).
- [ ] `yarn build` passa.
- [ ] axe (`npx @axe-core/cli <url> --tags wcag2a,wcag2aa,wcag21aa,wcag22aa`) sem violações `critical`/`serious` em `/pt-br` e `/en-us`.

**Teclado e leitor de tela**

- [ ] Skip link é o primeiro foco e leva ao `<main>` (FR-001).
- [ ] Tudo alcançável e operável por teclado, na ordem visual (FR-002), com foco visível e não encoberto (FR-003).
- [ ] Menus/diálogos novos seguem o padrão do menu mobile: estado anunciado, foco preso, Esc fecha, foco devolvido (FR-004); navegação interna foca a seção destino (FR-005).
- [ ] Regiões nomeadas e uma `<section>` por seção com `aria-labelledby` (FR-006); um h1, h2 por seção, h3 em cartões (FR-007).
- [ ] Links levam a lugares, botões executam ações; nada aninhado; tudo via `Action` (FR-008).
- [ ] Controles só com ícone têm `label` do Prismic; ícones decorativos `aria-hidden` (FR-009).
- [ ] `lang` correto (FR-010); mudanças dinâmicas anunciadas sem repetição (FR-011); nenhum caractere residual (FR-012).

**Visual e layout**

- [ ] Só tokens semânticos de cor; pares novos adicionados a `check-contrast` (FR-013).
- [ ] Só a escala tipográfica; nada abaixo de `text-caption` (FR-014); tamanhos em rem (FR-015).
- [ ] Espaçamentos, raios e larguras da escala (FR-016).
- [ ] 320 px, zoom 200 % e espaçamento de texto aumentado sem rolagem horizontal (FR-017); texto selecionável (FR-018).
- [ ] Alvos ≥ 24×24 px, meta 44×44 (FR-019).

**Movimento**

- [ ] Animações desligadas com movimento reduzido (FR-020); conteúdo visível sem JavaScript (FR-021); textos animados com versão estática acessível e pausa (FR-022).

**Interação**

- [ ] Cada controle usa uma variante existente de `Action`, com todos os estados (FR-023).
- [ ] Links externos sinalizados visualmente e para leitor de tela (FR-024).
- [ ] Expandir/recolher com rótulo textual e `aria-expanded` (FR-025); nada só no hover (FR-026).
- [ ] Carrosséis operáveis por toque, teclado e mouse, com posição anunciada (FR-027); carregamento na paleta e localizado (FR-028).

**Conteúdo e idioma**

- [ ] Nenhuma string de interface no código; rótulos novos em `ui_labels` em todos os idiomas (FR-029).
- [ ] Âncoras novas em inglês, estáveis (FR-030).
- [ ] Regras editoriais seguidas e comportamento com campo ausente definido (FR-031).
- [ ] Guia atualizado se a mudança cria token, componente, variante ou exceção (FR-032–FR-034).
