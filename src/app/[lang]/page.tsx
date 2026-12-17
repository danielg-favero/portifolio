import { cache } from "react";
import { SliceZone } from "@prismicio/react";

import { Footer, Header, StickyHeader } from "@/components";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { createClient } from "@/prismicio";
import { components } from "@/slices";
import { Locales, SliceContext } from "@/types";
import { getLocales, PROJECT_CARD_FIELDS } from "@/utils";
import { getAllUiLabels, getUiLabels } from "@/utils/getUiLabels";

const getHome = cache(async (lang: string) =>
  createClient().getSingle("homepage", {
    lang,
    fetchLinks: PROJECT_CARD_FIELDS,
  })
);
const getHeader = cache(async (lang: string) =>
  createClient().getSingle("page_header", { lang })
);

export default async function Home({
  params: { lang },
}: {
  params: { lang: string };
}) {
  const [home, header, labels, allLabels] = await Promise.all([
    getHome(lang),
    getHeader(lang),
    getUiLabels(lang),
    getAllUiLabels(),
  ]);

  const locales = (await getLocales(home, createClient())) as Locales[];
  const languageNames = Object.fromEntries(
    Object.entries(allLabels).map(([id, data]) => [id, data.language_name])
  );

  const context: SliceContext = { labels, lang };

  return (
    <>
      <StickyHeader>
        <LanguageSwitcher
          locales={locales}
          currentLang={lang}
          languageNames={languageNames}
          label={labels.language_label}
        />
        <Header links={header.data.links} />
      </StickyHeader>
      <main
        id="main-content"
        tabIndex={-1}
        className="w-full outline-none [&>section:nth-child(odd)]:bg-surface-base [&>section:nth-child(even)]:bg-surface-alt"
      >
        <SliceZone
          slices={home.data.slices}
          components={components}
          context={context}
        />
      </main>
      <Footer />
    </>
  );
}
