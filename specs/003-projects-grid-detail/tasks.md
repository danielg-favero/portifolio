---

description: "Task list for 003-projects-grid-detail"
---

# Tasks: Grade de projetos e página de detalhes do projeto

**Input**: Design documents from `specs/003-projects-grid-detail/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Não solicitados na spec e o projeto não tem suíte de testes. A validação é feita por `yarn check:labels`, `yarn lint`, `yarn build` e pelo roteiro de [quickstart.md](./quickstart.md).

**Organization**: Tarefas agrupadas por user story para implementação e validação independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência de tarefas incompletas)
- **[Story]**: User story da tarefa (US1, US2, US3)
- 👤 **= tarefa manual do dono no Prismic** (o agente não executa; deve pedir e aguardar confirmação)

## Path Conventions

Projeto Next.js único: código em `src/`, modelos Prismic em `customtypes/` e `src/slices/*/model.json`, tipos gerados em `prismicio-types.d.ts` (raiz).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Modelos de conteúdo e configuração que todas as stories usam.

- [X] T001 [P] Criar `customtypes/project/index.json` exatamente conforme [contracts/prismic-project.md](./contracts/prismic-project.md) (tipo `project`, repetível, abas `Main`, `Gallery`, `SEO`; `description` com `multi: "paragraph,strong,em,hyperlink,list-item,o-list-item"`; `gallery.video_file` com `select: "media"`).
- [X] T002 [P] Alterar `src/slices/Projects/model.json`: manter `primary.section_title`; substituir **todos** os campos de `items` por um único `"project": { "type": "Link", "config": { "label": "Project", "select": "document", "customtypes": ["project"] } }`. Atualizar `src/slices/Projects/mocks.json` para que cada item tenha só `project` (um link de documento vazio `{ "__TYPE__": "LinkContent", "value": { "__TYPE__": "DocumentLink", ... } }` ou remover itens do mock, mantendo JSON válido).
- [X] T003 [P] Alterar `customtypes/ui_labels/index.json` conforme [contracts/ui-labels-delta.md](./contracts/ui-labels-delta.md): adicionar os 9 campos Key Text (`show_more_projects`, `show_less_projects`, `back_to_home`, `project_gallery_label`, `project_gallery_item`, `play_video`, `project_description_label`, `not_found_title`, `not_found_description`) seguindo o formato dos campos existentes; remover `projects_carousel_label`, `previous_project`, `next_project`, `project_position`, `read_more`, `read_less`, `show_more_tags`.
- [X] T004 Atualizar `prismicio-types.d.ts` à mão, no mesmo estilo do Slice Machine, para refletir T001–T003: `ProjectDocumentData` (campos de `Main` + `SEO` + `gallery: prismic.GroupField<Simplify<ProjectDocumentDataGalleryItem>>`), `ProjectDocumentDataGalleryItem` (`image: ImageField`, `video_file: LinkToMediaField`, `video_embed: EmbedField`), `ProjectDocument = prismic.PrismicDocumentWithUID<Simplify<ProjectDocumentData>, "project", Lang>`, incluir em `AllDocumentTypes` e nos exports do namespace `Content`; `ProjectsSliceDefaultItem` com só `project: prismic.ContentRelationshipField<"project">`; `UiLabelsDocumentData` com +9/−7 campos. Depende de T001–T003.
- [X] T005 [P] Em `tailwind.config.js`, dentro de `theme.extend.screens`, adicionar `desk: { raw: "(min-width: 1024px) and (min-height: 700px)" }` (R6). Não alterar os screens existentes.
- [X] T006 [P] Em `scripts/check-prismic-labels.mjs`, em `requiredPlaceholders`: remover `project_position` e `show_more_tags`; adicionar `project_gallery_item: ["{n}", "{total}"]`. Atualizar a mensagem final para citar também `specs/003-projects-grid-detail/contracts/ui-labels-delta.md`.
- [ ] T007 👤 Dono: rodar `yarn slicemachine`, revisar e **enviar** (Push) `project`, slice `projects` e `ui_labels`. Se o Slice Machine regenerar `prismicio-types.d.ts`, manter a versão gerada (substitui T004). Em seguida, em cada idioma, preencher os 9 novos rótulos e publicar `ui_labels`.

**Checkpoint**: `yarn lint` passa com os tipos novos (código antigo ainda referencia campos removidos e é corrigido nas próximas fases; erros de tipo restritos a `src/components/ProjectsCarroussel/*` e `src/slices/Projects/index.tsx` são esperados aqui).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Rota, utilitários de dados e componentes compartilhados entre card (US1) e detalhe (US2).

**⚠️ CRITICAL**: Nenhuma user story começa antes desta fase.

- [X] T008 [P] Em `src/prismicio.ts`, adicionar ao array `routes` o resolver `{ type: "project", path: "/:lang/projects/:uid" }` (manter o existente).
- [X] T009 [P] Criar `src/utils/projects.ts` (sem React) exportando:
  - `PROJECT_CARD_FIELDS` = `["project.title","project.brief","project.description","project.image","project.github_link","project.project_link","project.article_link","project.video_link"]`;
  - `splitTags(tags?: string | null): string[]` (split por `/,\s*/`, `trim`, sem vazios, sem duplicados preservando a ordem);
  - `excerpt(text: string, limit = 160): string` (corta no último espaço antes do limite e adiciona `…`);
  - `projectHref(lang: string, uid: string) => \`/${lang}/projects/${uid}\``;
  - `type ProjectLinkFields = Pick<Content.ProjectDocumentData, "github_link"|"project_link"|"article_link"|"video_link">`;
  - `toProjectCardData(relation, lang): ProjectCardData | null` conforme [data-model.md §4](./data-model.md): retorna `null` se `!isFilled.contentRelationship(relation)`, sem `uid` ou sem `data`; `title` de `data.title`; `brief` = `data.brief` ou `excerpt(asText(data.description))`; `image` de `data.image`; `linkFields` com os 4 links; `href` por `projectHref(relation.lang, relation.uid)` (usar o `lang` do documento ligado).
  - Exportar os tipos `ProjectCardData`. Re-exportar o módulo em `src/utils/index.ts`.
