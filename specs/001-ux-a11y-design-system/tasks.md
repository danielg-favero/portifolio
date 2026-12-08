---

description: "Task list for 001-ux-a11y-design-system"
---

# Tasks: Revisão e padronização de UX, design e acessibilidade

**Input**: Design documents from `specs/001-ux-a11y-design-system/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/components.md, contracts/prismic-ui-labels.md, quickstart.md

**Tests**: A spec não pede testes automatizados e o projeto não tem suíte de testes. A validação usa `yarn lint`, `scripts/check-contrast.mjs`, `scripts/check-prismic-labels.mjs`, axe/Lighthouse via `npx` e o roteiro manual de [quickstart.md](./quickstart.md) (seção indicada em cada checkpoint).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Regras globais para toda task** (de research.md e contracts/):

- **Sem i18n local**: nenhuma string de interface no código. Todo texto vem do Prismic (`ui_labels`, `homepage`, `page_header`). Server components leem `labels` via `getUiLabels(lang)` ou `context` da `SliceZone`; client components usam `useUiLabels()`.
- Cores só por tokens semânticos (`surface.*`, `content.*`, `action.*`, `focus`) definidos em data-model.md; nunca `primary-30`/`primary-40` como texto ou ícone.
- Escalas/transform de hover e transições só com `motion-safe:`.
- Nenhum `<button>` dentro de `<a>`; controles interativos usam `Action` (ou wrappers).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US6, see spec.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Modelo de conteúdo no Prismic e scripts de verificação

- [X] T001 Create Prismic singleton custom type `ui_labels` in customtypes/ui_labels/index.json with tabs Geral, Acessibilidade, Navegação, Hero, Sobre, Experiência, Projetos and one `Text` (Key Text) field per API ID listed in specs/001-ux-a11y-design-system/contracts/prismic-ui-labels.md (`language_name`, `language_label`, `loading`, `skip_to_content`, `opens_in_new_tab`, `nav_label`, `nav_open`, `nav_close`, `pause_animation`, `resume_animation`, `social_linkedin`, `social_github`, `social_mail`, `download_hint`, `experience_present`, `projects_carousel_label`, `previous_project`, `next_project`, `project_position`, `read_more`, `read_less`, `show_more_tags`, `link_github`, `link_website`, `link_paper`, `link_video`), following the JSON shape of customtypes/page_header/index.json (`"repeatable": false`)
- [ ] T002 Push `ui_labels` with Slice Machine (`yarn slicemachine`) and regenerate prismicio-types.d.ts so `Content.UiLabelsDocument` exists (manual step for the owner; confirm the type is present in prismicio-types.d.ts)
- [ ] T003 [P] Prismic content (manual, owner): publish one `ui_labels` document per repository language with the suggested texts from specs/001-ux-a11y-design-system/contracts/prismic-ui-labels.md; fill `meta_title`/`meta_description`/`meta_image` of `homepage` in each language; change the "Mídia" link in `page_header` to `#media` in each language
- [X] T004 [P] Create scripts/check-prismic-labels.mjs (Node ESM, uses `@prismicio/client` with `repositoryName` read from slicemachine.config.json): for every language in `getRepository().languages`, fetch `getSingle("ui_labels", { lang })`, fail (exit 1) listing missing documents, empty fields, or `project_position` without `{n}`/`{total}` and `show_more_tags` without `{n}`; add `"check:labels"` and `"prebuild": "node scripts/check-prismic-labels.mjs"` to package.json scripts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tokens, estilos base, acesso aos textos do Prismic, primitiva `Action` e novo root layout

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Add semantic tokens to tailwind.config.js keeping existing `primary`/`neutral`: `surface.{base:#0B0A14,alt:#0F0E1D,raised:#181635,strong:#29255A}`, `content.{primary:#FEFEFE,secondary:#9A94E0,accent:#A57CFF,display:#6A26FC}`, `action.{bg:#6219FF,hover:#6A26FC,active:#423B9C,fg:#FEFEFE}`, `focus:#B392FF`, `decor.{rail:#29255A,railActive:#6219FF}`; add `fontSize` scale `caption/body-sm/body/title-sm/title/display` (rem values from data-model.md §Tipografia) and `transitionDuration` `fast:150ms`/`base:300ms`; add a header comment listing the approved contrast pairs from data-model.md
- [X] T006 [P] Create scripts/check-contrast.mjs (Node ESM, no deps): import colors from tailwind.config.js, declare the approved pairs from data-model.md (each `content.*` against its `allowedOn` surfaces, `action.fg` on `action.bg/hover/active`, `focus` on `surface.base/raised`, `content.display` large-text only on `surface.base`), compute WCAG contrast and exit 1 if any normal-text pair < 4.5 or large-text/icon pair < 3; add `"check:contrast"` to package.json scripts
- [X] T007 [P] Rewrite src/app/globals.css: remove the Google Fonts `@import` and the `@media (min-width:1024px){ * { font-size } }` block; in `@layer base` add `:focus-visible { outline: 2px solid theme(colors.focus); outline-offset: 2px }`, `html { color-scheme: dark }` and a `@media (prefers-reduced-motion: reduce)` rule that sets `scroll-behavior:auto` and near-zero animation/transition durations; keep `.hexagon`
- [X] T008 [P] Create src/utils/toHtmlLang.ts (`pt-br`→`pt-BR`, `en-us`→`en-US`, generic `xx-yy`→`xx-YY`) and src/utils/formatLabel.ts (`formatLabel(template, values)` replacing `{key}` tokens); export both from src/utils/index.ts
- [X] T009 [P] Create src/utils/getUiLabels.ts: `getUiLabels(lang)` returning `Content.UiLabelsDocument["data"]` via `createClient()` from src/prismicio.ts wrapped in React `cache`, and `getAllUiLabels()` using `getAllByType("ui_labels", { lang: "*" })` returning a `Record<lang, data>`; in development log a `console.warn` for empty fields; export from src/utils/index.ts
- [X] T010 [P] Create src/components/UiLabelsProvider/index.tsx (`"use client"`): context holding `{ labels, lang }`, `UiLabelsProvider` and `useUiLabels()` hook that throws if used outside the provider; export from src/components/index.ts
- [X] T011 [P] Create src/components/VisuallyHidden.tsx (renders `<span className="sr-only">`) and src/hooks/usePrefersReducedMotion.ts (matchMedia `(prefers-reduced-motion: reduce)` with change listener, SSR-safe default `false`); export from src/components/index.ts and src/hooks/index.ts
- [X] T012 Update src/components/Icon.tsx: default `aria-hidden="true"` and `focusable="false"`, remove inline `style={{ fontSize: "1.5rem" }}` in favor of a default `className="size-6"` merged with `cn`
- [X] T013 Create src/components/Action/ (index.tsx, styles.ts, types.ts) per contracts/components.md §Action: `"use client"`; props `variant: "primary" | "hexagon" | "icon" | "slider" | "nav"`, optional `field` (Prismic link) or `href`, `label` (required when children is not text), `external?` (default: true when `field.target === "_blank"` or link type Web), `onClick`, `disabled`; with `field`/`href` render `PrismicNextLink`/`<a>` (never containing `<button>`), otherwise `<button type="button">`; external links get `target="_blank" rel="noopener noreferrer"` and accessible name suffixed with `useUiLabels().labels.opens_in_new_tab` (via `aria-label` when `label` given, else `<VisuallyHidden>`); `actionStyles({variant})` in styles.ts using tokens: hover `action.hover`, active `action.active`, disabled 50% opacity no pointer, `motion-safe:hover:scale-105 motion-safe:active:scale-95`, minimum 44×44 hit area for `icon`/`slider`/`hexagon`; for `hexagon` wrap the clipped element in a span that draws the focus ring with `focus-within` (clip-path cuts outlines); export from src/components/index.ts
- [X] T014 Refactor src/components/Button/index.tsx, src/components/HexagonButton/index.tsx, src/components/LinkButton/index.tsx and src/components/SliderButton/index.tsx (and their types.ts) into thin wrappers of `Action` with variants `primary`, `hexagon`, `icon`, `slider`, keeping export names and props compatible; this removes the `<a><button>` nesting, the missing `return` in HexagonButton and `role="link"`
- [X] T015 Create src/app/[lang]/layout.tsx as the root layout and delete src/app/layout.tsx: import Poppins from `next/font/google` (not `@next/font`), `<html lang={toHtmlLang(params.lang)} className={cn(poppins.className, "motion-safe:scroll-smooth")}>`, body classes from the old layout without `select-none` and without `scroll-smooth`, `generateStaticParams` from the Prismic repository languages, fetch `getUiLabels(params.lang)` and wrap children with `<UiLabelsProvider labels lang>`, render `<Footer />`; drop the `react-tooltip` CSS import only after T047; keep `globals.css` import
- [X] T016 Update src/app/[lang]/page.tsx: fetch `getUiLabels(lang)` and pass `context={{ labels, lang }}` to `SliceZone`; remove the stray `;` after `<SliceZone />`; add a typed `SliceContext` in src/types/index.ts used by all slices

