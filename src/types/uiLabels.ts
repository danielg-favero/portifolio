import type { Content } from "@prismicio/client";

export type UiLabels = {
  [Key in keyof Content.UiLabelsDocument["data"]]: string;
};

export interface SliceContext {
  labels: UiLabels;
  lang: string;
}
