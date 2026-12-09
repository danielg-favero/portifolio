import type * as prismic from "@prismicio/client";

type Simplify<T> = { [KeyType in keyof T]: T[KeyType] };

type HomepageDocumentDataSlicesSlice =
  | OnTvSlice
  | ProfessionalSlice
  | ProjectsSlice
  | AboutSlice
  | HeroSlice;

/**
 * Content for Homepage documents
 */
interface HomepageDocumentData {
  /**
   * Slice Zone field in *Homepage*
   *
   * - **Field Type**: Slice Zone
   * - **Placeholder**: *None*
   * - **API ID Path**: homepage.slices[]
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#slices
   */
  slices: prismic.SliceZone<HomepageDocumentDataSlicesSlice> /**
   * Meta Description field in *Homepage*
   *
   * - **Field Type**: Text
   * - **Placeholder**: A brief summary of the page
   * - **API ID Path**: homepage.meta_description
   * - **Tab**: SEO & Metadata
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  meta_description: prismic.KeyTextField;

  /**
   * Meta Image field in *Homepage*
   *
   * - **Field Type**: Image
   * - **Placeholder**: *None*
   * - **API ID Path**: homepage.meta_image
   * - **Tab**: SEO & Metadata
   * - **Documentation**: https://prismic.io/docs/field#image
   */
  meta_image: prismic.ImageField<never>;

  /**
   * Meta Title field in *Homepage*
   *
   * - **Field Type**: Text
   * - **Placeholder**: A title of the page used for social media and search engines
   * - **API ID Path**: homepage.meta_title
   * - **Tab**: SEO & Metadata
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  meta_title: prismic.KeyTextField;
}

/**
 * Homepage document from Prismic
 *
 * - **API ID**: `homepage`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/custom-types
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type HomepageDocument<Lang extends string = string> =
  prismic.PrismicDocumentWithoutUID<
    Simplify<HomepageDocumentData>,
    "homepage",
    Lang
  >;

/**
 * Item in *Page Header → Links*
 */
export interface PageHeaderDocumentDataLinksItem {
  /**
   * Label field in *Page Header → Links*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: page_header.links[].label
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  label: prismic.KeyTextField;

  /**
   * Internal Link field in *Page Header → Links*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: page_header.links[].internal_link
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  internal_link: prismic.LinkField;
}

/**
 * Content for Page Header documents
 */
interface PageHeaderDocumentData {
  /**
   * Links field in *Page Header*
   *
   * - **Field Type**: Group
   * - **Placeholder**: *None*
   * - **API ID Path**: page_header.links[]
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#group
   */
  links: prismic.GroupField<Simplify<PageHeaderDocumentDataLinksItem>>;
}

/**
 * Page Header document from Prismic
 *
 * - **API ID**: `page_header`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/custom-types
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type PageHeaderDocument<Lang extends string = string> =
  prismic.PrismicDocumentWithoutUID<
    Simplify<PageHeaderDocumentData>,
    "page_header",
    Lang
  >;

/**
 * Item in *Project → Gallery*
 */
export interface ProjectDocumentDataGalleryItem {
  /**
   * Image / video poster field in *Project → Gallery*
   *
   * - **Field Type**: Image
   * - **Placeholder**: *None*
   * - **API ID Path**: project.gallery[].image
   * - **Documentation**: https://prismic.io/docs/field#image
   */
  image: prismic.ImageField<never>;

  /**
   * Video file (mp4/webm) field in *Project → Gallery*
   *
   * - **Field Type**: Link to Media
   * - **Placeholder**: *None*
   * - **API ID Path**: project.gallery[].video_file
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  video_file: prismic.LinkToMediaField;

  /**
   * Video embed (YouTube/Vimeo) field in *Project → Gallery*
   *
   * - **Field Type**: Embed
   * - **Placeholder**: *None*
   * - **API ID Path**: project.gallery[].video_embed
   * - **Documentation**: https://prismic.io/docs/field#embed
   */
  video_embed: prismic.EmbedField;
}

/**
 * Content for Project documents
 */
interface ProjectDocumentData {
  /**
   * Title field in *Project*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: project.title
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  title: prismic.KeyTextField;

  /**
   * Brief (card, ≤ 160) field in *Project*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: project.brief
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  brief: prismic.KeyTextField;

  /**
   * Description field in *Project*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: project.description
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  description: prismic.RichTextField;

  /**
   * Featured image field in *Project*
   *
   * - **Field Type**: Image
   * - **Placeholder**: *None*
   * - **API ID Path**: project.image
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#image
   */
  image: prismic.ImageField<never>;

