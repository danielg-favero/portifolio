"use client";

import { KeyboardEvent, useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks";
import { cn, formatLabel, GalleryMedia } from "@/utils";

import { Icon } from "../Icon";
import { PrismicImage } from "../prismic";
import { useUiLabels } from "../UiLabelsProvider";

/** Time each media item stays in the spotlight before the slideshow advances. */
const AUTOPLAY_MS = 10_000;

interface ProjectGalleryProps {
  media: GalleryMedia[];
  title: string;
}

const EmbedPlayer = ({
  item,
  title,
  onPlay,
}: {
  item: Extract<GalleryMedia, { kind: "video-embed" }>;
  title: string;
  onPlay: () => void;
}) => {
  const { labels } = useUiLabels();
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={item.embedSrc}
        title={title}
        loading="lazy"
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full"
      />
    );
  }

  return (
    <>
      <PrismicImage
        field={item.poster}
        sizes="(min-width:1024px) 55vw, 100vw"
        className="absolute inset-0 h-full w-full object-contain"
      />
      <button
        type="button"
        aria-label={labels.play_video}
        onClick={() => {
          setPlaying(true);
          onPlay();
        }}
        className="absolute inset-0 m-auto flex items-center justify-center w-16 h-16 rounded-full bg-action-bg text-action-fg hover:bg-action-hover motion-safe:transition-transform motion-safe:duration-fast motion-safe:hover:scale-105"
      >
        <Icon name="play" className="h-6 w-6" />
      </button>
    </>
  );
};

const posterOf = (item: GalleryMedia) =>
  item.kind === "image" ? item.image : item.poster;

export const ProjectGallery = ({ media, title }: ProjectGalleryProps) => {
  const { labels } = useUiLabels();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusIndex, setFocusIndex] = useState(0);
  const [interacting, setInteracting] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const elapsedRef = useRef(0);

  const total = media.length;
  const hasSlideshow = total > 1;
  const running = hasSlideshow && !prefersReducedMotion && !interacting && !videoPlaying;

  // A new item (auto or manual) restarts the countdown and stops any video.
  useEffect(() => {
    elapsedRef.current = 0;
    setVideoPlaying(false);
    if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
  }, [activeIndex]);

  // Countdown driven by rAF so the progress bar and the timer never drift,
  // and pausing resumes from where it stopped.
  useEffect(() => {
    if (!running) return;

    let frame: number;
    let last = performance.now();

    const tick = (now: number) => {
      elapsedRef.current += now - last;
      last = now;

      const ratio = Math.min(elapsedRef.current / AUTOPLAY_MS, 1);
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (ratio >= 1) {
        setActiveIndex((index) => (index + 1) % total);
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, total, activeIndex]);

  if (total === 0) return null;

  const active = media[activeIndex] ?? media[0];

  const moveFocus = (index: number) => {
    setFocusIndex(index);
    const button = thumbRefs.current[index];
    button?.focus();
    button?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: (focusIndex + 1) % total,
      ArrowLeft: (focusIndex - 1 + total) % total,
      Home: 0,
      End: total - 1,
    };

    if (!(event.key in keys)) return;
    event.preventDefault();
    moveFocus(keys[event.key]);
  };

  return (
    <section
      aria-label={labels.project_gallery_label}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setInteracting(false);
        }
      }}
      className="flex flex-col gap-3 desk:h-full desk:min-h-0"
    >
      <div
        key={activeIndex}
        className="relative w-full aspect-video desk:aspect-auto desk:flex-1 desk:min-h-0 rounded-sm overflow-hidden bg-surface-raised"
      >
        {active.kind === "image" && (
          <PrismicImage
            field={active.image}
            priority={activeIndex === 0}
            sizes="(min-width:1024px) 55vw, 100vw"
            className="absolute inset-0 h-full w-full object-contain"
          />
        )}
        {active.kind === "video-file" && (
          <video
            controls
            preload="metadata"
            playsInline
            poster={active.poster.url ?? undefined}
            onPlay={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            onEnded={() => setActiveIndex((index) => (index + 1) % total)}
            className="absolute inset-0 h-full w-full object-contain"
          >
            <source src={active.src} />
          </video>
        )}
        {active.kind === "video-embed" && (
          <EmbedPlayer
            item={active}
            title={title}
            onPlay={() => setVideoPlaying(true)}
          />
        )}
      </div>

      {hasSlideshow && (
        <div className="flex shrink-0">
          <ul
            role="list"
            onKeyDown={onKeyDown}
            className="flex gap-2 overflow-x-auto overflow-y-hidden h-16 lg:h-20 p-1"
          >
            {media.map((item, index) => {
              const isActive = index === activeIndex;

              return (
                <li key={index} className="h-full shrink-0">
                  <button
                    ref={(element) => {
                      thumbRefs.current[index] = element;
                    }}
                    type="button"
                    aria-label={formatLabel(labels.project_gallery_item, {
                      n: index + 1,
                      total,
                    })}
                    aria-current={isActive ? "true" : undefined}
                    tabIndex={index === focusIndex ? 0 : -1}
                    onFocus={() => setFocusIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      "relative h-full aspect-video rounded-sm overflow-hidden bg-surface-raised",
                      isActive
                        ? "outline outline-2 outline-action-bg"
                        : "opacity-70 hover:opacity-100"
                    )}
                  >
                    <PrismicImage
                      field={posterOf(item)}
                      sizes="160px"
                      className="h-full w-full object-cover"
                    />
                    {item.kind !== "image" && (
                      <Icon
                        name="play"
                        className="absolute inset-0 m-auto h-4 w-4 text-content-primary drop-shadow"
                      />
                    )}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-1 bg-surface-base/60"
                      >
                        <span
                          ref={progressRef}
                          className="block h-full w-full origin-left bg-action-bg"
                          style={{ transform: "scaleX(0)" }}
                        />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
};
