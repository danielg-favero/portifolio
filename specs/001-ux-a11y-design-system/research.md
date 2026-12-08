# Research: Revisão e padronização de UX, design e acessibilidade

Todas as incógnitas do Technical Context foram resolvidas abaixo. Contrastes calculados pela fórmula de luminância relativa WCAG 2.x.

## R1. Contraste da paleta atual e tons de correção

Contraste medido (texto × fundo):

| Cor (uso atual) | sobre 100 `#0B0A14` | 95 `#0F0E1D` | 80 `#181635` | 70 `#29255A` |
|---|---|---|---|---|
| neutral-100 `#FEFEFE` (texto) | 19.50 | 18.91 | 17.28 | 13.82 |
| primary-60 `#6A26FC` (h1, links do header) | 3.09 | 2.99 | 2.74 | 2.19 |
| primary-50 `#6219FF` | 2.91 | 2.82 | 2.57 | 2.06 |
| primary-40 `#423B9C` (datas, ícones de link, botão menu) | **2.19** | **2.12** | **1.94** | **1.55** |
| primary-30 `#605AA0` (cargo, "+/-", setas do carrossel) | **3.25** | **3.15** | **2.88** | **2.30** |
| branco sobre primary-50 (botões) | — | — | — | 6.71 ✅ |

- **Decision**: manter todos os tons existentes como **cores de marca/preenchimento** e adicionar dois tons só para conteúdo:
  - `lavender` **`#9A94E0`** → texto/ícone secundário (7.20 / 6.98 / 6.38 / 5.10). Substitui primary-30/40 quando usados como texto ou ícone.
  - `violet` **`#A57CFF`** → texto de destaque/links (6.49 / 6.29 / 5.75 / 4.60). Substitui primary-60 em texto de tamanho normal (links do header).
  - Anel de foco **`#B392FF`** (7.93 sobre 100, 7.03 sobre 80).
  - `h1` do Hero continua `primary-60` (texto grande, 3.09 sobre `surface-base`): permitido **somente** sobre `surface-base`, regra registrada no guia.
- **Rationale**: preserva a identidade (mesma matiz, mais luminosa) e passa AA em todas as superfícies escuras usadas. Primary-30/40 continuam válidos para elementos decorativos (trilho da linha do tempo, fundos).
- **Alternatives**: escurecer fundos (afeta a identidade toda); usar branco para tudo (perde hierarquia visual).

## R2. Tokens semânticos no Tailwind

- **Decision**: manter `theme.colors.primary.*`/`neutral.*` e acrescentar aliases semânticos em `theme.colors`: `surface.{base,alt,raised,strong}`, `content.{primary,secondary,accent,inverse}`, `action.{bg,hover,active,fg}`, `focus`. Componentes novos/refatorados usam **apenas** tokens semânticos.
- **Rationale**: `theme.colors` hoje substitui toda a paleta padrão (por isso `text-gray-200`/`fill-purple-600` do loader não geram CSS). Aliases permitem trocar valores sem tocar componentes e dão ao guia uma tabela verificável.
- **Alternatives**: CSS custom properties + Tailwind (`rgb(var(--x))`) — útil só com múltiplos temas, fora de escopo.

## R3. Escala tipográfica e tamanho de fonte do usuário

- **Decision**: remover de `globals.css` o bloco `@media (min-width:1024px){ * { font-size: calc(0.8*1rem) } }` e o `@import` do Google Fonts (Poppins já vem de `next/font`, com pesos 300–600). Definir escala nomeada em `fontSize` (`caption 0.75rem`, `body-sm 0.875rem`, `body 1rem`, `body-lg 1.125rem`, `title-sm 1.25rem`, `title 1.5rem/1.875rem`, `display 2rem/3.75rem`) sempre em rem. Mínimo de 12 px (`caption`); badge `sm` (hoje 8 px) passa a `caption`.
- **Rationale**: aplicar `font-size` em `*` com rem fixa ignora a herança e encolhe todo texto 20% no desktop; remover o `@import` elimina carga duplicada de fonte bloqueante.
- **Alternatives**: `html { font-size: 80% }` (ainda desrespeita preferência do usuário).

## R4. `<html lang>` e metadados por idioma

