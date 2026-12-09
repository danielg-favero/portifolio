import {
  asText,
  Content,
  ContentRelationshipField,
  ImageField,
  isFilled,
} from "@prismicio/client";

export const PROJECT_CARD_FIELDS = [
  "project.title",
  "project.brief",
  "project.description",
  "project.image",
  "project.github_link",
  "project.project_link",
  "project.article_link",
  "project.video_link",
];

export type ProjectLinkFields = Pick<
  Content.ProjectDocumentData,
  "github_link" | "project_link" | "article_link" | "video_link"
>;

export type ProjectCardData = {
  uid: string;
  href: string;
  title: string;
  brief: string;
  image: ImageField;
  linkFields: ProjectLinkFields;
};

export function splitTags(tags?: string | null): string[] {
  const seen = new Set<string>();

  return (tags ?? "")
    .split(/,\s*/)
    .map((tag) => tag.trim())
    .filter((tag) => {
      if (!tag || seen.has(tag)) return false;
      seen.add(tag);
      return true;
    });
}

export function excerpt(text: string, limit = 160): string {
  const clean = text.trim();
  if (clean.length <= limit) return clean;

  const cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(" ");

  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export const projectHref = (lang: string, uid: string) =>
  `/${lang}/projects/${uid}`;

type ProjectRelationData = Partial<
  Pick<
    Content.ProjectDocumentData,
    "title" | "brief" | "description" | "image"
  > &
    ProjectLinkFields
>;

export function toProjectCardData(
  relation: ContentRelationshipField<"project">,
  lang: string
): ProjectCardData | null {
  if (!isFilled.contentRelationship(relation)) return null;

  const { uid } = relation;
  const data = (relation as { data?: ProjectRelationData }).data;

  if (!uid || !data) return null;

  return {
    uid,
    href: projectHref(relation.lang || lang, uid),
    title: data.title ?? "",
    brief: data.brief || excerpt(asText(data.description ?? [])),
    image: data.image ?? ({} as ImageField),
    linkFields: {
      github_link: data.github_link ?? { link_type: "Any" },
      project_link: data.project_link ?? { link_type: "Any" },
      article_link: data.article_link ?? { link_type: "Any" },
      video_link: data.video_link ?? { link_type: "Any" },
    },
  };
}
