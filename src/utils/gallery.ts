import { Content, ImageField, isFilled } from "@prismicio/client";

export type GalleryMedia =
  | { kind: "image"; image: ImageField }
  | { kind: "video-file"; src: string; poster: ImageField }
  | {
      kind: "video-embed";
      embedSrc: string;
      provider: "youtube" | "vimeo";
      poster: ImageField;
    };

const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"];
const VIMEO_HOSTS = ["vimeo.com", "www.vimeo.com", "player.vimeo.com"];
const YOUTUBE_ID = /^[\w-]{11}$/;
const VIMEO_ID = /^\d+$/;

export function parseVideoEmbed(
  url?: string | null
): { provider: "youtube" | "vimeo"; embedSrc: string } | null {
  if (!url) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;

  const { hostname, pathname, searchParams } = parsed;
  const segments = pathname.split("/").filter(Boolean);

  if (YOUTUBE_HOSTS.includes(hostname)) {
    let id: string | null | undefined;

    if (hostname === "youtu.be") id = segments[0];
    else if (["embed", "shorts", "live"].includes(segments[0])) id = segments[1];
    else id = searchParams.get("v");

    return id && YOUTUBE_ID.test(id)
      ? { provider: "youtube", embedSrc: `https://www.youtube-nocookie.com/embed/${id}` }
      : null;
  }

  if (VIMEO_HOSTS.includes(hostname)) {
    const id = segments.find((segment) => VIMEO_ID.test(segment));

    return id
      ? { provider: "vimeo", embedSrc: `https://player.vimeo.com/video/${id}` }
      : null;
  }

  return null;
}

const isVideoFile = (url: string, kind?: string) =>
  kind === "file" || /\.(mp4|webm)(\?|$)/i.test(url);

export function toGalleryMedia(
  project: Content.ProjectDocument["data"]
): GalleryMedia[] {
  const media = project.gallery.flatMap((item): GalleryMedia[] => {
    const { video_file, video_embed, image } = item;

    if (
      isFilled.linkToMedia(video_file) &&
      video_file.url.startsWith("https://") &&
      isVideoFile(video_file.url, video_file.kind)
    ) {
      return [{ kind: "video-file", src: video_file.url, poster: image }];
    }

    if (isFilled.embed(video_embed)) {
      const embed = parseVideoEmbed(video_embed.embed_url);
      if (embed) return [{ kind: "video-embed", ...embed, poster: image }];
    }

    if (isFilled.image(image)) return [{ kind: "image", image }];

    return [];
  });

  if (media.length > 0) return media;

  return isFilled.image(project.image)
    ? [{ kind: "image", image: project.image }]
    : [];
}
