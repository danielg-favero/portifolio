# Data Model: Grade de projetos e página de detalhes

**Feature**: [spec.md](./spec.md) | **Research**: [research.md](./research.md)

## 1. Custom type `project` (novo, repetível)

Contrato completo dos campos: [contracts/prismic-project.md](./contracts/prismic-project.md).

| Campo | Tipo Prismic | Obrigatório | Uso | Validação / regra |
|---|---|---|---|---|
| `uid` | UID | sim | slug na URL `/{lang}/projects/{uid}` | único por idioma; minúsculas e hífens (`microred`, `pnld`); igual entre idiomas sempre que possível |
| `title` | Key Text | sim | card (`h3`), detalhe (`h1`), `<title>` | ≤ 70 caracteres |
| `brief` | Key Text | recomendado | card | ≤ 160 caracteres; vazio → primeiro parágrafo de `description`, cortado em ~160 com "…" |
| `description` | Rich Text (`paragraph,strong,em,hyperlink,list-item,o-list-item`) | sim | detalhe (texto completo) | sem headings (hierarquia é do código) |
| `image` | Image | sim | thumbnail do card, fallback da galeria, OG image | alt obrigatório (guia editorial) |
| `tags` | Key Text | não | detalhe (todas), card (não exibe) | separadas por vírgula; vazias/duplicadas descartadas |
| `github_link`, `project_link`, `article_link`, `video_link` | Link (web) | não | card e detalhe | só os preenchidos viram botão |
| `gallery[]` | Group (repetível) | não | galeria do detalhe | ver §2 |
| `meta_title`, `meta_description` | Key Text (aba SEO) | não | `generateMetadata` | fallback: `title` / `brief` |

**Idiomas**: um documento por idioma, ligados como traduções. `alternate_languages[].uid` alimenta `hreflang` e o seletor de idioma.

## 2. Item da galeria (`project.gallery[]`)

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `image` | Image | sim | imagem exibida, ou pôster/miniatura do vídeo; alt obrigatório |
| `video_file` | Link to Media | não | mp4/webm; tem prioridade sobre `video_embed` |
| `video_embed` | Embed | não | só YouTube/Vimeo (allowlist); outro host → ignorado |

**Derivação** (`toGalleryMedia`, server):

```text
item → { kind: "video-file", src, poster, alt }     se video_file preenchido
     → { kind: "video-embed", embedSrc, poster, alt } se video_embed válido na allowlist
     → { kind: "image", image, alt }                  se image preenchida
     → descartado                                      caso contrário
lista vazia → [{ kind: "image", image: project.image }]
```

## 3. Slice `projects` (alterado)

| Onde | Antes | Depois |
|---|---|---|
| `primary.section_title` | Text | inalterado |
| `items[]` | `title`, `description`, `image`, `tags`, 4 links | **apenas** `project` (Content Relationship, `customtypes: ["project"]`) |

A ordem dos itens define a ordem da grade. Itens com relação vazia ou quebrada (documento despublicado) são descartados.

**Consulta da home** (`fetchLinks`): `project.title`, `project.brief`, `project.description` (só 1º elemento, para o fallback do brief), `project.image`, `project.github_link`, `project.project_link`, `project.article_link`, `project.video_link`.

## 4. View models (código)

```ts
// Card da home (derivado do Content Relationship)
type ProjectCardData = {
  uid: string;
  href: string;            // `/${lang}/projects/${uid}`
  title: string;
  brief: string;           // brief || excerpt(description[0])
  image: ImageField;
  links: ProjectLink[];    // só preenchidos, ordem: github, site, artigo, vídeo
};

type ProjectLink = { field: LinkField; icon: IconKeys; label: string };

// Página de detalhes
type ProjectDetailData = ProjectCardData & {
  description: RichTextField;
  tags: string[];
  media: GalleryMedia[];   // ≥ 1
};

type GalleryMedia =
  | { kind: "image"; image: ImageField }
  | { kind: "video-file"; src: string; poster: ImageField }
  | { kind: "video-embed"; embedSrc: string; provider: "youtube" | "vimeo"; poster: ImageField };
```

## 5. Estado de UI

| Componente | Estado | Transições |
|---|---|---|
| `ProjectsGrid` | `expanded: boolean` (inicial `false`) | `false → true`: renderiza todos, foco no 7º card · `true → false`: corta em 6, foco no botão, rola até ele se fora da vista. Botão só existe se `projects.length > 6`. |
| `ProjectGallery` | `activeIndex: number` (inicial `0`) | clique/Enter numa miniatura → `activeIndex = i`; vídeo anterior desmontado (para a reprodução). Setas ←/→ na lista de miniaturas movem o foco (roving tabindex). |

## 6. `ui_labels` (alterado)

Contrato: [contracts/ui-labels-delta.md](./contracts/ui-labels-delta.md).