**Checkpoint**: `yarn build` passes, page renders identically except fixed focus ring and font scale; `node scripts/check-contrast.mjs` passes

---

## Phase 3: User Story 1 - Navegar só com teclado ou leitor de tela (Priority: P1) 🎯 MVP

**Goal**: Skip link, landmarks, foco visível, menu mobile acessível, nomes acessíveis corretos e estrutura de títulos/seções limpa.

**Independent Test**: quickstart.md §3 (Teclado) e §4 (Leitor de tela) nas duas línguas, em 375 px e desktop.

- [X] T017 [P] [US1] Create src/components/SkipLink.tsx: `<a href="#main-content">` with `useUiLabels().labels.skip_to_content`, `sr-only focus:not-sr-only` positioned top-left over content with `surface.raised` background; export from src/components/index.ts
- [X] T018 [US1] Update src/app/[lang]/layout.tsx to render `<SkipLink />` as first child of `<body>` and src/app/[lang]/page.tsx to wrap `LanguageSwitcher` + `Header` in `<header>` and `SliceZone` in `<main id="main-content" tabIndex={-1} className="w-full outline-none">` (keep the odd/even section backgrounds working by moving the `[&>section:nth-child(...)]` selectors from body to main)
- [X] T019 [P] [US1] Update src/components/Footer.tsx to render `<footer>` instead of `<div>`
- [X] T020 [P] [US1] Update src/components/Section/index.tsx and src/components/Section/types.ts: require `id` and `titleId`, render `<section id aria-labelledby={titleId} tabIndex={-1} className="scroll-mt-8 outline-none ...">`; update src/components/SectionTitle/index.tsx and types.ts to accept `id` for the `<h2>`, mark the hexagon div `aria-hidden`
- [X] T021 [P] [US1] Update src/components/FadeIn/index.tsx to render a `<div>` instead of `<section>` (fix ref type to `HTMLDivElement`)
- [X] T022 [US1] Update slices to use stable ids and title ids: src/slices/About/index.tsx (`about`), src/slices/Professional/index.tsx (`experience`), src/slices/Projects/index.tsx (`projects`), src/slices/OnTv/index.tsx (`media`, was `midia`), each passing `titleId="<id>-title"` to `Section` and `id` to `SectionTitle`; Hero keeps no `SectionTitle` but uses `aria-labelledby` pointing to its h1
- [X] T023 [P] [US1] Create src/hooks/useFocusTrap.ts: given container ref + active flag, focus first focusable on activate, cycle Tab/Shift+Tab inside, call `onEscape` on Esc, restore focus to the previously focused element on deactivate; export from src/hooks/index.ts
- [X] T024 [US1] Update src/components/Header/DesktopHeader.tsx to `<nav aria-label={labels.nav_label}>` containing `<ul>`/`<li>` of `HeaderLink`s
- [X] T025 [US1] Update src/components/Header/HeaderLink.tsx to use `Action variant="nav"` (internal link, not external) with `content.accent` text; on click, after navigation to `#id`, move focus to the target section element (`document.getElementById(id)?.focus({ preventScroll: true })`) and call an optional `onNavigate` prop
- [X] T026 [US1] Rewrite src/components/Header/MobileHeader.tsx as a disclosure per contracts/components.md §Header: button `aria-expanded`, `aria-controls="mobile-nav"`, label from `labels.nav_open`/`labels.nav_close`, `content.secondary` color, 44×44 target; panel `<nav id="mobile-nav" aria-label={labels.nav_label}>` with `<ul>`, `invisible opacity-0` when closed (`visible opacity-100` when open, `motion-safe:transition-[opacity,visibility]`), `useFocusTrap` with Esc closing, body scroll locked while open, link click closes via `onNavigate`; remove the local `translations` object and the click-anywhere-to-close handler on the nav
- [X] T027 [US1] Update src/components/Header/index.tsx: remove unused imports and pass through; ensure only one nav is exposed per breakpoint (desktop nav `hidden lg:flex`, mobile button/panel `lg:hidden`)
- [X] T028 [US1] Update src/slices/Hero/index.tsx: remove the invalid `"use server"` directive and `eslint-disable jsx-a11y/alt-text`; render social links with `HexagonButton` (`field={item.sociallink}`, `label={context.labels["social_" + item.icon]}` with fallback to `item.sociallink.text`), no `role`/`aria-label` from icon key; wrap them in `<ul>`
- [X] T029 [US1] Update src/components/ProjectsCarroussel/ProjectCard.tsx link buttons to use `LinkButton` with `label` from `useUiLabels().labels.link_github/link_website/link_paper/link_video` (replace hardcoded "Github"/"Website"/"Paper"/"Video") and wrap the card in `<article>`
- [X] T030 [US1] Update src/components/ExperiencesCarroussel/index.tsx structure: render experiences as `<ol>` of `<li>`, mark `ExperienceRod` and hexagon markers `aria-hidden`, remove the stray `;` rendered inside `ExperienceRod`, fix invalid class `lg:16` → `lg:gap-16`, tags as `<ul>` of `Badge`
- [X] T031 [US1] Update src/slices/About/index.tsx: info cards as `<ul>`/`<li>` (`InfoCard` unchanged visually), curriculum `Button` keeps download icon (`aria-hidden` via Icon default)