- **Decision**: mover o root layout para `src/app/[lang]/layout.tsx` (suportado pelo App Router; documentação de i18n do Next 14.2: "The root layout can also be nested in the new folder (e.g. `app/[lang]/layout.js`)") com `<html lang={toHtmlLang(params.lang)}>` (`pt-br`→`pt-BR`, `en-us`→`en-US`), `generateStaticParams` e `generateMetadata` a partir dos campos `meta_title`/`meta_description`/`meta_image` do `homepage` do idioma (já existem no custom type, hoje sem uso) e `alternates.languages` de `alternate_languages`. `loading.tsx` também vai para `[lang]/`. Rotas `app/api/*` não dependem de layout.
- **Alternatives**: setar `document.documentElement.lang` no cliente (incorreto no HTML inicial, ruim para leitor de tela e SEO).

## R5. Primitiva de ação (link × botão)

- **Decision**: criar `src/components/Action` que recebe `field?`/`href?` → renderiza `PrismicNextLink` (ou `<a>`) estilizado; sem destino → `<button type="button">`. Variantes via função `actionStyles({ variant, size })` com `cn`. `Button`, `HexagonButton`, `LinkButton`, `SliderButton` viram wrappers finos (mesmos nomes de export).
- **Rationale**: elimina `<a><button>` (controle aninhado, violação axe `nested-interactive`), corrige o `if (!field) hexagonButtonContent;` sem `return` e remove `role="link"` em `<button>`. Um único lugar define estados hover/focus/active/disabled.
- Links externos (`target="_blank"`) recebem automaticamente `rel="noopener noreferrer"` e o sufixo acessível "(abre em nova aba)" / "(opens in a new tab)"; links com texto exibem ícone de saída `aria-hidden`.

## R6. Indicador de foco

- **Decision**: em `globals.css` (`@layer base`): `:focus-visible { outline: 2px solid theme(colors.focus); outline-offset: 2px; }` e remover qualquer `outline-none` sem substituto. Hexágonos (clip-path corta outline) usam wrapper com `focus-within` desenhando o anel fora do clip.
- **Rationale**: WCAG 2.4.7 / 2.4.11 / 2.4.13 (2.2); `clip-path` recorta `outline`, por isso o wrapper.

## R7. Menu mobile

- **Decision**: padrão *disclosure*: botão com `aria-expanded` + `aria-controls`; painel `<nav aria-label>` com `invisible` (visibility hidden, removido da ordem de tabulação) quando fechado e transição de opacidade só em `motion-safe`; ao abrir, foco no primeiro link, `useFocusTrap` mantém Tab dentro de [botão + links], Esc fecha e devolve foco ao botão; clicar num link fecha e o foco vai para a seção (ver R10). `body` sem scroll enquanto aberto.
- **Alternatives**: atributo `inert` — React 18.2 não tipa/serializa `inert` corretamente; `visibility` resolve sem hack.

## R8. Movimento: FadeIn, typewriter, hover

- **Decision**:
  - `FadeIn` passa a renderizar `<div>` (hoje cria `<section>` aninhado). Estado inicial **visível** no HTML do servidor; no cliente, se `prefers-reduced-motion: no-preference` e o elemento estiver abaixo da dobra, aplica a classe oculta e revela no `IntersectionObserver`. Sem JS ou com movimento reduzido → sempre visível.
  - Typewriter: texto completo em `<VisuallyHidden>`; parte animada `aria-hidden`; botão pausar/retomar (`aria-pressed`, rótulo localizado) satisfaz WCAG 2.2.2 (animação contínua > 5 s); com `prefers-reduced-motion: reduce` renderiza as descrições estáticas separadas por " · ", sem cursor piscante.
  - Escalas de hover/active (`hover:scale-105`, `active:scale-95`) e `scroll-smooth` só com `motion-safe:`. `scroll-smooth` vai para `<html>` (no `<body>` não tem efeito).
- **Rationale**: WCAG 2.2.2, 2.3.3; conteúdo não depende de JS para aparecer (FR-021).

## R9. Carrossel de projetos (Embla 8.6)

- **Decision**: Embla 8.x não traz plugin de acessibilidade nas docs da versão 8.6, então a semântica é manual: container `<section aria-roledescription="carousel" aria-label>`; cada slide `role="group" aria-roledescription="slide" aria-label="{n} de {total}"`; botões anterior/próximo visíveis em **todas** as larguras (hoje `hidden lg:flex`), desabilitados anunciados; live region `aria-live="polite"` com "Projeto n de total" atualizada no evento `select`; com `motion-reduce` usar `duration` mínima. Para foco em slides fora da área visível, ouvir `focusin` nos slides e chamar `emblaApi.scrollTo(index)` (verificar na implementação se a opção nativa `watchFocus` existe na 8.6 e preferi-la).
- **Alternatives**: trocar por lista com scroll-snap nativo (menos JS, mas muda a interação de arrastar com roda que o dono escolheu).

