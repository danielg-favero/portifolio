import { ProjectsCarroussel, Section, SectionTitle } from "@/components";
import { SliceContext } from "@/types";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

export type ProjectsProps = SliceComponentProps<
  Content.ProjectsSlice,
  SliceContext
>;

const Projects = ({ slice }: ProjectsProps): JSX.Element => {
  return (
    <Section id="projects" titleId="projects-title" background="projects">
      <SectionTitle id="projects-title" sectionId="projects">
        {slice.primary.section_title}
      </SectionTitle>
      <ProjectsCarroussel projects={slice.items} />
    </Section>
  );
};

export default Projects;