**Checkpoint**: quickstart.md §3 and §4 pass; `yarn lint` clean; axe shows no `nested-interactive`, `landmark-*`, `region` or `button-name`/`link-name` violations

---

## Phase 4: User Story 2 - Ler o conteúdo com conforto em qualquer tela (Priority: P1)

**Goal**: Contraste AA em todo texto/ícone, escala tipográfica com mínimo de 12 px, zoom/320 px sem perda, imagens com alt correto.

**Independent Test**: quickstart.md §1 (`check:contrast`) e §5 (zoom 200%, 320 px, fonte do navegador 20 px, seleção de texto).

- [X] T032 [P] [US2] Update src/components/prismic/RichText.tsx: map `heading1` → `text-display font-semibold text-content-display`, `heading2` → `text-title`, `heading3`/`heading4` → `text-title-sm` (h3/h4), `paragraph` → `text-body font-light text-content-primary`; merge `className` with `cn` instead of string concatenation so callers can override color
- [X] T033 [P] [US2] Update src/components/prismic/Image.tsx: stop omitting `alt`; let `PrismicNextImage` use `field.alt`, and when `field.alt` is empty pass `alt=""` (decorative); remove the incorrect `fallback={field.alt}` prop
- [X] T034 [P] [US2] Update src/components/Badge.tsx: sizes `md` → `text-caption lg:text-body-sm`, `sm` → `text-caption` (remove `text-[8px]`), remove `hover:opacity-80`, variants via tokens (`action.bg`, `surface.strong`, `surface.raised` with `content.primary`)
- [X] T035 [P] [US2] Update src/components/SectionTitle/index.tsx and src/components/InfoCard.tsx to the type scale (`text-title`, `text-body-sm lg:text-body`) and tokens (`content.primary`, `surface.raised`)
- [X] T036 [US2] Replace low-contrast text/icon colors with `content.secondary`: dates and job title in src/components/ExperiencesCarroussel/index.tsx (`text-primary-40`, `text-primary-30`), icon color in src/components/Action/styles.ts `icon` and `slider` variants (was `text-primary-40`/`text-primary-30`), and the expand button in src/components/ProjectsCarroussel/ProjectCard.tsx; timeline rails use `decor.rail`/`decor.railActive`
- [X] T037 [US2] Update src/slices/Hero/index.tsx layout for small/zoomed screens: `Section` with `min-h-[100svh]` instead of `h-screen`, social links in normal flow below text when viewport height is small (`lg:absolute` only with `lg:[@media(min-height:700px)]` or equivalent), title class without forced `lg:text-left` breaking centering
- [X] T038 [US2] Update src/components/ProjectsCarroussel/ProjectCard.tsx sizing for 320 px: `w-full max-w-md` instead of `max-w-[288px]`, description `text-body-sm lg:text-body font-light` (remove `font-extralight`, unsupported weight), and src/slices/OnTv/index.tsx card `w-full lg:w-[400px]` → `w-full sm:max-w-md` with `text-body-sm` title (remove `text-xs`)
- [X] T039 [US2] Remove remaining `text-xs`/`text-sm` hardcoded sizes and `!font-*` overrides in src/slices/*/index.tsx and src/components/**/*.tsx in favor of type-scale tokens; ensure no text below `caption`

