import { Poppins } from "next/font/google";
import { Metadata } from "next";
import { isFilled } from "@prismicio/client";

import { Footer, SkipLink, UiLabelsProvider } from "@/components";
import { createClient } from "@/prismicio";
import { cn, toHtmlLang } from "@/utils";
import { getUiLabels } from "@/utils/getUiLabels";

import "../globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata({
  params: { lang },
}: {
  params: { lang: string };
}): Promise<Metadata> {
  const home = await createClient().getSingle("homepage", { lang });
  const { meta_title, meta_description, meta_image } = home.data;

  const languages = Object.fromEntries(
    [{ lang }, ...home.alternate_languages].map((alternate) => [
      toHtmlLang(alternate.lang),
      `/${alternate.lang}`,
    ])
  );

  return {
    title: meta_title || undefined,
    description: meta_description || undefined,
    alternates: { canonical: `/${lang}`, languages },
    openGraph: {
      title: meta_title || undefined,
      description: meta_description || undefined,
      locale: toHtmlLang(lang).replace("-", "_"),
      images: isFilled.image(meta_image) ? [{ url: meta_image.url }] : undefined,
    },
  };
}

export async function generateStaticParams() {
  const repository = await createClient().getRepository();

  return repository.languages.map((language) => ({ lang: language.id }));
}

export default async function RootLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: string };
}) {
  const labels = await getUiLabels(lang);

  return (
    <html
      lang={toHtmlLang(lang)}
      className={cn(poppins.className, "motion-safe:scroll-smooth")}
    >
      <body className="overflow-x-hidden flex flex-col items-center justify-between min-h-screen bg-surface-base text-content-primary relative">
        <UiLabelsProvider labels={labels} lang={lang}>
          <SkipLink />
          {children}
          <Footer />
        </UiLabelsProvider>
      </body>
    </html>
  );
}