  /**
   * Tags (comma separated) field in *Project*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: project.tags
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  tags: prismic.KeyTextField;

  /**
   * GitHub Link field in *Project*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: project.github_link
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  github_link: prismic.LinkField;

  /**
   * Project Link field in *Project*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: project.project_link
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  project_link: prismic.LinkField;

  /**
   * Article Link field in *Project*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: project.article_link
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  article_link: prismic.LinkField;

  /**
   * Video Link field in *Project*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: project.video_link
   * - **Tab**: Main
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  video_link: prismic.LinkField /**
   * Gallery field in *Project*
   *
   * - **Field Type**: Group
   * - **Placeholder**: *None*
   * - **API ID Path**: project.gallery[]
   * - **Tab**: Gallery
   * - **Documentation**: https://prismic.io/docs/field#group
   */;
  gallery: prismic.GroupField<Simplify<ProjectDocumentDataGalleryItem>> /**
   * Meta Title field in *Project*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: project.meta_title
   * - **Tab**: SEO
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  meta_title: prismic.KeyTextField;

  /**
   * Meta Description field in *Project*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: project.meta_description
   * - **Tab**: SEO
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  meta_description: prismic.KeyTextField;
}

/**
 * Project document from Prismic
 *
 * - **API ID**: `project`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/custom-types
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type ProjectDocument<Lang extends string = string> =
  prismic.PrismicDocumentWithUID<
    Simplify<ProjectDocumentData>,
    "project",
    Lang
  >;

/**
 * Content for UI Labels documents
 */
interface UiLabelsDocumentData {
  /**
   * Language Name field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Nome do idioma no próprio idioma (ex.: Português)
   * - **API ID Path**: ui_labels.language_name
   * - **Tab**: Geral
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  language_name: prismic.KeyTextField;

  /**
   * Language Label field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Rótulo do seletor de idioma
   * - **API ID Path**: ui_labels.language_label
   * - **Tab**: Geral
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  language_label: prismic.KeyTextField;

  /**
   * Loading field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Texto do indicador de carregamento
   * - **API ID Path**: ui_labels.loading
   * - **Tab**: Geral
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  loading: prismic.KeyTextField /**
   * Skip To Content field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link para pular ao conteúdo
   * - **API ID Path**: ui_labels.skip_to_content
   * - **Tab**: Acessibilidade
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  skip_to_content: prismic.KeyTextField;

  /**
   * Opens In New Tab field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Sufixo de links externos
   * - **API ID Path**: ui_labels.opens_in_new_tab
   * - **Tab**: Acessibilidade
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  opens_in_new_tab: prismic.KeyTextField /**
   * Nav Label field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Nome da navegação principal
   * - **API ID Path**: ui_labels.nav_label
   * - **Tab**: Navegação
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  nav_label: prismic.KeyTextField;

  /**
   * Nav Open field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Botão que abre o menu mobile
   * - **API ID Path**: ui_labels.nav_open
   * - **Tab**: Navegação
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  nav_open: prismic.KeyTextField;

  /**
   * Nav Close field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Botão que fecha o menu mobile
   * - **API ID Path**: ui_labels.nav_close
   * - **Tab**: Navegação
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  nav_close: prismic.KeyTextField /**
   * Social LinkedIn field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Nome do link do LinkedIn
   * - **API ID Path**: ui_labels.social_linkedin
   * - **Tab**: Hero
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  social_linkedin: prismic.KeyTextField;

  /**
   * Social GitHub field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Nome do link do GitHub
   * - **API ID Path**: ui_labels.social_github
   * - **Tab**: Hero
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  social_github: prismic.KeyTextField;

  /**
   * Social Mail field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Nome do link de e-mail
   * - **API ID Path**: ui_labels.social_mail
   * - **Tab**: Hero
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  social_mail: prismic.KeyTextField /**
   * Download Hint field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Complemento do botão de currículo
   * - **API ID Path**: ui_labels.download_hint
   * - **Tab**: Sobre
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  download_hint: prismic.KeyTextField /**
   * Experience Present field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Experiência sem data de término
   * - **API ID Path**: ui_labels.experience_present
   * - **Tab**: Experiência
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  experience_present: prismic.KeyTextField /**
   * Link GitHub field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do código
   * - **API ID Path**: ui_labels.link_github
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */;
  link_github: prismic.KeyTextField;

