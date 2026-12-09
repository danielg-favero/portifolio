"use client";

import { useEffect, useId, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks";
import { ProjectCardData } from "@/utils";

import { Action } from "../Action";
import { FadeIn } from "../FadeIn";
import { ProjectCard } from "../ProjectCard";
import { useUiLabels } from "../UiLabelsProvider";

const INITIAL_VISIBLE = 6;

export const ProjectsGrid = ({ projects }: { projects: ProjectCardData[] }) => {
  const { labels } = useUiLabels();
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [expanded, setExpanded] = useState(false);

  const visible = expanded ? projects : projects.slice(0, INITIAL_VISIBLE);
  const hasMore = projects.length > INITIAL_VISIBLE;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (expanded) {
      listRef.current
        ?.querySelectorAll(":scope > li")
        [INITIAL_VISIBLE]?.querySelector<HTMLAnchorElement>("h3 a")
        ?.focus();
    } else {
      buttonRef.current?.focus();
      buttonRef.current?.scrollIntoView({
        block: "nearest",
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  return (
    <>
      <ul
        id={listId}
        ref={listRef}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8"
      >
        {visible.map((project) => (
          <li key={project.uid}>
            <FadeIn className="h-full">
              <ProjectCard {...project} />
            </FadeIn>
          </li>
        ))}
      </ul>
      {hasMore && (
        <div className="flex justify-center mt-8 lg:mt-10">
          <Action
            ref={buttonRef}
            variant="primary"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? labels.show_less_projects : labels.show_more_projects}
          </Action>
        </div>
      )}
    </>
  );
};
