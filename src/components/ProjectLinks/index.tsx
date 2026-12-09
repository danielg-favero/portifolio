"use client";

import { isFilled } from "@prismicio/client";

import { cn, ProjectLinkFields } from "@/utils";

import { Icon, IconKeys } from "../Icon";
import { LinkButton } from "../LinkButton";
import { useUiLabels } from "../UiLabelsProvider";

interface ProjectLinksProps {
  fields: ProjectLinkFields;
  className?: string;
  /** Visible text next to the icon (detail page). Cards stay icon-only. */
  withText?: boolean;
}

export const ProjectLinks = ({
  fields,
  className,
  withText = false,
}: ProjectLinksProps) => {
  const { labels } = useUiLabels();

  const links = (
    [
      { field: fields.github_link, icon: "github", label: labels.link_github, text: labels.view_repository },
      { field: fields.project_link, icon: "send", label: labels.link_website, text: labels.view_project },
      { field: fields.article_link, icon: "graduation-cap", label: labels.link_paper, text: labels.view_article },
      { field: fields.video_link, icon: "play", label: labels.link_video, text: labels.view_video },
    ] as {
      field: ProjectLinkFields["github_link"];
      icon: IconKeys;
      label: string;
      text: string;
    }[]
  ).filter(({ field }) => isFilled.link(field));

  if (links.length === 0) return null;

  return (
    <ul className={cn("flex gap-1", withText && "flex-wrap gap-2", className)}>
      {links.map(({ field, icon, label, text }) => (
        <li key={icon}>
          {withText ? (
            <LinkButton
              field={field}
              className="gap-2 px-4 lg:px-4 py-2 lg:py-2 rounded-sm bg-surface-raised text-body-sm text-content-primary hover:text-content-accent"
            >
              <Icon name={icon} className="h-5 w-5" />
              {text}
            </LinkButton>
          ) : (
            <LinkButton field={field} label={label}>
              <Icon name={icon} />
            </LinkButton>
          )}
        </li>
      ))}
    </ul>
  );
};
