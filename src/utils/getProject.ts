import { cache } from "react";
import { Content, NotFoundError } from "@prismicio/client";

import { createClient } from "@/prismicio";

export const getProject = cache(
  async (lang: string, uid: string): Promise<Content.ProjectDocument | null> => {
    const client = createClient();

    try {
      return await client.getByUID("project", uid, { lang });
    } catch (error) {
      if (!(error instanceof NotFoundError)) throw error;
    }

    const repository = await client.getRepository();
    const defaultLang = repository.languages[0]?.id;

    if (!defaultLang || defaultLang === lang) return null;

    try {
      return await client.getByUID("project", uid, { lang: defaultLang });
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  }
);
