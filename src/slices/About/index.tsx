import {
  Button,
  FadeIn,
  Icon,
  IconKeys,
  InfoCard,
  RichText,
  Section,
  SectionTitle,
  VisuallyHidden,
} from "@/components";
import { SliceContext } from "@/types";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

export type AboutProps = SliceComponentProps<Content.AboutSlice, SliceContext>;

const About = ({ slice, context }: AboutProps): JSX.Element => {
  return (
    <Section id="about" titleId="about-title" background="about">
      <SectionTitle id="about-title" sectionId="about">
        {slice.primary.section_title}
      </SectionTitle>
      <div className="flex flex-col w-full gap-4 lg:flex-row lg:gap-16">
        <ul className="flex flex-col gap-4 lg:gap-6 lg:w-1/2">
          {slice.items.map((item) => (
            <li key={item.icon}>
              <FadeIn>
                <InfoCard>
                  <Icon
                    className="w-6 h-6 lg:w-8 lg:h-8 text-content-secondary"
                    name={item.icon as IconKeys}
                  />
                  <RichText field={item.information} />
                </InfoCard>
              </FadeIn>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-4 lg:justify-between lg:w-1/2">
          <FadeIn>
            <RichText field={slice.primary.abstract} />
          </FadeIn>
          <FadeIn>
            <Button field={slice.primary.curriculum}>
              {slice.primary.curriculum_label}
              {context.labels.download_hint && (
                <VisuallyHidden> {context.labels.download_hint}</VisuallyHidden>
              )}
            </Button>
          </FadeIn>
        </div>
      </div>
    </Section>
  );
};

export default About;