## R10. Âncoras e navegação interna

- **Decision**: ids estáveis em inglês: `about`, `experience`, `projects`, `media` (hoje `midia`). Cada `Section` recebe `aria-labelledby` apontando para o `h2` do `SectionTitle`, `scroll-margin-top` e `tabIndex={-1}` para receber foco ao navegar pelo menu. **Ação de conteúdo**: atualizar o link interno "Mídia" no custom type `page_header` do Prismic para `#media` nos dois idiomas.

## R11. Textos de interface vêm do Prismic (sem i18n local)

- **Decision**: não haverá i18n no código. Idiomas e traduções vêm só do Prismic. Novo custom type singleton `ui_labels` (Key Text, um documento por idioma) com todos os rótulos de interface/acessibilidade listados em [contracts/prismic-ui-labels.md](./contracts/prismic-ui-labels.md). `[lang]/layout.tsx` busca o documento do idioma e o expõe por `UiLabelsProvider`/`useUiLabels()`; o seletor de idioma busca `ui_labels` com `lang: "*"` para mostrar o nome nativo de cada idioma. Placeholders `{n}`/`{total}` resolvidos por `formatLabel`. Datas: `Intl.DateTimeFormat` com o código de idioma do Prismic (sem strings locais); sem `end_date` → campo `experience_present`. Removem-se os objetos `translations` de `MobileHeader` e `ProjectsCarroussel`, `localeLabels` e "Change language to" do `LanguageSwitcher`, "Ao Momento" e "Loading...".
- **Campos vazios**: Prismic não obriga preenchimento; `scripts/check-prismic-labels.mjs` (em `prebuild`) falha o build se algum idioma não tiver `ui_labels` publicado e completo.
- **Rationale**: o dono edita todos os textos num só lugar, junto com o conteúdo; adicionar idioma não exige código.
- **Alternatives**: dicionário local (descartado pelo dono); campos extras no `page_header` (mistura navegação com rótulos gerais e cresce sem organização).

## R12. Princípios para a constituição

Proposta a ratificar com `/speckit-constitution` (FR-033):

1. **Acessível por padrão (WCAG 2.2 AA)** — todo controle operável por teclado com foco visível, nome acessível localizado e papel único; contraste verificado por token.
2. **Tokens antes de valores** — cores, tipografia, espaçamento e movimento só via tokens semânticos do guia; valor novo exige entrada no guia e par de contraste aprovado.
3. **Componentes padrão** — reutilizar `Action`, `Section`, `SectionTitle`, `Badge` etc.; um novo componente entra no catálogo com variantes, estados e contrato de teclado.
4. **Movimento opcional** — nenhuma informação depende de animação; toda animação respeita `prefers-reduced-motion`.
5. **Textos do CMS** — nenhuma string de interface no código; todo texto (incluindo rótulos acessíveis) vem de documentos localizados do Prismic (`ui_labels`, `homepage`, `page_header`); `lang` correto.
6. **Gate de revisão** — toda feature passa pelo checklist de `docs/design-guidelines.md`, `next lint`, axe sem violações sérias e `scripts/check-contrast.mjs`.

## R13. Ferramentas de verificação

- **Decision**: sem novas dependências de runtime. Usar `npx @axe-core/cli` e `npx lighthouse` contra `next start`; `next lint` (jsx-a11y já incluso em `next/core-web-vitals`); `scripts/check-contrast.mjs` (Node puro, lê os pares declarados e falha abaixo do mínimo) e `scripts/check-prismic-labels.mjs` (completude de `ui_labels` por idioma). Reavaliar Playwright + `@axe-core/playwright` se o projeto adotar testes E2E.
- **Rationale**: o projeto não tem suíte de testes; ferramentas via `npx` cobrem SC-001/SC-002 sem custo de manutenção.

## R14. Imagens e conteúdo editorial

- **Decision**: `prismic/Image` deixa `PrismicNextImage` usar `field.alt` (hoje o wrapper omite `alt` e passa `fallback`); imagem sem alt → `alt=""` (decorativa) e o guia exige alt para thumbnails de projeto/mídia, já que o título adjacente não descreve a imagem. `RichText` mapeia `heading2`/`heading4` na escala e o guia restringe níveis por campo (título do Hero = h1; títulos de cartões = h3).
