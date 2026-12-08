import {
  Badge,
  FadeIn,
  PrismicImage,
  RichText,
  Section,
  SectionTitle,
} from "@/components";
import { SliceContext } from "@/types";
import { asText, Content, isFilled } from "@prismicio/client";
import { PrismicLink, SliceComponentProps } from "@prismicio/react";

export type OnTvProps = SliceComponentProps<Content.OnTvSlice, SliceContext>;

const OnTv = ({ slice, context }: OnTvProps): JSX.Element => {
  const { labels } = context;

  return (
    <Section id="media" titleId="media-title" background="media">
      <SectionTitle id="media-title" sectionId="media">
        {slice.primary.section_title}
      </SectionTitle>
      <ul className="flex gap-16 lg:gap-10 flex-wrap">
        {slice.items.map((item, index) => {
          const title = asText(item.post_title);

          if (!isFilled.link(item.link)) return null;

          return (
            <li key={index} className="w-full sm:max-w-md">
              <FadeIn>
                <PrismicLink
                  field={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    labels.opens_in_new_tab
                      ? `${title} ${labels.opens_in_new_tab}`
                      : title
                  }
                  className="flex flex-col h-full rounded-sm bg-surface-raised motion-safe:transition-transform motion-safe:duration-fast motion-safe:hover:scale-105 motion-safe:active:scale-95"
                >
                  <PrismicImage
                    field={item.thumbnail}
                    className="object-cover aspect-video w-full"
                  />
                  <div className="p-5 lg:p-6 flex flex-col gap-4 grow">
                    <RichText
                      field={item.post_title}
                      className="text-body-sm font-medium break-words"
                    />
                    {item.post_type && (
                      <Badge size="sm" variant="secondary">
                        {item.post_type}
                      </Badge>
                    )}
                  </div>
                </PrismicLink>
              </FadeIn>
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

export default OnTv;
