import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isFilled } from "@prismicio/client";

import {
  Badge,
  Icon,
  ProjectGallery,
  ProjectLinks,
  RichText,
  SectionBackground,
} from "@/components";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { createClient } from "@/prismicio";
import { Locales } from "@/types";
import { projectHref, splitTags, toGalleryMedia, toHtmlLang } from "@/utils";
import { getProject } from "@/utils/getProject";
import { getAllUiLabels, getUiLabels } from "@/utils/getUiLabels";

type PageParams = { params: { lang: string; uid: string } };

export async function generateStaticParams() {
  const docs = await createClient().getAllByType("project", { lang: "*" });

  return docs.map((doc) => ({ lang: doc.lang, uid: doc.uid }));
}

export async function generateMetadata({
  params: { lang, uid },
}: PageParams): Promise<Metadata> {
  const doc = await getProject(lang, uid);
  if (!doc) return {};

  const { title, brief, meta_title, meta_description, image } = doc.data;
  const pageTitle = meta_title || title || undefined;
  const description = meta_description || brief || undefined;

  const languages = Object.fromEntries(
    [{ lang: doc.lang, uid: doc.uid }, ...doc.alternate_languages]
      .filter((alternate) => alternate.uid)
      .map((alternate) => [
        toHtmlLang(alternate.lang),
        projectHref(alternate.lang, alternate.uid as string),
      ])
  );

  return {
    title: pageTitle,
    description,
    alternates: { canonical: projectHref(lang, uid), languages },
    openGraph: {
      title: pageTitle,
      description,
      locale: toHtmlLang(lang).replace("-", "_"),
      images: isFilled.image(image) ? [{ url: image.url }] : undefined,
    },
  };
}

export default async function ProjectPage({ params: { lang, uid } }: PageParams) {
  const doc = await getProject(lang, uid);
  if (!doc) notFound();

  const [labels, allLabels] = await Promise.all([
    getUiLabels(lang),
    getAllUiLabels(),
  ]);

  const locales: Locales[] = [
    { lang: doc.lang, uid: doc.uid },
    ...doc.alternate_languages,
  ].map((locale) => ({
    lang: locale.lang,
    url: locale.uid ? `${locale.lang}/projects/${locale.uid}` : locale.lang,
    lang_name: "",
  }));
  const languageNames = Object.fromEntries(
    Object.entries(allLabels).map(([id, data]) => [id, data.language_name])
  );

  const media = toGalleryMedia(doc.data);
  const tags = splitTags(doc.data.tags);
  const title = doc.data.title ?? "";

  return (
    <div className="relative isolate w-full min-h-[100dvh] desk:h-[100dvh] desk:overflow-hidden flex flex-col px-4 py-6 lg:px-8 desk:py-8">
      <SectionBackground preset="projects" />
      <header className="mx-auto w-full max-w-7xl flex flex-wrap items-center justify-between gap-4 shrink-0">
        <Link
          href={`/${lang}#projects`}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 rounded-sm text-body-sm text-content-secondary hover:text-content-primary motion-safe:transition-colors motion-safe:duration-fast"
        >
          <Icon name="arrow-left" className="h-4 w-4" />
          {labels.back_to_home}
        </Link>
        <LanguageSwitcher
          locales={locales}
          currentLang={lang}
          languageNames={languageNames}
          label={labels.language_label}
          className="static lg:static"
        />
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl grid gap-6 lg:gap-10 desk:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] desk:flex-1 desk:min-h-0 mt-4 desk:mt-6 outline-none"
      >
        <ProjectGallery media={media} title={title} />
        <div className="flex flex-col gap-4 desk:min-h-0">
          <h1 className="text-title font-medium text-content-primary shrink-0">
            {title}
          </h1>
          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-2 shrink-0">
              {tags.map((tag) => (
                <li key={tag}>
                  <Badge size="sm" variant="secondary">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
          <div
            role="region"
            tabIndex={0}
            aria-label={labels.project_description_label}
            className="desk:min-h-0 desk:overflow-y-auto pr-2 rounded-sm font-light text-body-sm lg:text-body text-content-primary [&_p]:mb-4 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:underline [&_a]:underline-offset-4"
          >
            <RichText field={doc.data.description} />
          </div>
          <ProjectLinks fields={doc.data} withText className="shrink-0" />
        </div>
      </main>
    </div>
  );
}