  /**
   * Link Website field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do site
   * - **API ID Path**: ui_labels.link_website
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  link_website: prismic.KeyTextField;

  /**
   * Link Paper field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do artigo
   * - **API ID Path**: ui_labels.link_paper
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  link_paper: prismic.KeyTextField;

  /**
   * Link Video field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do vídeo
   * - **API ID Path**: ui_labels.link_video
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  link_video: prismic.KeyTextField;

  /**
   * Show More Projects field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Botão que expande a grade
   * - **API ID Path**: ui_labels.show_more_projects
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  show_more_projects: prismic.KeyTextField;

  /**
   * Show Less Projects field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Botão que recolhe a grade
   * - **API ID Path**: ui_labels.show_less_projects
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  show_less_projects: prismic.KeyTextField;

  /**
   * Back To Home field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link de volta ao início na página do projeto
   * - **API ID Path**: ui_labels.back_to_home
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  back_to_home: prismic.KeyTextField;

  /**
   * Project Gallery Label field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Nome da galeria do projeto
   * - **API ID Path**: ui_labels.project_gallery_label
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  project_gallery_label: prismic.KeyTextField;

  /**
   * Project Gallery Item field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Use {n} e {total}
   * - **API ID Path**: ui_labels.project_gallery_item
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  project_gallery_item: prismic.KeyTextField;

  /**
   * Play Video field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Botão de reproduzir vídeo
   * - **API ID Path**: ui_labels.play_video
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  play_video: prismic.KeyTextField;

  /**
   * Project Description Label field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Nome da área de descrição
   * - **API ID Path**: ui_labels.project_description_label
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  project_description_label: prismic.KeyTextField;

  /**
   * Not Found Title field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Título da página de projeto não encontrado
   * - **API ID Path**: ui_labels.not_found_title
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  not_found_title: prismic.KeyTextField;

  /**
   * Not Found Description field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Texto da página de projeto não encontrado
   * - **API ID Path**: ui_labels.not_found_description
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  not_found_description: prismic.KeyTextField;

  /**
   * View Repository field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do código (texto visível)
   * - **API ID Path**: ui_labels.view_repository
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  view_repository: prismic.KeyTextField;

  /**
   * View Project field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do site (texto visível)
   * - **API ID Path**: ui_labels.view_project
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  view_project: prismic.KeyTextField;

  /**
   * View Article field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do artigo (texto visível)
   * - **API ID Path**: ui_labels.view_article
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  view_article: prismic.KeyTextField;

  /**
   * View Video field in *UI Labels*
   *
   * - **Field Type**: Text
   * - **Placeholder**: Link do vídeo (texto visível)
   * - **API ID Path**: ui_labels.view_video
   * - **Tab**: Projetos
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  view_video: prismic.KeyTextField;
}

/**
 * UI Labels document from Prismic
 *
 * - **API ID**: `ui_labels`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/custom-types
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type UiLabelsDocument<Lang extends string = string> =
  prismic.PrismicDocumentWithoutUID<
    Simplify<UiLabelsDocumentData>,
    "ui_labels",
    Lang
  >;

export type AllDocumentTypes =
  | HomepageDocument
  | PageHeaderDocument
  | ProjectDocument
  | UiLabelsDocument;

/**
 * Primary content in *About → Default → Primary*
 */
export interface AboutSliceDefaultPrimary {
  /**
   * Abstract field in *About → Default → Primary*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: about.default.primary.abstract
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  abstract: prismic.RichTextField;

  /**
   * Curriculum field in *About → Default → Primary*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: about.default.primary.curriculum
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  curriculum: prismic.LinkField;

  /**
   * Section Title field in *About → Default → Primary*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: about.default.primary.section_title
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  section_title: prismic.KeyTextField;

  /**
   * Curriculum Label field in *About → Default → Primary*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: about.default.primary.curriculum_label
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  curriculum_label: prismic.KeyTextField;
}

/**
 * Primary content in *About → Items*
 */
export interface AboutSliceDefaultItem {
  /**
   * Information field in *About → Items*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: about.items[].information
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  information: prismic.RichTextField;

  /**
   * Icon field in *About → Items*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: about.items[].icon
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  icon: prismic.KeyTextField;
}

/**
 * Default variation for About Slice
 *
 * - **API ID**: `default`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type AboutSliceDefault = prismic.SharedSliceVariation<
  "default",
  Simplify<AboutSliceDefaultPrimary>,
  Simplify<AboutSliceDefaultItem>
>;

/**
 * Slice variation for *About*
 */
type AboutSliceVariation = AboutSliceDefault;

/**
 * About Shared Slice
 *
 * - **API ID**: `about`
 * - **Description**: About
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type AboutSlice = prismic.SharedSlice<"about", AboutSliceVariation>;

/**
 * Primary content in *Hero → Default → Primary*
 */
export interface HeroSliceDefaultPrimary {
  /**
   * Title field in *Hero → Default → Primary*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: hero.default.primary.title
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  title: prismic.RichTextField;

  /**
   * Description field in *Hero → Default → Primary*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: hero.default.primary.description
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  description: prismic.KeyTextField;

  /**
   * Greetings field in *Hero → Default → Primary*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: hero.default.primary.greetings
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  greetings: prismic.KeyTextField;
}

/**
 * Primary content in *Hero → Items*
 */
export interface HeroSliceDefaultItem {
  /**
   * Social Link field in *Hero → Items*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: hero.items[].sociallink
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  sociallink: prismic.LinkField;

  /**
   * Icon field in *Hero → Items*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: hero.items[].icon
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  icon: prismic.KeyTextField;
}

/**
 * Default variation for Hero Slice
 *
 * - **API ID**: `default`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type HeroSliceDefault = prismic.SharedSliceVariation<
  "default",
  Simplify<HeroSliceDefaultPrimary>,
  Simplify<HeroSliceDefaultItem>
>;

/**
 * Slice variation for *Hero*
 */
type HeroSliceVariation = HeroSliceDefault;

/**
 * Hero Shared Slice
 *
 * - **API ID**: `hero`
 * - **Description**: Hero
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type HeroSlice = prismic.SharedSlice<"hero", HeroSliceVariation>;

/**
 * Primary content in *OnTv → Default → Primary*
 */
export interface OnTvSliceDefaultPrimary {
  /**
   * Section Title field in *OnTv → Default → Primary*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: on_tv.default.primary.section_title
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  section_title: prismic.KeyTextField;
}

/**
 * Primary content in *OnTv → Items*
 */
export interface OnTvSliceDefaultItem {
  /**
   * Post Title field in *OnTv → Items*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: on_tv.items[].post_title
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  post_title: prismic.RichTextField;

  /**
   * Thumbnail field in *OnTv → Items*
   *
   * - **Field Type**: Image
   * - **Placeholder**: *None*
   * - **API ID Path**: on_tv.items[].thumbnail
   * - **Documentation**: https://prismic.io/docs/field#image
   */
  thumbnail: prismic.ImageField<never>;