- [X] T010 [P] Criar `src/components/ProjectLinks/index.tsx` (`"use client"`, usa `useUiLabels`) exportando `ProjectLinks({ fields, className })`, onde `fields: ProjectLinkFields`. Monta a lista `[github→"github"/link_github, project→"send"/link_website, article→"graduation-cap"/link_paper, video→"play"/link_video]` (mesma ordem/ícones do `ProjectCard` atual em `src/components/ProjectsCarroussel/ProjectCard.tsx`), filtra com `isFilled.link` e renderiza `<ul className={cn("flex gap-1", className)}>` com `<li><LinkButton field label><Icon name/></LinkButton></li>`. Sem links → `null`. Exportar em `src/components/index.ts`.
- [X] T011 Em `src/components/LanguageSwitcher/index.tsx`, trocar `href={\`/${lang}\`}` por `href={\`/${url}\`}` usando o `url` de cada item de `locales` (desestruturar `{ lang, url }`). `src/utils/getLocales.ts` já devolve `url = lang` para a home: confirmar que nada muda nela.
- [X] T012 Em `src/app/[lang]/layout.tsx`, remover `<Footer />` (e o import se ficar sem uso); em `src/app/[lang]/page.tsx`, renderizar `<Footer />` depois de `</main>` (importar de `@/components`). A home deve ficar visualmente igual.

**Checkpoint**: `yarn dev` abre `/pt-br` igual a antes (exceto a seção Projetos, ainda quebrada até a US1); o seletor de idioma da home continua indo para `/pt-br` e `/en-us`.

---

## Phase 3: User Story 1 - Visão geral dos projetos em grade (Priority: P1) 🎯 MVP

