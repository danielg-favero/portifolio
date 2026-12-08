"use client";

import { HTMLAttributes } from "react";
import { asText, DateField, isFilled } from "@prismicio/client";

import { cn, toHtmlLang } from "@/utils";

import { IExperiencesCarrousselProps } from "./types";
import { Badge } from "../Badge";
import { FadeIn } from "../FadeIn";
import { RichText } from "../prismic";
import { useUiLabels } from "../UiLabelsProvider";

const ExperienceRod: React.FC<
  HTMLAttributes<HTMLDivElement> & { active: boolean }
> = ({ active, className, ...props }) => (
  <div
    {...props}
    aria-hidden="true"
    className={cn(
      "flex justify-center items-center w-6 h-full absolute bottom-0 translate-x-[1.5px]",
      className
    )}
  >
    <div
      className={cn("w-1 h-full", active ? "bg-decor-railActive" : "bg-decor-rail")}
    />
  </div>
);

export const ExperiencesCarroussel: React.FC<IExperiencesCarrousselProps> = ({
  experiences,
}) => {
  const { labels, lang } = useUiLabels();

  const dateFormat = new Intl.DateTimeFormat(toHtmlLang(lang), {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  const renderDate = (date: DateField) =>
    isFilled.date(date) ? (
      <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
    ) : (
      labels.experience_present
    );

  return (
    <ol className="flex flex-col lg:gap-0 gap-16">
      {experiences.map((item, index) => {
        const isCurrent = !isFilled.date(item.end_date);
        const tags = (item.tags ?? "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean);

        return (
          <li key={`${index}-${asText(item.company_name)}`}>
            <FadeIn>
              <div className="flex flex-col gap-8 lg:gap-16 w-full lg:flex-row">
                <div className="w-full lg:w-52 shrink-0">
                  <p className="text-body-sm font-light text-content-secondary">
                    {renderDate(item.start_date)} – {renderDate(item.end_date)}
                  </p>
                </div>
                <div className="flex flex-col gap-4 w-full lg:gap-6">
                  <div className="flex flex-col gap-2 lg:gap-3 w-full">
                    <RichText field={item.company_name} className="font-medium" />
                    <RichText
                      field={item.title}
                      className="font-normal text-content-secondary"
                    />
                    <RichText field={item.description} />
                  </div>
                  {tags.length > 0 && (
                    <ul className="flex gap-2 flex-wrap w-full">
                      {tags.map((tag) => (
                        <li key={tag}>
                          <Badge size="sm">{tag}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div
                  aria-hidden="true"
                  className="flex-col items-center justify-center relative hidden lg:flex"
                >
                  <ExperienceRod
                    className={index > 0 ? "h-full" : "h-1/2"}
                    active={isCurrent}
                  />
                  <div
                    className={cn(
                      "hexagon w-7 h-8",
                      isCurrent ? "bg-decor-railActive" : "bg-decor-rail"
                    )}
                  />
                </div>
              </div>
            </FadeIn>
            <ExperienceRod
              className="h-24 relative ml-auto mr-[1.5px] hidden lg:flex"
              active={isCurrent}
            />
          </li>
        );
      })}
    </ol>
  );
};