  /**
   * Link field in *OnTv → Items*
   *
   * - **Field Type**: Link
   * - **Placeholder**: *None*
   * - **API ID Path**: on_tv.items[].link
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  link: prismic.LinkField;

  /**
   * Post Type field in *OnTv → Items*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: on_tv.items[].post_type
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  post_type: prismic.KeyTextField;
}

/**
 * Default variation for OnTv Slice
 *
 * - **API ID**: `default`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type OnTvSliceDefault = prismic.SharedSliceVariation<
  "default",
  Simplify<OnTvSliceDefaultPrimary>,
  Simplify<OnTvSliceDefaultItem>
>;

/**
 * Slice variation for *OnTv*
 */
type OnTvSliceVariation = OnTvSliceDefault;

/**
 * OnTv Shared Slice
 *
 * - **API ID**: `on_tv`
 * - **Description**: OnTv
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type OnTvSlice = prismic.SharedSlice<"on_tv", OnTvSliceVariation>;

/**
 * Primary content in *Professional → Default → Primary*
 */
export interface ProfessionalSliceDefaultPrimary {
  /**
   * Section Title field in *Professional → Default → Primary*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: professional.default.primary.section_title
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  section_title: prismic.KeyTextField;
}

/**
 * Primary content in *Professional → Items*
 */
export interface ProfessionalSliceDefaultItem {
  /**
   * Description field in *Professional → Items*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: professional.items[].description
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  description: prismic.RichTextField;

  /**
   * Title field in *Professional → Items*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: professional.items[].title
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  title: prismic.RichTextField;

  /**
   * Start Date field in *Professional → Items*
   *
   * - **Field Type**: Date
   * - **Placeholder**: *None*
   * - **API ID Path**: professional.items[].start_date
   * - **Documentation**: https://prismic.io/docs/field#date
   */
  start_date: prismic.DateField;

  /**
   * End Date field in *Professional → Items*
   *
   * - **Field Type**: Date
   * - **Placeholder**: *None*
   * - **API ID Path**: professional.items[].end_date
   * - **Documentation**: https://prismic.io/docs/field#date
   */
  end_date: prismic.DateField;