**Checkpoint**: `node scripts/check-contrast.mjs` passes; quickstart.md §5 passes; axe `color-contrast` and `image-alt` clean

---

## Phase 5: User Story 3 - Movimento que não atrapalha (Priority: P2)

**Goal**: Respeitar "reduzir movimento", conteúdo visível sem JS, typewriter acessível e pausável.

**Independent Test**: quickstart.md §6 (reduzir movimento; JS desabilitado) e §4 item typewriter.

- [X] T040 [US3] Rewrite src/components/FadeIn/index.tsx and src/components/FadeIn/styles.css: render visible by default (no hidden class on server); in `useEffect`, if `!usePrefersReducedMotion()` and the element's top is below the viewport, add `fadein-pending` (opacity 0, `translateY(24px)`) and remove it on intersection; transitions use `opacity, transform` 300ms ease-out; remove `visibility:hidden` and `translate(0,50%)`
- [X] T041 [US3] Update src/components/Typewritter/index.tsx and src/components/Typewritter/useTypewritter.ts(x)/useTypeWritterCursos.tsx: accept `paused` prop (stop timers when paused), render animated text and cursor inside `aria-hidden` span
- [X] T042 [US3] Update src/components/MultiTypewritter/index.tsx and useMultiTypewritter.tsx to accept and honor `paused`
- [X] T043 [US3] Rewrite src/slices/Hero/DescriptionTypewritter.tsx: trim descriptions (drop the trailing-spaces hack, use a pause delay instead), render `<p>` with `<VisuallyHidden>{descriptions.join(", ")}</VisuallyHidden>` + animated `MultiTypewritter` (`aria-hidden`); add `Action variant="icon"` toggle with `aria-pressed` and label `labels.pause_animation`/`labels.resume_animation`; when `usePrefersReducedMotion()` is true render the descriptions statically joined by " · " with no cursor and no toggle
- [X] T044 [US3] Ensure every hover/active scale and transition uses `motion-safe:` in src/components/Action/styles.ts and src/slices/OnTv/index.tsx (`hover:scale-105`, `active:scale-95`, `transition-all`); set Embla `duration` to the minimum when reduced motion in src/components/ProjectsCarroussel/index.tsx

