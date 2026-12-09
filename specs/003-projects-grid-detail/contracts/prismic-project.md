# Contract: Prismic — custom type `project` e slice `projects`

Fonte de verdade: arquivos versionados pelo Slice Machine. Mudanças são enviadas pelo Slice Machine (`yarn slicemachine`) **antes** de publicar o código.

## `customtypes/project/index.json` (novo)

```jsonc
{
  "id": "project",
  "label": "Project",
  "repeatable": true,
  "status": true,
  "format": "custom",
  "json": {
    "Main": {
      "uid":         { "type": "UID",   "config": { "label": "Slug (URL)" } },
      "title":       { "type": "Text",  "config": { "label": "Title" } },
      "brief":       { "type": "Text",  "config": { "label": "Brief (card, ≤ 160)" } },
      "description": { "type": "StructuredText", "config": {
        "label": "Description",
        "multi": "paragraph,strong,em,hyperlink,list-item,o-list-item"
      } },
      "image":       { "type": "Image", "config": { "label": "Featured image", "constraint": {}, "thumbnails": [] } },
      "tags":        { "type": "Text",  "config": { "label": "Tags (comma separated)" } },
      "github_link":  { "type": "Link", "config": { "label": "GitHub Link",  "select": null } },
      "project_link": { "type": "Link", "config": { "label": "Project Link", "select": null } },
      "article_link": { "type": "Link", "config": { "label": "Article Link", "select": null } },
      "video_link":   { "type": "Link", "config": { "label": "Video Link",   "select": null } }
    },
    "Gallery": {
      "gallery": { "type": "Group", "config": { "label": "Gallery", "repeat": true, "fields": {
        "image":       { "type": "Image", "config": { "label": "Image / video poster", "constraint": {}, "thumbnails": [] } },
        "video_file":  { "type": "Link",  "config": { "label": "Video file (mp4/webm)", "select": "media" } },
        "video_embed": { "type": "Embed", "config": { "label": "Video embed (YouTube/Vimeo)" } }
      } } }
    },
    "SEO": {
      "meta_title":       { "type": "Text", "config": { "label": "Meta Title" } },
      "meta_description": { "type": "Text", "config": { "label": "Meta Description" } }
    }
  }
}
```

## `src/slices/Projects/model.json` (alterado)

`primary.section_title` inalterado. `items` passa a ter **somente**:

```json
"project": {
  "type": "Link",
  "config": { "label": "Project", "select": "document", "customtypes": ["project"] }
}
```

`mocks.json` regenerado pelo Slice Machine.

## Route resolver (`src/prismicio.ts`)

```ts
{ type: "project", path: "/:lang/projects/:uid" }
```

## Consultas

| Onde | Chamada |
|---|---|
| Home (`src/app/[lang]/page.tsx`) | `getSingle("homepage", { lang, fetchLinks: PROJECT_CARD_FIELDS })` |
| Detalhe | `getByUID("project", uid, { lang })` → fallback idioma padrão → `notFound()` |
| `generateStaticParams` | `getAllByType("project", { lang: "*" })` → `{ lang, uid }` |

`PROJECT_CARD_FIELDS` = `project.title`, `project.brief`, `project.description`, `project.image`, `project.github_link`, `project.project_link`, `project.article_link`, `project.video_link`.

## Tipos gerados

`prismicio-types.d.ts` regenerado pelo Slice Machine (`ProjectDocument`, `ProjectDocumentDataGalleryItem`, `ProjectsSliceDefaultItem.project`).