**Goal**: Seção Projetos sem carrossel, com grade 2/1 colunas de cards horizontais (imagem à esquerda, título, brief, links), elevação igual à OnTv e card clicável para `/{lang}/projects/{uid}`.

**Independent Test**: [quickstart.md](./quickstart.md) passos 1–4 e 16 (o destino do clique pode dar 404 até a US2).

### Implementation for User Story 1

- [X] T013 [US1] Em `src/app/[lang]/page.tsx`, mudar `getHome` para `createClient().getSingle("homepage", { lang, fetchLinks: PROJECT_CARD_FIELDS })` (import de `@/utils`).
- [X] T014 [P] [US1] Criar `src/components/ProjectCard/index.tsx` exportando `ProjectCard(project: ProjectCardData)` conforme [contracts/ui-projects.md § Card](./contracts/ui-projects.md):
  - `<article className="relative flex flex-col min-[420px]:flex-row h-full rounded-sm overflow-hidden bg-surface-raised motion-safe:transition-transform motion-safe:duration-fast motion-safe:hover:scale-105 motion-safe:active:scale-95 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-action-bg">` (mesmas classes de elevação de `src/slices/OnTv/index.tsx`; ajustar o anel ao padrão de foco usado em `src/components/Action`);
  - `PrismicImage` com `className="w-full min-[420px]:w-2/5 shrink-0 aspect-video min-[420px]:aspect-auto object-cover"` e `sizes="(min-width:1024px) 240px, (min-width:420px) 40vw, 100vw"`;
  - à direita: `<h3 className="text-body font-medium"><Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{title}</Link></h3>` (o `after` cobre o card inteiro; o anel vem do `focus-within` do article);
  - `<p className="line-clamp-3 font-light text-body-sm text-content-primary">{brief}</p>` (omitir se vazio);
  - `<ProjectLinks fields={linkFields} className="relative z-10 mt-auto justify-end" />`.
  - Exportar em `src/components/index.ts`.
- [X] T015 [US1] Criar `src/components/ProjectsGrid/index.tsx` (`"use client"`) exportando `ProjectsGrid({ projects }: { projects: ProjectCardData[] })` que, nesta fase, renderiza todos os projetos: `<ul id={useId()} className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">` com `<li key={uid}><FadeIn className="h-full"><ProjectCard {...p}/></FadeIn></li>` (se `FadeIn` não aceitar `className`, envolver de modo que o card tenha `h-full`). Exportar em `src/components/index.ts`. Depende de T014.
- [X] T016 [US1] Reescrever `src/slices/Projects/index.tsx`: usar `context.lang`, mapear `slice.items.map(({ project }) => toProjectCardData(project, context.lang)).filter(Boolean)` e renderizar `<ProjectsGrid projects={…}/>` no lugar de `ProjectsCarroussel`, mantendo `Section`/`SectionTitle`. Depende de T013, T015.
- [X] T017 [US1] Remover `src/components/ProjectsCarroussel/` (pasta inteira) e `src/components/SliderButton/`, e os respectivos `export *` em `src/components/index.ts`. Antes, confirmar com `grep -rn "SliderButton\|ProjectsCarroussel" src` que não há outros usos. **Não** remover `embla-carousel*` do `package.json` (usado por `ExperiencesCarroussel`).
- [ ] T018 [US1] 👤 Dono: no Prismic, para cada projeto existente e cada idioma, criar o documento `project` (copiar título como texto, descrição, imagem com alt, tags, links; definir `uid` ex.: `microred`, `pnld`; escrever `brief` ≤ 160; ligar traduções). No `homepage`, trocar os itens do slice Projetos pelas relações, na ordem desejada. Publicar. (R10, [quickstart.md §0](./quickstart.md))
- [ ] T019 [US1] Rodar `yarn lint` e `yarn build`; validar a US1 com [quickstart.md](./quickstart.md) passos 1–4 e 16 em `yarn dev`.

**Checkpoint**: Home exibe a grade com todos os projetos; clique no card navega para `/{lang}/projects/{uid}`.

---

