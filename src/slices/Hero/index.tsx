import React from "react";

import {
  Badge,
  FadeIn,
  HexagonButton,
  Icon,
  IconKeys,
  RichText,
  Section,
} from "@/components";
import { SliceContext, UiLabels } from "@/types";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

import { DescriptionTypewritter } from "./DescriptionTypewritter";

export type HeroProps = SliceComponentProps<Content.HeroSlice, SliceContext>;

const socialLabel = (
  labels: UiLabels,
  item: Content.HeroSliceDefaultItem,
): string => {
  const key = `social_${item.icon}` as keyof UiLabels;
  const label = labels[key];

  if (label) return label;

  return "text" in item.sociallink && item.sociallink.text
    ? item.sociallink.text
    : (item.icon ?? "");
};

const Hero = ({ slice, context }: HeroProps): JSX.Element => {
  return (
    <Section
      id="hero"
      titleId="hero-title"
      background="hero"
      className="min-h-[100svh] flex flex-col items-center justify-center relative pt-24"
    >
      <div className="flex flex-col justify-center items-center gap-14">
        <FadeIn>
          <div className="flex flex-col items-center justify-center gap-4">
            <Badge variant="secondary">{slice.primary.greetings}</Badge>
            <RichText
              field={slice.primary.title}
              headingId="hero-title"
              className="text-center"
            />
            {slice.primary.description && (
              <DescriptionTypewritter
                descriptions={slice.primary.description}
              />
            )}
          </div>
        </FadeIn>
        <ul className="flex flex-wrap justify-center gap-4 [@media(min-width:1024px)_and_(min-height:700px)]:absolute [@media(min-width:1024px)_and_(min-height:700px)]:bottom-32">
          {slice.items.map((item, index) => (
            <li key={index}>
              <FadeIn>
                <HexagonButton
                  field={item.sociallink}
                  label={socialLabel(context.labels, item)}
                  external
                >
                  <Icon name={item.icon as IconKeys} />
                </HexagonButton>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
};

export default Hero;