**Checkpoint**: quickstart.md §6 passes with "Reduzir movimento" on and with JavaScript disabled

---

## Phase 6: User Story 4 - Interações consistentes e previsíveis (Priority: P2)

**Goal**: Estados idênticos por variante, links externos sinalizados, disclosures acessíveis, carrossel operável em qualquer dispositivo.

**Independent Test**: quickstart.md §3 itens 4–5 e inventário de controles contra contracts/components.md.

- [X] T045 [US4] Fix tag logic in src/components/ProjectsCarroussel/ProjectCard.tsx: split on `/,\s*/`, trim, `tagsToHide = tags.slice(maxDisplayTags)` (fixes the dropped last tag), render the "+N" control only when `tagsToHide.length > 0`
- [X] T046 [US4] In src/components/ProjectsCarroussel/ProjectCard.tsx replace the hover tooltip with a disclosure: `Action` button "+N" with `aria-expanded`, `aria-controls`, accessible name `formatLabel(labels.show_more_tags, { n })`, revealing the hidden tags inline as `Badge`s in a `<ul>`
- [X] T047 [US4] Remove `react-tooltip`: delete its usage in src/components/ProjectsCarroussel/ProjectCard.tsx, the CSS import in src/app/[lang]/layout.tsx and the dependency in package.json (run `yarn remove react-tooltip`)
- [X] T048 [US4] In src/components/ProjectsCarroussel/ProjectCard.tsx replace the "+"/"-" button with an `Action` text button `labels.read_more`/`labels.read_less`, `aria-expanded`, `aria-controls` pointing to the description `<p id>`; compute `asText(project.description)` once; hide the links row entirely when the project has no links
- [X] T049 [US4] Update src/components/ProjectsCarroussel/index.tsx per contracts/components.md §ProjectsCarroussel: wrapper `<section aria-roledescription="carousel" aria-label={labels.projects_carousel_label}>`; each slide `role="group" aria-roledescription="slide" aria-label={formatLabel(labels.project_position, { n, total })}`; prev/next `SliderButton`s visible at all widths (remove `hidden lg:flex`) with `labels.previous_project`/`labels.next_project`; hide controls when there is a single slide; polite live region updated on Embla `select` with the current position; on `focusin` inside a slide call `emblaApi.scrollTo(index)` (use Embla's native `watchFocus` option instead if available in 8.6); remove the local `translations` object
- [X] T050 [US4] Update src/components/ProjectsCarroussel/useNavigationButtons.ts to also expose `selectedIndex` and `slideCount`, and to unsubscribe `reInit`/`select` listeners on cleanup
- [X] T051 [P] [US4] Update src/slices/OnTv/index.tsx: each card is a single external link (`PrismicLink` with `rel="noopener noreferrer"`) whose accessible name is the post title + `labels.opens_in_new_tab` (from `context.labels`), thumbnail decorative when it has no alt, `Badge` as text, card wrapped in `<ul>`/`<li>`, focus ring visible around the whole card
- [X] T052 [P] [US4] Add visual external-link indicator for text links in src/components/Action/index.tsx (small `Icon` arrow-up-right `aria-hidden` after text when `external` and variant `primary`/`nav`); add the `arrow-up-right` key to src/components/Icon.tsx; in src/slices/About/index.tsx append `context.labels.download_hint` as `VisuallyHidden` text to the curriculum button

**Checkpoint**: Every control on the page maps to one `Action` variant with identical states; quickstart.md §3 items 4–5 pass on mobile

---

## Phase 7: User Story 5 - Experiência bilíngue completa (Priority: P2)

**Goal**: Todo texto (visível, acessível, metadados, datas) no idioma atual, vindo do Prismic; seletor de idioma acessível.

**Independent Test**: quickstart.md §7 (Idiomas).

- [X] T053 [US5] Add `generateMetadata` to src/app/[lang]/layout.tsx using `homepage` `meta_title`, `meta_description`, `meta_image` for `params.lang` and `alternates.languages` built from `homepage.alternate_languages`; remove the hardcoded Portuguese `metadata` export
- [X] T054 [US5] Rewrite src/components/LanguageSwitcher/index.tsx per contracts/components.md §LanguageSwitcher: receive `currentLang` and `languageNames` (from `getAllUiLabels()` → `language_name` per lang, fetched in src/app/[lang]/page.tsx); `<nav aria-label={labels.language_label}>` with `<ul>`; active item `aria-current="true"` with visual underline + `content.primary`, inactive `content.secondary`; each link `lang`/`hrefLang={toHtmlLang(lang)}`, visible text = native name; flag `aria-hidden`; links ≥ 44×44 px; remove `localeLabels` and the "Change language to" string
- [X] T055 [US5] Update src/components/ExperiencesCarroussel/index.tsx dates: `formatMonthYear` local helper using `new Intl.DateTimeFormat(toHtmlLang(currentLocale), { month: "short", year: "numeric" })` (from `useLocale`), wrap in `<time dateTime>`; missing `end_date` → `labels.experience_present`; remove the hardcoded `"pt-br"` locale and `"Ao Momento"`
- [X] T056 [US5] Move src/app/loading.tsx to src/app/[lang]/loading.tsx as a client component: `role="status"`, spinner colors `text-surface-strong fill-action-bg` (remove `gray-*`, `dark:`, `purple-*`), `motion-reduce:animate-none`, text `useUiLabels().labels.loading` in `VisuallyHidden`
- [X] T057 [US5] Update src/hooks/useLocale.ts to derive validity from `AvailableLocales` without defaulting silently to `en-us` for unknown values (return the raw param so `<html lang>`, dates and labels stay consistent with the Prismic document actually served)

**Checkpoint**: quickstart.md §7 passes; `grep -rn "translations\|Loading\.\.\.\|Ao Momento\|Change language" src` returns nothing

---

## Phase 8: User Story 6 - Guia para novas funcionalidades (Priority: P3)

**Goal**: Guia versionado e princípios na constituição, para que toda nova feature siga o padrão.

**Independent Test**: quickstart.md §8; uma pessoa sem contexto especifica uma seção fictícia usando só o guia + constituição.

- [X] T058 [P] [US6] Write docs/design-guidelines.md (pt-BR) with sections: Princípios; Tokens (color table with allowed surfaces and contrast from data-model.md, type scale, spacing, radius, motion); Componentes (one entry per component in contracts/components.md: purpose, variants, states, keyboard, label rule, do/don't); Layout e responsividade (320 px, zoom 200%, alvos 44×44); Movimento; Textos e idiomas (all UI text in Prismic `ui_labels`, how to add a field/language, `formatLabel` placeholders); Conteúdo editorial no Prismic (alt text required for project/media thumbnails, heading levels per field, title/description length); Checklist de PR (items mapped to FR-001…FR-034 and the commands `yarn lint`, `yarn check:contrast`, `yarn check:labels`, axe)
- [X] T059 [P] [US6] Add a "Design, UX e acessibilidade" section to README.md linking docs/design-guidelines.md and listing the verification commands
- [ ] T060 [US6] Ratify the constitution in .specify/memory/constitution.md by running `/speckit-constitution` with the six principles from specs/001-ux-a11y-design-system/research.md §R12 (requires owner approval), then re-run the Constitution Check in specs/001-ux-a11y-design-system/plan.md
- [ ] T061 [US6] Prismic content (manual, owner): fill alt text for all project and media thumbnails in both languages following docs/design-guidelines.md §Conteúdo editorial

**Checkpoint**: quickstart.md §8 passes

---

## Phase 9: Polish & Cross-Cutting Concerns

- [X] T062 [P] Remove dead code: unused imports (`asHTML`, `RichTextField`, `useState` leftovers, `Locales` in src/components/Header/index.tsx), the unused `@next/font` dependency in package.json, and src/components/Divider.tsx if still unused (`grep -rn Divider src`)
- [ ] T063 Run the static checks from quickstart.md §1 (`yarn lint`, `yarn check:contrast`, `yarn check:labels`, `yarn build`, the grep for `select-none|gray-|purple-|text-[8px]|<button` outside src/components/Action) and fix findings
- [ ] T064 Run quickstart.md §2 (axe + Lighthouse for /pt-br and /en-us, mobile and desktop) and fix any critical/serious violation; compare performance/best-practices with `main`
- [ ] T065 Run the manual checks of quickstart.md §3–§7 with NVDA or VoiceOver and record results in specs/001-ux-a11y-design-system/checklists/validation.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 → T002 (types) → T003 (content). T004 can be written in parallel but only passes after T003.
- **Foundational (Phase 2)**: depends on T002 (generated `UiLabelsDocument` type). T005 before T006/T013/T036; T008–T011 parallel; T012 → T013 → T014; T009+T010 → T015 → T016.
- **User Stories (Phases 3–8)**: all depend on Phase 2.
- **Polish (Phase 9)**: after the desired stories.

### User Story Dependencies

- **US1 (P1)**: only Foundational. MVP.
- **US2 (P1)**: only Foundational; touches some files edited in US1 (ProjectCard, ExperiencesCarroussel, Hero) — run after US1 or coordinate edits.
- **US3 (P2)**: only Foundational (T021 from US1 changes FadeIn to `div`; if US3 runs first, T040 includes that change).
- **US4 (P2)**: only Foundational; ProjectCard edits follow T029/T036 if those stories are done.
- **US5 (P2)**: only Foundational.
- **US6 (P3)**: documents the final state — best after US1–US5; T058 can start from contracts/ and data-model.md at any time.

### Within Each User Story

- Shared component changes before the slices that consume them.
- Same-file tasks run sequentially in ID order.

### Parallel Opportunities

- Setup: T003 ∥ T004.
- Foundational: T006, T007, T008, T009, T010, T011 in parallel after T005.
- US1: T017, T019, T020, T021, T023 in parallel; then T022, T024–T031.
- US2: T032, T033, T034, T035 in parallel.
- US4: T051 ∥ T052 while T045–T050 proceed.
- US6: T058 ∥ T059.
- Across stories (different files): US5 (layout/LanguageSwitcher/loading) can run alongside US3 (FadeIn/Typewriter).

---

## Parallel Example: User Story 1

```bash
Task: "Create src/components/SkipLink.tsx"
Task: "Update src/components/Footer.tsx to render <footer>"
Task: "Update Section/SectionTitle with aria-labelledby and ids"
Task: "Update FadeIn to render <div>"
Task: "Create src/hooks/useFocusTrap.ts"
```

## Parallel Example: User Story 2

```bash
Task: "Update src/components/prismic/RichText.tsx to the type scale"
Task: "Fix alt handling in src/components/prismic/Image.tsx"
Task: "Update src/components/Badge.tsx sizes and tokens"
Task: "Update SectionTitle and InfoCard to tokens"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 (Prismic `ui_labels` + content) and Phase 2 (tokens, `Action`, new layout).
2. Phase 3 (US1) → validate with quickstart.md §3–§4 → deploy.

### Incremental Delivery

1. Setup + Foundational → base pronta (foco visível e escala de fonte já melhoram).
2. US1 → teclado/leitor de tela (MVP).
3. US2 → contraste e legibilidade (completa os P1).
4. US3, US4, US5 → movimento, consistência, idioma (cada um validável isoladamente).
5. US6 → guia + constituição consolidam o padrão para novas features.
6. Polish → auditoria completa.

---

## Notes

- Tasks marcadas "manual, owner" dependem de acesso ao Prismic/Slice Machine.
- Commit after each task or logical group; stop at any checkpoint to validate.
- Never add UI strings to the code; if a new label is needed, add a field to `customtypes/ui_labels/index.json`, the contract, `scripts/check-prismic-labels.mjs` expectations and Prismic content.
