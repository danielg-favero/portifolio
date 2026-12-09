# Research: Grade de projetos e página de detalhes

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-08

Docs consultadas via Context7 (`/websites/prismic_io`): rotas com `:lang`/`:uid`, `generateStaticParams` com `lang: "*"`, `fetchLinks`.

---

## R1. Modelo de conteúdo: tipo `project` repetível + Content Relationship no slice

- **Decision**: Novo custom type **`project`** (repetível, com campo `uid`). O slice `projects` troca os campos por item por um único **Content Relationship** `project` (restrito ao tipo `project`). A home busca os dados do card com `fetchLinks`.
- **Rationale**: Decisão do dono (clarificação A). `uid` é o padrão do Prismic para documentos endereçáveis: único por tipo e idioma, validado pelo editor. A ordem dos cards continua sendo a ordem dos itens no slice (FR, Assumptions).
- **Alternatives considered**: (B) slug + brief no slice e galeria em outro documento: dados divididos, sem unicidade. (C) galeria aninhada no item do slice: o Prismic não permite group dentro de item repetível de slice no modelo legado e não garante slug único.

## R2. Carregar dados dos cards: `fetchLinks` vs. segunda consulta

- **Decision**: `getSingle("homepage", { lang, fetchLinks: [...] })` com os campos `project.title`, `project.brief`, `project.image`, `project.tags`, `project.github_link`, `project.project_link`, `project.article_link`, `project.video_link`.
- **Rationale**: Uma consulta só; o `uid`, `lang` e `url` do documento ligado já vêm no campo de relação. A limitação do `fetchLinks` ("rich text: só o primeiro elemento") é contornada porque `title` e `brief` serão **Key Text** (R3); a descrição completa (Rich Text) só é usada na página de detalhes, que busca o documento inteiro.
- **Alternatives considered**: `getAllByIDs` depois da home (2 consultas, mais código); `graphQuery` (sintaxe própria, sem ganho aqui).

## R3. Tipos de campo do `project`

- **Decision**: `title` Key Text; `brief` Key Text (≤ 160 caracteres, orientação editorial); `description` Rich Text (parágrafos, listas, links; sem heading1/2); `image` Image (destaque/thumbnail, alt obrigatório por guia); `tags` Key Text (vírgulas, como hoje); 4 links (Link, web); `gallery` Group repetível; aba "SEO" com `meta_title`, `meta_description` opcionais.
- **Rationale**: Key Text para título permite renderizar o nível de heading correto em cada contexto (`h3` no card, `h1` no detalhe) sem depender do editor, e funciona no `fetchLinks`. Mantém os mesmos campos de link para reaproveitar `LinkButton`/ícones/rótulos.
- **Alternatives considered**: manter `title` como Rich Text (nível de heading controlado pelo editor, quebra a hierarquia h1 no detalhe).

## R4. Galeria: imagens e vídeos

- **Decision**: Group `gallery` com `image` (Image, obrigatório: é a mídia ou o pôster/miniatura do vídeo), `video_file` (Link to Media, opcional, mp4/webm) e `video_embed` (Embed, opcional, YouTube/Vimeo). Regra: `video_file` > `video_embed` > imagem. Sem itens válidos → galeria de 1 item com `image` do projeto.
  - Arquivo: `<video controls preload="metadata" playsInline poster=…>`, sem `autoplay`.
  - Embed: **não** injetar o `html` do oEmbed. Extrair o ID do `embed_url` com allowlist (`youtube.com`, `youtu.be`, `vimeo.com`) e montar o `<iframe>` (`youtube-nocookie.com/embed/<id>` / `player.vimeo.com/video/<id>`) com `title`, `loading="lazy"`, `allow` mínimo e sem autoplay. URL fora da allowlist → item tratado como imagem.
  - O iframe/vídeo só é montado quando o item está em destaque (antes disso, mostra o pôster com ícone de play).
- **Rationale**: Atende FR-014/015/022 sem dependência nova. Evitar `dangerouslySetInnerHTML` com HTML vindo do CMS segue o charter de segurança do projeto (hardening anterior). Montar só o item ativo poupa rede e CPU.
- **Alternatives considered**: Embla para a galeria (já instalado; desnecessário para "destaque + miniaturas"); renderizar `embed.html` (XSS se o oEmbed for adulterado, iframe sem controle de atributos).

## R5. Rota e i18n

- **Decision**: `src/app/[lang]/projects/[uid]/page.tsx`. Route resolver novo `{ type: "project", path: "/:lang/projects/:uid" }` em `src/prismicio.ts`. `generateStaticParams` com `getAllByType("project", { lang: "*" })` → `{ lang, uid }`. Busca: `getByUID("project", uid, { lang })`; em `NotFoundError`, tenta o idioma padrão (`repository.languages[0]`) e, se falhar, `notFound()`.
- **Rationale**: Padrão do guia Next.js do Prismic. O middleware já reescreve `/projects/x` sem idioma para o idioma padrão. `revalidateTag("prismic")` já cobre os novos documentos.
- **Alternatives considered**: `:lang?` (o site sempre usa o prefixo de idioma; manteria inconsistência).

