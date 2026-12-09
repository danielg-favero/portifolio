import { ProjectsGrid, Section, SectionTitle } from "@/components";
import { SliceContext } from "@/types";
import { ProjectCardData, toProjectCardData } from "@/utils";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

export type ProjectsProps = SliceComponentProps<
  Content.ProjectsSlice,
  SliceContext
>;

const Projects = ({ slice, context }: ProjectsProps): JSX.Element => {
  const projects = slice.items
    .map(({ project }) => toProjectCardData(project, context.lang))
    .filter((project): project is ProjectCardData => project !== null);

  return (
    <Section id="projects" titleId="projects-title" background="projects">
      <SectionTitle id="projects-title" sectionId="projects">
        {slice.primary.section_title}
      </SectionTitle>
      <ProjectsGrid projects={projects} />
    </Section>
  );
};

export default Projects;
