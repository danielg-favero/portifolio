"use client";

import { useId, useState } from "react";
import { asText, isFilled } from "@prismicio/client";

import { formatLabel } from "@/utils";

import { Action } from "../Action";
import { Badge } from "../Badge";
import { Icon, IconKeys } from "../Icon";
import { LinkButton } from "../LinkButton";
import { PrismicImage, RichText } from "../prismic";
import { useUiLabels } from "../UiLabelsProvider";

import { ProjectsSliceDefaultItem, Simplify } from "../../../prismicio-types";

const MAX_DISPLAY_TAGS = 2;
const SUMMARY_LIMIT = 200;

const splitTags = (tags?: string | null) =>
  (tags ?? "")
    .split(/,\s*/)
    .map((tag) => tag.trim())
    .filter(Boolean);

const summarize = (text: string) =>
  text.length <= SUMMARY_LIMIT ? text : `${text.slice(0, SUMMARY_LIMIT)}…`;

export const ProjectCard: React.FC<Simplify<ProjectsSliceDefaultItem>> = (
  project
) => {
  const { labels } = useUiLabels();
  const id = useId();
  const tagsId = `${id}-tags`;
  const descriptionId = `${id}-description`;

  const [showAllTags, setShowAllTags] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const tags = splitTags(project.tags);
  const tagsToDisplay = tags.slice(0, MAX_DISPLAY_TAGS);
  const tagsToHide = tags.slice(MAX_DISPLAY_TAGS);
  const visibleTags = showAllTags ? tags : tagsToDisplay;

  const description = asText(project.description);
  const summary = summarize(description);
  const isSummarized = summary.length < description.length;

  const links = (
    [
    { field: project.github_link, icon: "github", label: labels.link_github },
    { field: project.project_link, icon: "send", label: labels.link_website },
    { field: project.article_link, icon: "graduation-cap", label: labels.link_paper },
    { field: project.video_link, icon: "play", label: labels.link_video },
    ] as { field: typeof project.github_link; icon: IconKeys; label: string }[]
  ).filter(({ field }) => isFilled.link(field));

  return (
    <article className="w-full max-w-md flex flex-col h-full">
      <PrismicImage field={project.image} className="object-cover aspect-video w-full" />
      <div className="flex flex-col justify-between gap-8 p-6 pb-10 bg-surface-raised h-full">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <RichText field={project.title} className="font-medium" />
            {tags.length > 0 && (
              <div className="flex gap-2 items-center flex-wrap">
                <ul id={tagsId} className="flex gap-2 items-center flex-wrap">
                  {visibleTags.map((tag) => (
                    <li key={tag}>
                      <Badge variant="secondary">{tag}</Badge>
                    </li>
                  ))}
                </ul>
                {tagsToHide.length > 0 && (
                  <Action
                    variant="icon"
                    aria-expanded={showAllTags}
                    aria-controls={tagsId}
                    label={formatLabel(labels.show_more_tags, {
                      n: tagsToHide.length,
                    })}
                    onClick={() => setShowAllTags((current) => !current)}
                    className="px-4 py-2 lg:px-4 lg:py-2 rounded-full bg-surface-strong text-content-primary hover:text-content-primary hover:bg-action-bg text-caption lg:text-body-sm"
                  >
                    {showAllTags ? "−" : `+${tagsToHide.length}`}
                  </Action>
                )}
              </div>
            )}
          </div>
          <p
            id={descriptionId}
            className="flex h-full grow font-light text-body-sm lg:text-body text-content-primary"
          >
            {showFullDescription ? description : summary}
          </p>
          {isSummarized && (
            <Action
              variant="icon"
              aria-expanded={showFullDescription}
              aria-controls={descriptionId}
              onClick={() => setShowFullDescription((current) => !current)}
              className="self-start px-0 py-0 lg:px-0 lg:py-0 text-body-sm font-medium underline underline-offset-4"
            >
              {showFullDescription ? labels.read_less : labels.read_more}
            </Action>
          )}
        </div>
        {links.length > 0 && (
          <ul className="flex justify-end gap-1">
            {links.map(({ field, icon, label }) => (
              <li key={icon}>
                <LinkButton field={field} label={label}>
                  <Icon name={icon} />
                </LinkButton>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
};
