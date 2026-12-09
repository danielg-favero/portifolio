#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { createClient, NotFoundError } from "@prismicio/client";

const readJson = (path) =>
  JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));

const { repositoryName } = readJson("slicemachine.config.json");
const customType = readJson("customtypes/ui_labels/index.json");

const fields = Object.values(customType.json).flatMap((tab) =>
  Object.keys(tab)
);

const requiredPlaceholders = {
  project_gallery_item: ["{n}", "{total}"],
};

const client = createClient(repositoryName);
const repository = await client.getRepository();
const problems = [];

for (const { id: lang } of repository.languages) {
  let doc;

  try {
    doc = await client.getSingle("ui_labels", { lang });
  } catch (error) {
    if (error instanceof NotFoundError) {
      problems.push(`${lang}: no published "ui_labels" document`);
      continue;
    }
    throw error;
  }

  for (const field of fields) {
    const value = doc.data[field];

    if (typeof value !== "string" || value.trim() === "") {
      problems.push(`${lang}: field "${field}" is empty`);
      continue;
    }

    for (const placeholder of requiredPlaceholders[field] ?? []) {
      if (!value.includes(placeholder)) {
        problems.push(
          `${lang}: field "${field}" must contain the placeholder ${placeholder}`
        );
      }
    }
  }
}

if (problems.length > 0) {
  console.error("ui_labels check failed:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  console.error(
    "\nPublish a complete ui_labels document per language in Prismic " +
      "(see specs/001-ux-a11y-design-system/contracts/prismic-ui-labels.md and " +
      "specs/003-projects-grid-detail/contracts/ui-labels-delta.md)."
  );
  process.exit(1);
}

console.log(
  `ui_labels OK for ${repository.languages.map((l) => l.id).join(", ")} (${fields.length} fields each)`
);