## Phase 4: User Story 2 - Página de detalhes do projeto (Priority: P1)

**Goal**: `/{lang}/projects/{uid}` com fundo de Projetos, link de volta, galeria (destaque + miniaturas, imagens e vídeos), título, descrição completa, todas as tags e links; sem rolagem em `desk`, empilhada e rolável fora dele.

**Independent Test**: [quickstart.md](./quickstart.md) passos 7–15, 17–20, acessando a URL direto.

### Implementation for User Story 2

- [X] T020 [P] [US2] Criar `src/utils/gallery.ts` (sem React) conforme [research.md R4](./research.md) e [data-model.md §2](./data-model.md):
  - `type GalleryMedia` (union `image` | `video-file` | `video-embed`, este com `provider` e `embedSrc`);
  - `parseVideoEmbed(url?: string | null)`: aceita só hosts `youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`, `vimeo.com`, `www.vimeo.com`, `player.vimeo.com` (comparar `new URL(url).hostname`, em `try/catch`); extrai o ID (YouTube: `v=` ou caminho `/embed/<id>`, `/shorts/<id>`, `youtu.be/<id>`, validar `/^[\w-]{11}$/`; Vimeo: primeiro segmento numérico `/^\d+$/`); retorna `{ provider, embedSrc }` com `https://www.youtube-nocookie.com/embed/<id>` ou `https://player.vimeo.com/video/<id>`, ou `null`;
  - `toGalleryMedia(project: ProjectDocument["data"]): GalleryMedia[]`: regra `video_file` (`isFilled.linkToMedia`, `kind === "file"` ou extensão mp4/webm) > `video_embed` (`isFilled.embed` + `parseVideoEmbed(embed_url)`) > `image` (`isFilled.image`) > descartar; lista vazia → `[{ kind: "image", image: project.image }]` se preenchida, senão `[]`.
  - Re-exportar em `src/utils/index.ts`.
- [X] T021 [P] [US2] Criar `src/utils/getProject.ts` exportando `getProject = cache(async (lang, uid) => ProjectDocument | null)`: `createClient().getByUID("project", uid, { lang })`; em `NotFoundError`, `getRepository()` → idioma padrão `languages[0].id`; se diferente de `lang`, tentar `getByUID` nele; se ainda `NotFoundError`, retornar `null`; outros erros relançam. (Mesmo padrão de `src/utils/getUiLabels.ts`.)
- [X] T022 [US2] Criar `src/components/ProjectGallery/index.tsx` (`"use client"`) exportando `ProjectGallery({ media, title }: { media: GalleryMedia[]; title: string })` conforme [contracts/ui-projects.md § Galeria](./contracts/ui-projects.md):
  - estado `activeIndex` (0); `<section aria-label={labels.project_gallery_label} className="flex flex-col gap-3 desk:h-full desk:min-h-0">`;
  - destaque `<div className="relative w-full aspect-video desk:aspect-auto desk:flex-1 desk:min-h-0 rounded-sm overflow-hidden bg-surface-raised">` com `key={activeIndex}` (desmonta vídeo anterior):
    - `image` → `PrismicImage` `fill`-like (`className="absolute inset-0 h-full w-full object-contain"`, `priority` se `activeIndex === 0`, `sizes="(min-width:1024px) 55vw, 100vw"`);
    - `video-file` → `<video controls preload="metadata" playsInline poster={poster.url} className="absolute inset-0 h-full w-full object-contain">` com `<source src>`; sem `autoplay`;
    - `video-embed` → estado local `playing`: antes, pôster + `<button>` central com `Icon name="play"` e `aria-label={labels.play_video}`; depois, `<iframe src={embedSrc} title={title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 h-full w-full">`;
  - se `media.length > 1`: `<ul role="list" className="flex gap-2 overflow-x-auto shrink-0 h-16 lg:h-20 pb-1">`, cada `<li>` com `<button type="button" aria-label={formatLabel(labels.project_gallery_item, { n: i + 1, total })} aria-current={i === activeIndex ? "true" : undefined} tabIndex={i === activeIndex ? 0 : -1}>` contendo a miniatura (`PrismicImage` da imagem/pôster, `aspect-video h-full w-auto object-cover`, `alt=""`) + ícone `play` sobreposto para vídeos; ativo com `outline outline-2 outline-action-bg` e inativos `opacity-70 hover:opacity-100`;
  - teclado na lista: `onKeyDown` ←/→/Home/End move o foco (roving tabindex com refs) e Enter/Espaço ativa (comportamento nativo do botão); `scrollIntoView({ block: "nearest", inline: "nearest" })` sem `behavior: smooth` quando `usePrefersReducedMotion()`;
  - `media.length === 0` → `null`. Exportar em `src/components/index.ts`. Depende de T020.