## R6. Página sem rolagem no desktop e Footer

- **Decision**: Mover `<Footer />` do `src/app/[lang]/layout.tsx` para `src/app/[lang]/page.tsx` (home). A página de detalhes usa `min-h-[100dvh]` no mobile e, a partir de `lg` **e** `min-height: 700px` (variante arbitrária `[@media(min-width:1024px)_and_(min-height:700px)]`, registrada como screen `desk` no Tailwind), `h-[100dvh] overflow-hidden` com grid `grid-rows-[auto_1fr]` e duas colunas `minmax(0,1.25fr) minmax(0,1fr)`.
  - Coluna da galeria: destaque com `flex-1 min-h-0` e `object-contain` (encolhe com a altura), faixa de miniaturas com altura fixa e `overflow-x-auto`.
  - Coluna de detalhes: título, tags e links fixos; descrição com `min-h-0 overflow-y-auto` (rolagem interna, foco por teclado com `tabIndex=0` + rótulo).
- **Rationale**: O footer no layout raiz geraria rolagem na página de detalhes (FR-017). `dvh` evita o salto da barra do navegador móvel. Tailwind 3.3 não tem `h-dvh`; usa-se valor arbitrário. A condição de altura reflete a Assumption "~700px".
- **Alternatives considered**: route groups `(home)` com layout próprio (mais arquivos para um único componente); `position: fixed` no footer (esconderia conteúdo).

## R7. Card clicável com links internos

- **Decision**: Padrão "stretched link": o título do card é um `next/link` para a página do projeto com `after:absolute after:inset-0`; os botões de link externo ficam em `relative z-10`. O `<article>` recebe a elevação `motion-safe:hover:scale-105 motion-safe:active:scale-95` (mesmas classes da OnTv) e `focus-within` com anel visível.
- **Rationale**: Evita `<a>` aninhado (HTML inválido) e mantém um nome acessível claro (o título). Clique fora dos botões navega (FR-005).
- **Alternatives considered**: `onClick` com `router.push` no `<article>` (não acessível por teclado, sem abrir em nova aba).

## R8. Mostrar mais / Mostrar menos

- **Decision**: Client component `ProjectsGrid` com estado `expanded`; corte em `INITIAL_VISIBLE = 6`. Botão `Action` com `aria-expanded` e `aria-controls` apontando para a `<ul>`. Ao expandir, foco vai para o link do 7º card. Ao recolher, foco volta ao botão e `scrollIntoView({ block: "nearest" })` (instantâneo com movimento reduzido).
- **Rationale**: Os cards ocultos não são renderizados (lista curta, SSR com os 6 primeiros; nenhum conteúdo importante só no cliente). Gestão de foco evita o visitante "perdido" abaixo (cenário 3 da US3).
- **Alternatives considered**: CSS `hidden` nos itens 7+ (todos no DOM; aceitável, mas sem ganho).

## R9. Rótulos de interface (`ui_labels`)

- **Decision**: Adicionar `show_more_projects`, `show_less_projects`, `back_to_home`, `project_gallery_label`, `project_gallery_item` (`{n}`, `{total}`), `play_video`, `project_description_label`, `not_found_title`, `not_found_description`. Remover os rótulos só do carrossel: `projects_carousel_label`, `previous_project`, `next_project`, `project_position`, `read_more`, `read_less`, `show_more_tags`. Atualizar `requiredPlaceholders` em `scripts/check-prismic-labels.mjs`.
- **Rationale**: Regra do guia: nenhum texto de interface no código. O `yarn check:labels` (prebuild) passa a exigir os novos campos.
- **Alternatives considered**: manter rótulos obsoletos (lixo no CMS e no check).

## R10. Migração dos projetos existentes

- **Decision**: Migração manual no Prismic (poucos projetos): para cada item do slice e cada idioma, criar um documento `project` (copiando título como texto, descrição, imagem, tags, links), definir `uid` (ex.: `microred`, `pnld`), escrever `brief`, ligar traduções entre idiomas, depois trocar os itens do slice pela relação. Ordem de deploy no [quickstart.md](./quickstart.md): enviar tipos → criar/publicar conteúdo → publicar código.
- **Rationale**: Volume pequeno; script de Migration API exigiria token de escrita e código descartável.
- **Alternatives considered**: script com `@prismicio/client` `Migration` (vale a pena só com dezenas de projetos).

## R11. Metadados da página de detalhes

- **Decision**: `generateMetadata` na página: título = `meta_title || title`, descrição = `meta_description || brief`, imagem OG = `image`, `alternates.canonical` = `/{lang}/projects/{uid}` e `languages` a partir de `alternate_languages` (que trazem `uid`). O `LanguageSwitcher` passa a usar `Locales.url` (já existente no tipo) como destino: home continua `url = lang`; detalhe usa `url = {lang}/projects/{uid}`.
- **Rationale**: FR-021; troca de idioma mantém o visitante no mesmo projeto.
