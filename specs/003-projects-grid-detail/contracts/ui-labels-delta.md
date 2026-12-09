# Contract: `ui_labels` — alterações

Todos Key Text, em `customtypes/ui_labels/index.json`, preenchidos em **todos** os idiomas antes do deploy (o `yarn check:labels` roda no `prebuild`).

## Adicionados

| Campo | pt-br (sugestão) | en-us (sugestão) | Placeholders | Uso |
|---|---|---|---|---|
| `show_more_projects` | Mostrar mais | Show more | — | botão da grade (recolhida) |
| `show_less_projects` | Mostrar menos | Show less | — | botão da grade (expandida) |
| `back_to_home` | Voltar para o início | Back to home | — | link no topo do detalhe |
| `project_gallery_label` | Galeria do projeto | Project gallery | — | `aria-label` da galeria |
| `project_gallery_item` | Mídia {n} de {total} | Media {n} of {total} | `{n}`, `{total}` | nome de cada miniatura |
| `play_video` | Reproduzir vídeo | Play video | — | botão sobre o pôster do vídeo em destaque |
| `project_description_label` | Descrição do projeto | Project description | — | nome da área de descrição rolável |
| `view_repository` | Ver repositório | View repository | — | link com texto no detalhe (GitHub) |
| `view_project` | Ver projeto | View project | — | link com texto no detalhe (site) |
| `view_article` | Ver artigo | View article | — | link com texto no detalhe (artigo) |
| `view_video` | Ver vídeo | View video | — | link com texto no detalhe (vídeo) |
| `not_found_title` | Projeto não encontrado | Project not found | — | título da página 404 do projeto |
| `not_found_description` | Este projeto não existe ou foi removido. | This project doesn't exist or was removed. | — | texto da 404 (com link `back_to_home`) |

`scripts/check-prismic-labels.mjs` → `requiredPlaceholders`: remover `project_position`, `show_more_tags`; adicionar `project_gallery_item: ["{n}", "{total}"]`.

## Removidos (só usados pelo carrossel/card antigo)

`projects_carousel_label`, `previous_project`, `next_project`, `project_position`, `read_more`, `read_less`, `show_more_tags`.

## Mantidos e reutilizados

`link_github`, `link_website`, `link_paper`, `link_video`, `opens_in_new_tab`, `language_label`, `skip_to_content`, `loading`.
