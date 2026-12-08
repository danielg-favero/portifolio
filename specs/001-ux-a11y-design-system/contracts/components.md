# UI Contract: componentes

Contrato observável de cada componente (o que o DOM, o teclado e o leitor de tela devem expor). Tokens em [data-model.md](../data-model.md). `labels.*` são campos do documento Prismic `ui_labels` do idioma atual ([prismic-ui-labels.md](./prismic-ui-labels.md)); nenhum texto de interface fica no código. Todos os componentes interativos herdam o anel de `:focus-visible` (token `focus`) e alvo mínimo de 24×24 px (meta 44×44).

## Layout raiz (`app/[lang]/layout.tsx`)

- `<html lang="pt-BR" | "en-US">`; `motion-safe:scroll-smooth` no `<html>`.
- Ordem: `SkipLink` → `LanguageSwitcher` → `<header>` com `<nav>` → `<main id="main-content" tabIndex={-1}>` → `<footer>`.
- Metadados: `meta_title`/`meta_description`/`meta_image` do documento `homepage` do idioma (campos já existentes) + `alternates.languages` a partir de `alternate_languages`.
- Busca o `ui_labels` do idioma e o disponibiliza via `UiLabelsProvider` para componentes cliente (incluindo `loading.tsx`, que renderiza dentro do layout).
- Texto selecionável (sem `select-none`).

## SkipLink

- `<a href="#main-content">` com `labels.skip_to_content`; visualmente oculto até receber foco; primeiro elemento focável.

## Action (primitiva) e wrappers

| Entrada | Renderiza |
|---|---|
| `field` (Prismic) ou `href` | `<a>` (via `PrismicNextLink`), **nunca** contendo `<button>` |
| sem destino | `<button type="button">` |

- Variantes: `primary` (Button), `hexagon` (HexagonButton), `icon` (LinkButton), `slider` (SliderButton), `nav` (HeaderLink).
- Estados: hover → `action.hover`; active → `action.active`; `disabled` → opacidade 50%, `aria-disabled`/`disabled`, sem hover; escalas só em `motion-safe`.
- Externo (`target="_blank"`): `rel="noopener noreferrer"`; nome acessível termina com `labels.opens_in_new_tab`; com texto visível → ícone de saída `aria-hidden`.
- Só ícone: `label` obrigatório (tipagem exige `label` quando `children` não é texto); o ícone fica `aria-hidden`.
- Hexagon: anel de foco desenhado por wrapper (clip-path recorta outline).

## Header / Nav

- Desktop: `<nav aria-label={labels.nav_label}>` com lista `<ul>` de links `nav` em `content.accent`.
- Mobile: botão `aria-expanded`, `aria-controls="mobile-nav"`, rótulo `labels.nav_open`/`labels.nav_close`; painel `id="mobile-nav"` `invisible` quando fechado.
- Teclado: Enter/Espaço abrem; foco vai ao 1º link; Tab/Shift+Tab circulam entre botão e links; Esc fecha e devolve foco ao botão; escolher link fecha e foca a seção destino.

## LanguageSwitcher

- `<nav aria-label={labels.language_label}>` com `<ul>`; idioma ativo com `aria-current="true"` e destaque visual (não só peso de fonte); cada link tem `lang`/`hrefLang` do destino e nome no próprio idioma vindo de `labels.language_name` do documento `ui_labels` de cada idioma; bandeira `aria-hidden`; alvos ≥ 44×44.

## Section / SectionTitle

- `<section id={stableId} aria-labelledby={titleId} tabIndex={-1} class="scroll-mt-*">`; `SectionTitle` = `<h2 id={titleId}>`; hexágono decorativo `aria-hidden`.
- ids: `about`, `experience`, `projects`, `media`.

## FadeIn

- Renderiza `<div>`; conteúdo visível no HTML inicial; oculta/revela apenas no cliente com `prefers-reduced-motion: no-preference`; nunca cria landmark.

## Hero / Typewriter

- Título = único `<h1>` (`content.display`).
- Descrição: `<p>` com `<VisuallyHidden>` contendo todas as descrições; parte animada e cursor `aria-hidden`; sem botão de pausa (removido a pedido do dono); reduced motion → texto estático.
- Sociais: `Action variant="hexagon"` link externo, nome = `labels.social_{linkedin,github,mail}` + `labels.opens_in_new_tab`.

## About

- `InfoCard`: ícone `aria-hidden`, texto via RichText; cards em `<ul>`.
- Currículo: `Action variant="primary"` com ícone de download `aria-hidden`; nome inclui `labels.download_hint` se abrir arquivo em nova aba.

## ExperiencesCarroussel

- Lista `<ol>` cronológica; cada item: período em `<p>` com `<time dateTime>` (`content.secondary`), empresa (h3), cargo, descrição, tags (`<ul>` de Badge).
- Datas: formatadas a partir do código de idioma do documento Prismic (`Intl.DateTimeFormat(htmlLang, { month: 'short', year: 'numeric' })`, sem strings locais); sem fim → `labels.experience_present`.
- Trilho/hexágono decorativos `aria-hidden`. Sem caracteres residuais.

## ProjectsCarroussel

- `<section aria-roledescription="carousel" aria-label={labels.projects_carousel_label}>`.
- Slide: `role="group" aria-roledescription="slide" aria-label={labels.project_position}`.
- Controles anterior/próximo visíveis em todas as larguras, `slider` variant, rótulos `labels.previous_project/next_project`, desabilitados nas pontas.
- Live region `aria-live="polite"` com `labels.project_position` após cada `select`.
- Foco dentro de slide fora da tela → carrossel rola até ele.

## ProjectCard

- `<article>`; imagem com alt do Prismic (ou `""`); título h3.
- Tags: até 2 visíveis; se `hidden.length > 0`, botão `"+{n}"` com nome `labels.show_more_tags`, `aria-expanded`, revela as demais inline; `n` exato (sem perder a última tag); sem `+0`.
- Descrição longa: botão textual `labels.read_more`/`labels.read_less` com `aria-expanded` + `aria-controls`.
- Links: `icon` variant, nomes `labels.link_{github,website,paper,video}` + nova aba; nenhum link → sem barra vazia.

## OnTv (Mídia)

- Cartão inteiro é um único link externo; título visível compõe o nome; thumbnail com alt ou `""`; Badge do tipo como texto.

## Badge / InfoCard / Footer / Icon

- Badge: texto ≥ `caption` (12 px); sem `hover:` (não é interativo).
- Footer: `<footer>` com `<p>`.
- Icon: `aria-hidden="true"` e `focusable="false"` por padrão; tamanho por token, não `style` inline fixo.

## Loading

- `role="status"`, cores `action.bg`/`surface.strong`, texto `labels.loading`, animação parada em reduced motion.
