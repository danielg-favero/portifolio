"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { SectionBackground, useUiLabels } from "@/components";

export default function ProjectNotFound() {
  const { labels, lang: providerLang } = useUiLabels();
  const params = useParams<{ lang?: string }>();
  const lang = params?.lang ?? providerLang;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative isolate w-full min-h-[100dvh] flex flex-col items-center justify-center gap-4 text-center px-4 outline-none"
    >
      <SectionBackground preset="projects" />
      <h1 className="text-title font-medium text-content-primary">
        {labels.not_found_title}
      </h1>
      <p className="font-light text-body text-content-primary">
        {labels.not_found_description}
      </p>
      <Link
        href={`/${lang}#projects`}
        className="inline-flex items-center min-h-[44px] px-2 rounded-sm text-body-sm text-content-accent underline underline-offset-4 hover:text-content-primary"
      >
        {labels.back_to_home}
      </Link>
    </main>
  );
}
