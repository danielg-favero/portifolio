import { ExperiencesCarroussel, Section, SectionTitle } from "@/components";
import { SliceContext } from "@/types";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

export type ProfessionalProps = SliceComponentProps<
  Content.ProfessionalSlice,
  SliceContext
>;

const Professional = ({ slice }: ProfessionalProps): JSX.Element => {
  return (
    <Section
      className="pb-20 lg:pb-0"
      id="experience"
      titleId="experience-title"
      background="experience"
    >
      <SectionTitle id="experience-title" sectionId="experience">
        {slice.primary.section_title}
      </SectionTitle>
      <ExperiencesCarroussel experiences={slice.items} />
    </Section>
  );
};

export default Professional;
