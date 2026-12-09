# Contract: UI — grade de projetos e página de detalhes

## Rotas

| URL | Resultado |
|---|---|
| `/{lang}` | home; seção `#projects` com a grade |
| `/{lang}/projects/{uid}` | página de detalhes (200) |
| `/projects/{uid}` | reescrita pelo middleware para o idioma padrão |
| `/{lang}/projects/{uid}` sem documento no idioma | documento do idioma padrão (200) |
| `/{lang}/projects/{inexistente}` | `not-found` (404) |

## Grade (`src/components/ProjectsGrid`)

```text
<Section id="projects" background="projects">
  <SectionTitle/>                                   (h2)
  <ul id={listId} class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
    <li><ProjectCard/></li> × min(6, n) | n
  </ul>
  [n > 6] <Action aria-expanded aria-controls={listId}>show_more_projects | show_less_projects</Action>
```

- Breakpoint de 2 colunas: `lg` (1024px), mesmo de "desktop" no restante do site.
- Cada `<li>` em `FadeIn`.

## Card (`src/components/ProjectCard`)

```text
<article class="relative flex flex-col min-[420px]:flex-row rounded-sm bg-surface-raised
                motion-safe:transition-transform motion-safe:duration-fast
                motion-safe:hover:scale-105 motion-safe:active:scale-95
                focus-within:ring-…">
  <PrismicImage  class="min-[420px]:w-2/5 aspect-video min-[420px]:aspect-auto object-cover"/>  (alt do CMS)
  <div class="flex flex-col gap-4 p-5 lg:p-6 grow">
    <h3><Link href="/{lang}/projects/{uid}" class="after:absolute after:inset-0">{title}</Link></h3>
    <p class="line-clamp-3">{brief}</p>
    <ul class="relative z-10 mt-auto flex justify-end gap-1">  LinkButton × links preenchidos
```

- Imagem à esquerda a partir de 420px (a maioria dos celulares); empilhada só abaixo disso, ex.: 320px ou zoom 200% (FR-003).
- Clique em qualquer área exceto os botões → detalhe. Botões externos: nova aba, nome = `link_*` + `opens_in_new_tab`.
- Alturas uniformes por linha da grade (`h-full` no `article`, `line-clamp-3` no brief).
- Com movimento reduzido: sem escala.

## Página de detalhes (`src/app/[lang]/projects/[uid]/page.tsx`)

```text
<SkipLink/> (do layout)
<div class="relative isolate min-h-[100dvh] desk:h-[100dvh] desk:overflow-hidden">
  <SectionBackground preset="projects"/>
  <header>  <Link href="/{lang}#projects">← back_to_home</Link>  <LanguageSwitcher url=lang/projects/uid/>
  <main id="main-content" class="grid desk:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] desk:min-h-0 gap-6 lg:gap-10">
    <ProjectGallery/>                                        (coluna 1)
    <div class="flex flex-col gap-4 desk:min-h-0">          (coluna 2)
      <h1>{title}</h1>
      <ul> Badge × todas as tags (flex-wrap) </ul>
      <div tabIndex=0 role="region" aria-label=project_description_label
           class="desk:min-h-0 desk:overflow-y-auto"> RichText(description) </div>
      <ul> LinkButton × links </ul>
```

- `desk` = `(min-width: 1024px) and (min-height: 700px)`: sem rolagem da página (FR-017). Abaixo: colunas empilhadas, rolagem normal (FR-018).
- Sem `Footer` nesta página.
- Ordem do DOM = ordem visual: voltar → galeria → título → tags → descrição → links.

## Galeria (`src/components/ProjectGallery`, client)

```text
<section aria-label=project_gallery_label class="flex flex-col gap-3 desk:min-h-0">
  <figure class="desk:flex-1 desk:min-h-0 aspect-video desk:aspect-auto">   mídia ativa
     image      → PrismicImage object-contain, priority no 1º item
     video-file → <video controls preload="metadata" playsInline poster>   (sem autoplay)
     video-embed→ pôster + botão play_video; ao acionar → <iframe src=embedSrc title=title loading=lazy>
  [media.length > 1]
  <ul class="flex gap-2 overflow-x-auto h-16 lg:h-20 shrink-0">
     <li><button aria-label="project_gallery_item {n}/{total}" aria-current={active} > miniatura
```

- Teclado: Tab entra na miniatura ativa; ←/→/Home/End movem entre miniaturas; Enter/Espaço ativa.
- Trocar de item desmonta o vídeo anterior (para a reprodução).
- Com movimento reduzido: troca instantânea.
- Miniatura ativa com borda `action-bg` (indicador não só por cor: também `aria-current` e opacidade).
