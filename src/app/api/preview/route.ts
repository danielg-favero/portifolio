import { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { redirectToPreviewURL } from "@prismicio/next";

import { createClient, repositoryName } from "../../../prismicio";

const PREVIEW_TOKEN_PREFIX = `https://${repositoryName}.prismic.io/previews/`;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const token = searchParams.get("token");
  const documentId = searchParams.get("documentId");

  // Only a real Prismic preview session may switch on draft mode.
  // redirectToPreviewURL resolves the document with this token as the ref
  // (throwing on an unknown ref) before it enables draft mode.
  if (!token || !documentId || !token.startsWith(PREVIEW_TOKEN_PREFIX)) {
    redirect("/");
  }

  const client = createClient();

  await redirectToPreviewURL({ client, request });
}
