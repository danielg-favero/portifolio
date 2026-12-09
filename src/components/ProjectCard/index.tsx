import Link from "next/link";

import { ProjectCardData } from "@/utils";

import { PrismicImage } from "../prismic";
import { ProjectLinks } from "../ProjectLinks";

export const ProjectCard = ({
  href,
  title,
  brief,
  image,
  linkFields,
}: ProjectCardData) => (
  <article className="relative flex flex-col card:flex-row h-full rounded-sm overflow-hidden bg-surface-raised motion-safe:transition-transform motion-safe:duration-fast motion-safe:hover:scale-105 motion-safe:active:scale-95 [&:has(:focus-visible)]:outline [&:has(:focus-visible)]:outline-2 [&:has(:focus-visible)]:outline-offset-2 [&:has(:focus-visible)]:outline-focus">
    <PrismicImage
      field={image}
      sizes="(min-width:1024px) 240px, (min-width:420px) 40vw, 100vw"
      className="w-full card:w-2/5 shrink-0 aspect-video card:aspect-auto object-cover"
    />
    <div className="flex flex-col gap-4 p-5 lg:p-6 grow">
      <h3 className="text-body font-medium">
        <Link
          href={href}
          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
        >
          {title}
        </Link>
      </h3>
      {brief && (
        <p className="line-clamp-3 font-light text-body-sm text-content-primary">
          {brief}
        </p>
      )}
      <ProjectLinks
        fields={linkFields}
        className="relative z-10 mt-auto justify-end"
      />
    </div>
  </article>
);
