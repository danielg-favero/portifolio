import { cache } from "react";
import { NotFoundError } from "@prismicio/client";

import { createClient } from "@/prismicio";

import type { UiLabels } from "@/types";

import uiLabelsType from "../../customtypes/ui_labels/index.json";

const FIELDS = Object.values(uiLabelsType.json).flatMap((tab) =>
  Object.keys(tab)
);

export type { UiLabels };

const normalize = (data: Record<string, unknown>): UiLabels =>
  Object.fromEntries(
    FIELDS.map((key) => [
      key,
      typeof data[key] === "string" ? (data[key] as string) : "",
    ])
  ) as UiLabels;

const warnEmptyFields = (lang: string, labels: Partial<UiLabels>) => {
  if (process.env.NODE_ENV !== "development") return;

  const empty = Object.entries(labels)
    .filter(([, value]) => !value || value.trim() === "")
    .map(([key]) => key);

  if (empty.length > 0) {
    console.warn(
      `[ui_labels] ${lang}: empty fields ${empty.join(", ")}. Fill them in Prismic.`
    );
  }
};

export const getUiLabels = cache(async (lang: string): Promise<UiLabels> => {
  const client = createClient();

  try {
    const doc = await client.getSingle("ui_labels", { lang });
    const labels = normalize(doc.data);
    warnEmptyFields(lang, labels);
    return labels;
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;

    console.warn(`[ui_labels] no published document for "${lang}".`);
    return normalize({});
  }
});

export const getAllUiLabels = cache(
  async (): Promise<Record<string, UiLabels>> => {
    const client = createClient();
    const docs = await client.getAllByType("ui_labels", { lang: "*" });

    return Object.fromEntries(
      docs.map((doc) => [doc.lang, normalize(doc.data)])
    );
  }
);