- [X] T023 [US2] Criar `src/app/[lang]/projects/[uid]/page.tsx` (server):
  - `generateStaticParams`: `getAllByType("project", { lang: "*" })` → `{ lang: doc.lang, uid: doc.uid }`;
  - `generateMetadata({ params })`: `getProject`; se `null`, `{}`; senão `title = meta_title || title`, `description = meta_description || brief`, `openGraph.images` com `image.url`, `alternates.canonical = projectHref(lang, uid)` e `languages` de `[{ lang, uid }, ...alternate_languages]` mapeados com `toHtmlLang` → `projectHref` (mesmo padrão de `src/app/[lang]/layout.tsx`);
  - página: `getProject(lang, uid)` → `notFound()` se `null`; `getUiLabels(lang)`, `getAllUiLabels()`; `locales` = `[{ lang: doc.lang, uid: doc.uid }, ...doc.alternate_languages]` → `{ lang, url: \`${l.lang}/projects/${l.uid}\`, lang_name: "" }` (sem `uid` → `url: l.lang`); `media = toGalleryMedia(doc.data)`; `tags = splitTags(doc.data.tags)`;
  - layout conforme [contracts/ui-projects.md § Página de detalhes](./contracts/ui-projects.md): wrapper `<div className="relative isolate w-full min-h-[100dvh] desk:h-[100dvh] desk:overflow-hidden flex flex-col px-4 py-6 lg:px-8 desk:py-8">` com `<SectionBackground preset="projects" />`; `<header className="m-auto w-full max-w-7xl flex items-center justify-between gap-4 shrink-0">` com `<Link href={\`/${lang}#projects\`} className="inline-flex items-center gap-2 min-h-[44px] …">` (ícone de seta `aria-hidden` se existir em `Icon`, + `labels.back_to_home`) e `<LanguageSwitcher>` (ajustar o posicionamento: o componente usa `absolute top-2 left-2`; se conflitar com o link de voltar, aceitar `className` opcional em `LanguageSwitcher` para sobrescrever para `static`);
  - `<main id="main-content" tabIndex={-1} className="m-auto w-full max-w-7xl grid gap-6 lg:gap-10 desk:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] desk:flex-1 desk:min-h-0 mt-4 desk:mt-6 outline-none">`: coluna 1 `<ProjectGallery media title />`; coluna 2 `<div className="flex flex-col gap-4 desk:min-h-0">` com `<h1 className="text-heading-…">` (usar a escala tipográfica de título de seção, conferindo `docs/design-guidelines.md`), `<ul className="flex flex-wrap gap-2">` com `Badge variant="secondary"` por tag (todas), `<div role="region" tabIndex={0} aria-label={labels.project_description_label} className="desk:min-h-0 desk:overflow-y-auto pr-2 font-light text-body-sm lg:text-body focus-visible:outline …"><RichText field={doc.data.description} /></div>`, `<ProjectLinks fields={doc.data} className="shrink-0" />`;
  - Depende de T020–T022.
