"use client";

import useEmblaCarousel from "embla-carousel-react";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";

import { usePrefersReducedMotion } from "@/hooks";
import { formatLabel } from "@/utils";

import { FadeIn } from "../FadeIn";
import { Icon } from "../Icon";
import { SliderButton } from "../SliderButton";
import { useUiLabels } from "../UiLabelsProvider";

import { IProjectsTabsProps } from "./types";
import { ProjectCard } from "./ProjectCard";
import { useNavigationButtons } from "./useNavigationButtons";

import "./carroussel.css";

export const ProjectsCarroussel: React.FC<IProjectsTabsProps> = ({
  projects,
}) => {
  const { labels } = useUiLabels();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { duration: prefersReducedMotion ? 0 : 25 },
    [WheelGesturesPlugin()]
  );

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
    selectedIndex,
    hasMoved,
  } = useNavigationButtons(emblaApi);

  const total = projects.length;
  const position = (index: number) =>
    formatLabel(labels.project_position, { n: index + 1, total });

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.projects_carousel_label}
      className="flex flex-col gap-10 w-full embla"
    >
      <div className="embla__viewport" ref={emblaRef}>
        <div className="embla__container">
          {projects.map((project, index) => (
            <div
              className="embla__slide"
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={position(index)}
            >
              <FadeIn>
                <ProjectCard {...project} />
              </FadeIn>
            </div>
          ))}
        </div>
      </div>

      {total > 1 && (
        <div className="flex items-center justify-center gap-8 lg:gap-16 mt-4 lg:mt-16">
          <SliderButton
            onClick={onPrevButtonClick}
            disabled={prevBtnDisabled}
            label={labels.previous_project}
          >
            <Icon name="arrow-left" />
          </SliderButton>
          <SliderButton
            onClick={onNextButtonClick}
            disabled={nextBtnDisabled}
            label={labels.next_project}
          >
            <Icon name="arrow-right" />
          </SliderButton>
        </div>
      )}

      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {hasMoved ? position(selectedIndex) : ""}
      </p>
    </section>
  );
};
