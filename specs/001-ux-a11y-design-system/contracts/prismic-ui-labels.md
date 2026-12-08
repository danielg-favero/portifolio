# Contract: textos de interface no Prismic

**Não há i18n local.** Idiomas e traduções vêm exclusivamente do Prismic: os idiomas disponíveis são os do repositório, e todo texto de interface (visível ou acessível) é um campo de um documento localizado. O código não contém strings de interface em nenhum idioma.

## Fontes de texto

| Texto | Origem no Prismic |
|---|---|
| Conteúdo das seções | slices do `homepage` (já existente) |
| Links do menu | `page_header.links` (já existente) |
| Título/descrição/imagem da página | `homepage` aba "SEO & Metadata": `meta_title`, `meta_description`, `meta_image` (já existentes, hoje não usados) |
| Rótulos de interface e acessibilidade | **novo** custom type singleton `ui_labels`, um documento por idioma |
| Idiomas disponíveis / `lang` da página | idiomas do repositório (`getRepository().languages`) e `doc.lang` |

## Custom type `ui_labels` (singleton, campos `Key Text`)

Cada idioma do repositório precisa de um documento `ui_labels` publicado com **todos** os campos preenchidos. Os exemplos abaixo são o conteúdo inicial sugerido para cadastrar no Prismic, não strings do código.

| Aba | API ID | Uso | pt-br (sugestão) | en-us (sugestão) |
|---|---|---|---|---|
| Geral | `language_name` | nome do idioma no seletor (no próprio idioma) | Português | English |
| Geral | `language_label` | `aria-label` do seletor de idioma | Idioma | Language |
| Geral | `loading` | indicador de carregamento | Carregando… | Loading… |
| Acessibilidade | `skip_to_content` | skip link | Pular para o conteúdo | Skip to content |
| Acessibilidade | `opens_in_new_tab` | sufixo de links externos | (abre em nova aba) | (opens in a new tab) |
| Navegação | `nav_label` | `aria-label` da navegação principal | Navegação principal | Main navigation |
| Navegação | `nav_open` / `nav_close` | botão do menu mobile | Abrir menu / Fechar menu | Open menu / Close menu |
| Hero | `social_linkedin` / `social_github` / `social_mail` | nome dos links sociais | LinkedIn / GitHub / E-mail | LinkedIn / GitHub / Email |
| Sobre | `download_hint` | complemento do botão de currículo | (download do currículo) | (résumé download) |
| Experiência | `experience_present` | experiência sem data de término | Atual | Present |
| Projetos | `projects_carousel_label` | rótulo do carrossel | Projetos | Projects |
| Projetos | `previous_project` / `next_project` | controles do carrossel | Projeto anterior / Próximo projeto | Previous project / Next project |
| Projetos | `project_position` | slide e live region; placeholders `{n}` e `{total}` | Projeto {n} de {total} | Project {n} of {total} |
| Projetos | `read_more` / `read_less` | disclosure da descrição | Ler mais / Ler menos | Read more / Read less |
| Projetos | `show_more_tags` | botão "+N"; placeholder `{n}` | Mostrar mais {n} tecnologias | Show {n} more technologies |
| Projetos | `link_github` / `link_website` / `link_paper` / `link_video` | links do cartão | Código no GitHub / Site do projeto / Artigo / Vídeo | Source on GitHub / Project website / Paper / Video |

## Regras de consumo

- `src/app/[lang]/layout.tsx` busca `ui_labels` do idioma da rota (com o `cache` já usado em `page.tsx`) e o expõe via `UiLabelsProvider` (contexto React) + hook `useUiLabels()`; componentes servidor recebem por props.
- O seletor de idioma busca `ui_labels` com `lang: "*"` para exibir o `language_name` de cada idioma.
- Placeholders (`{n}`, `{total}`) são substituídos por um helper `formatLabel(template, values)`; o texto em si vem sempre do Prismic.
- `<html lang>` usa `doc.lang` normalizado para BCP 47 (`pt-br` → `pt-BR`) — conversão de formato, não tradução. Datas usam `Intl.DateTimeFormat` com esse código (dados de locale do navegador, sem strings locais).
- Os objetos `translations` hoje embutidos em `MobileHeader` e `ProjectsCarroussel`, o mapa `localeLabels`/"Change language to" do `LanguageSwitcher`, "Ao Momento" do `ExperiencesCarroussel` e "Loading..." são removidos.
- **Campos vazios**: `scripts/check-prismic-labels.mjs` consulta o repositório e falha se algum idioma não tiver `ui_labels` publicado ou tiver campo vazio; roda antes do build (`prebuild`). Em runtime, campo vazio gera aviso no console de desenvolvimento.
- Adicionar um idioma = criar o idioma no Prismic e traduzir `homepage`, `page_header` e `ui_labels`; nenhuma mudança de código (exceto, se necessário, a lista de locales aceitos em `useLocale`/`AvailableLocales`, que deve passar a ser derivada do repositório).