- [X] T024 [US2] Criar `src/app/[lang]/projects/[uid]/not-found.tsx` (`"use client"`, `useUiLabels`): fundo `SectionBackground preset="projects"` em wrapper `relative isolate min-h-[100dvh] flex flex-col items-center justify-center gap-4 text-center px-4`, `<h1>{labels.not_found_title}</h1>`, `<p>{labels.not_found_description}</p>`, link para `/{lang}#projects` com `labels.back_to_home` (`lang` de `useUiLabels()`; se o provider não expuser `lang`, usar `useParams()`).
- [X] T025 [US2] Conferir que `src/middleware.ts` reescreve `/projects/<uid>` para o idioma padrão e que `/{lang}#projects` rola até a seção (a `Section` já tem `id="projects"` e `scroll-mt-8`). Ajustar só se falhar.
- [ ] T026 [US2] Rodar `yarn lint` e `yarn build` (confirmar no log as rotas `/[lang]/projects/[uid]` geradas para todos os idiomas); validar a US2 com [quickstart.md](./quickstart.md) passos 7–15, 17–20. Em `desk`, conferir com DevTools em 1280×720, 1440×900 e 1920×1080 que `document.documentElement.scrollHeight === innerHeight`.

**Checkpoint**: US1 + US2 entregam o fluxo completo home → detalhe → home.

---

## Phase 5: User Story 3 - Mostrar mais / Mostrar menos (Priority: P2)

**Goal**: No máximo 6 cards iniciais; botão alterna para todos e de volta, com gestão de foco.

**Independent Test**: [quickstart.md](./quickstart.md) passos 5 e 6.

### Implementation for User Story 3

- [X] T027 [US3] Em `src/components/ProjectsGrid/index.tsx`: `const INITIAL_VISIBLE = 6`; estado `expanded`; `visible = expanded ? projects : projects.slice(0, INITIAL_VISIBLE)`; se `projects.length > INITIAL_VISIBLE`, renderizar abaixo da `<ul>` um `<Action variant=…>` (mesma variante dos botões de texto existentes; conferir `src/components/Action`) com `aria-expanded={expanded}`, `aria-controls={listId}`, texto `labels.show_more_projects` / `labels.show_less_projects`, centralizado com `mt-8 lg:mt-10`.
- [X] T028 [US3] Em `src/components/ProjectsGrid/index.tsx`, gestão de foco (R8): ao expandir, após o render (`useEffect` disparado pela mudança de `expanded`, ignorando o primeiro render), focar o link do 7º card (ex.: `listRef.current?.querySelectorAll("li")[6]?.querySelector("a")?.focus()`); ao recolher, manter o foco no botão e chamar `buttonRef.current.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" })` (`usePrefersReducedMotion` de `@/hooks`).
- [ ] T029 [US3] Validar a US3 com [quickstart.md](./quickstart.md) passos 5 e 6 (testar com > 6 relações no slice; se não houver projetos suficientes, duplicar relações temporariamente em um rascunho/preview do Prismic).