  /**
   * Tags field in *Professional → Items*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: professional.items[].tags
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  tags: prismic.KeyTextField;

  /**
   * Company Name field in *Professional → Items*
   *
   * - **Field Type**: Rich Text
   * - **Placeholder**: *None*
   * - **API ID Path**: professional.items[].company_name
   * - **Documentation**: https://prismic.io/docs/field#rich-text-title
   */
  company_name: prismic.RichTextField;
}

/**
 * Default variation for Professional Slice
 *
 * - **API ID**: `default`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type ProfessionalSliceDefault = prismic.SharedSliceVariation<
  "default",
  Simplify<ProfessionalSliceDefaultPrimary>,
  Simplify<ProfessionalSliceDefaultItem>
>;

/**
 * Slice variation for *Professional*
 */
type ProfessionalSliceVariation = ProfessionalSliceDefault;

/**
 * Professional Shared Slice
 *
 * - **API ID**: `professional`
 * - **Description**: Professional
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type ProfessionalSlice = prismic.SharedSlice<
  "professional",
  ProfessionalSliceVariation
>;

/**
 * Primary content in *Projects → Default → Primary*
 */
export interface ProjectsSliceDefaultPrimary {
  /**
   * Section Title field in *Projects → Default → Primary*
   *
   * - **Field Type**: Text
   * - **Placeholder**: *None*
   * - **API ID Path**: projects.default.primary.section_title
   * - **Documentation**: https://prismic.io/docs/field#key-text
   */
  section_title: prismic.KeyTextField;
}

/**
 * Primary content in *Projects → Items*
 */
export interface ProjectsSliceDefaultItem {
  /**
   * Project field in *Projects → Items*
   *
   * - **Field Type**: Content Relationship
   * - **Placeholder**: *None*
   * - **API ID Path**: projects.items[].project
   * - **Documentation**: https://prismic.io/docs/field#link-content-relationship
   */
  project: prismic.ContentRelationshipField<"project">;
}

/**
 * Default variation for Projects Slice
 *
 * - **API ID**: `default`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type ProjectsSliceDefault = prismic.SharedSliceVariation<
  "default",
  Simplify<ProjectsSliceDefaultPrimary>,
  Simplify<ProjectsSliceDefaultItem>
>;

/**
 * Slice variation for *Projects*
 */
type ProjectsSliceVariation = ProjectsSliceDefault;

/**
 * Projects Shared Slice
 *
 * - **API ID**: `projects`
 * - **Description**: Projects
 * - **Documentation**: https://prismic.io/docs/slice
 */
export type ProjectsSlice = prismic.SharedSlice<
  "projects",
  ProjectsSliceVariation
>;

declare module "@prismicio/client" {
  interface CreateClient {
    (
      repositoryNameOrEndpoint: string,
      options?: prismic.ClientConfig,
    ): prismic.Client<AllDocumentTypes>;
  }

  interface CreateWriteClient {
    (
      repositoryNameOrEndpoint: string,
      options: prismic.WriteClientConfig,
    ): prismic.WriteClient<AllDocumentTypes>;
  }

  interface CreateMigration {
    (): prismic.Migration<AllDocumentTypes>;
  }

  namespace Content {
    export type {
      HomepageDocument,
      HomepageDocumentData,
      HomepageDocumentDataSlicesSlice,
      PageHeaderDocument,
      PageHeaderDocumentData,
      PageHeaderDocumentDataLinksItem,
      ProjectDocument,
      ProjectDocumentData,
      ProjectDocumentDataGalleryItem,
      UiLabelsDocument,
      UiLabelsDocumentData,
      AllDocumentTypes,
      AboutSlice,
      AboutSliceDefaultPrimary,
      AboutSliceDefaultItem,
      AboutSliceVariation,
      AboutSliceDefault,
      HeroSlice,
      HeroSliceDefaultPrimary,
      HeroSliceDefaultItem,
      HeroSliceVariation,
      HeroSliceDefault,
      OnTvSlice,
      OnTvSliceDefaultPrimary,
      OnTvSliceDefaultItem,
      OnTvSliceVariation,
      OnTvSliceDefault,
      ProfessionalSlice,
      ProfessionalSliceDefaultPrimary,
      ProfessionalSliceDefaultItem,
      ProfessionalSliceVariation,
      ProfessionalSliceDefault,
      ProjectsSlice,
      ProjectsSliceDefaultPrimary,
      ProjectsSliceDefaultItem,
      ProjectsSliceVariation,
      ProjectsSliceDefault,
    };
  }
}