**Checkpoint**: Todas as stories funcionam de forma independente.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T030 [P] Atualizar `docs/design-guidelines.md`: substituir a seção "ProjectsCarroussel / ProjectCard" por "ProjectsGrid / ProjectCard" (grade, stretched link, elevação, mostrar mais/menos e foco) e adicionar "ProjectGallery" e "Página de projeto" (layout `desk`, sem rolagem, descrição rolável focável, sem Footer); em "Textos e idiomas", trocar os placeholders citados (`project_position`, `show_more_tags` → `project_gallery_item`); em "Conteúdo editorial no Prismic", documentar o tipo `project` (uid minúsculo com hífens, título ≤ 70 em texto simples, brief ≤ 160, alt obrigatório também na galeria, vídeos só YouTube/Vimeo ou arquivo mp4/webm) e remover a regra "Heading 3 para títulos de projetos" e "descrições acima de 200 caracteres ganham ler mais"; remover a exceção do botão `+N` das tags em "Exceções registradas".
- [X] T031 [P] Remover de `src/types/` e do restante de `src/` qualquer referência remanescente aos rótulos removidos (`grep -rn "projects_carousel_label\|previous_project\|next_project\|project_position\|read_more\|read_less\|show_more_tags" src scripts`) e ao tipo `IProjectsTabsProps`.
- [ ] T032 Rodar `yarn check:labels`, `yarn lint`, `yarn build`; axe em `/pt-br` e `/pt-br/projects/<uid>` (`npx @axe-core/cli …`) sem violações sérias/críticas; Lighthouse mobile do detalhe (LCP < 2 s, SC-007). Registrar os resultados no PR.
- [ ] T033 Executar o roteiro completo de [quickstart.md](./quickstart.md) (passos 1–20) nos dois idiomas e marcar o checklist da spec.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001–T003, T005, T006 em paralelo → T004 → T007 (manual).
- **Foundational (Phase 2)**: depende de T004 (tipos). T008–T010 em paralelo; T011 e T012 independentes entre si.
- **US1 (Phase 3)**: depende da Phase 2. T018 (conteúdo) precisa de T007 e é pré-requisito para ver dados reais em T019.
- **US2 (Phase 4)**: depende da Phase 2 (T008, T009, T010, T011, T012). Não depende da US1 para ser testada (acesso direto pela URL), mas precisa de documentos `project` publicados (T018).
- **US3 (Phase 5)**: depende de T015 (US1).
- **Polish (Phase 6)**: depois das stories desejadas.

### User Story Dependencies

```text
Setup ──► Foundational ──┬──► US1 (grade) ──► US3 (mostrar mais/menos)
                         └──► US2 (detalhe)
T007 (👤 push) ──► T018 (👤 conteúdo) ──► validações T019 / T026 / T029
```

### Within Each User Story

- US1: T013 ∥ T014 → T015 → T016 → T017 → T019
- US2: T020 ∥ T021 → T022 → T023 → T024 → T025 → T026
- US3: T027 → T028 → T029

### Parallel Opportunities

- Phase 1: T001, T002, T003, T005, T006.
- Phase 2: T008, T009, T010 (e T011/T012).
- US1 e US2 podem ser desenvolvidas em paralelo após a Phase 2 (arquivos distintos; só `src/components/index.ts` e `src/utils/index.ts` são compartilhados: serializar essas edições).
- Phase 6: T030, T031.

---

## Parallel Example: User Story 2

```text
Task: "T020 [US2] Criar src/utils/gallery.ts (toGalleryMedia, parseVideoEmbed com allowlist)"
Task: "T021 [US2] Criar src/utils/getProject.ts (getByUID + fallback de idioma)"
# depois:
Task: "T022 [US2] Criar src/components/ProjectGallery/index.tsx"
```

## Parallel Example: User Story 1

```text
Task: "T013 [US1] fetchLinks em src/app/[lang]/page.tsx"
Task: "T014 [US1] Criar src/components/ProjectCard/index.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (incluindo T007 👤) → Phase 2.
2. Phase 3 (US1), com T018 👤 publicado.
3. **PARAR e VALIDAR**: grade na home; o clique leva a uma URL ainda 404. Aceitável só em preview; **não publicar** sem a US2, porque o clique no card quebraria.

### Incremental Delivery

1. Setup + Foundational.
2. US1 + US2 juntas → primeira entrega publicável (fluxo home ↔ detalhe completo).
3. US3 → entrega (necessária quando houver > 6 projetos).
4. Polish.

### Deploy order (obrigatória, [quickstart.md §0](./quickstart.md))

Push dos modelos (T007) → conteúdo publicado (T018) → deploy do código. Código antes do conteúdo = seção Projetos vazia.

---

## Notes

- [P] = arquivos diferentes, sem dependências pendentes.
- Tarefas 👤 exigem ação do dono no Prismic; o agente deve pedir e aguardar confirmação.
- Nenhum texto de interface no código: tudo via `ui_labels`.
- Nunca usar `dangerouslySetInnerHTML` com dados do Prismic (inclui `video_embed.html`).
- Commit após cada tarefa ou grupo lógico.
