"use client";

import { RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import {
  DEPTH_LAYERS,
  DepthLayerId,
  PARTICLES,
  SectionBackgroundPreset,
} from "./config";
import {
  drawParticles,
  Particle,
  Pointer,
  stepParticles,
  syncParticles,
} from "./particles";
import { isMirrored } from "./tiles";

gsap.registerPlugin(useGSAP);

interface Loop {
  start(): void;
  stop(): void;
}

type ResizeListener = (w: number, h: number) => void;

const LAYER_IDS: DepthLayerId[] = ["far", "mid", "near"];

const POINTER_SMOOTHING = 0.85;

export interface SectionBackgroundAnimatorProps {
  rootRef: RefObject<HTMLDivElement>;
  preset: SectionBackgroundPreset;
  tiles: number;
}

const tileOf = (el: Element): number =>
  Number(el.closest("[data-tile]")?.getAttribute("data-tile") ?? 0);

export const SectionBackgroundAnimator = ({
  rootRef,
  preset,
  tiles,
}: SectionBackgroundAnimatorProps) => {
  useGSAP(
    (_context, contextSafe) => {
      const root = rootRef.current;
      const section = root?.closest("section");
      if (!root || !section || !contextSafe) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          motionOK: "(prefers-reduced-motion: no-preference)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
          finePointer: "(hover: hover) and (pointer: fine)",
        },
        (ctx) => {
          const motionOK = Boolean(ctx.conditions?.motionOK);
          const finePointer = Boolean(ctx.conditions?.finePointer);

          const loops: Loop[] = [];
          const tweens: gsap.core.Tween[] = [];
          const onResize: ResizeListener[] = [];
          const cleanups: Array<() => void> = [];

          const pauseAll = () => {
            tweens.forEach((t) => t.pause());
            loops.forEach((l) => l.stop());
          };
          const resumeAll = () => {
            tweens.forEach((t) => t.resume());
            loops.forEach((l) => l.start());
          };

          if (motionOK) {
            gsap.utils.toArray<HTMLElement>("[data-glow]", root).forEach((el, i) => {
              const glow = preset.glows[i % preset.glows.length];
              if (!glow) return;
              const { drift } = glow;
              const flip = isMirrored(tileOf(el)) ? -1 : 1;
              tweens.push(
                gsap.to(el, {
                  xPercent: drift.x * flip,
                  yPercent: drift.y,
                  scale: drift.scale,
                  duration: drift.duration,
                  ease: "sine.inOut",
                  yoyo: true,
                  repeat: -1,
                }),
              );
            });
          }

          const canvas = root.querySelector<HTMLCanvasElement>(
            '[data-layer="near"] canvas',
          );
          const ctx2d = canvas?.getContext("2d");
          const particles: Particle[] = [];
          const pointer: Pointer = { x: 0, y: 0, active: false };
          const pointerTarget = { x: 0, y: 0, snap: false };
          let w = 0;
          let h = 0;
          const nearLayer = root.querySelector<HTMLElement>('[data-layer="near"]');
          const canvasOffset = () =>
            canvas && nearLayer
              ? canvas.getBoundingClientRect().top -
                nearLayer.getBoundingClientRect().top
              : 0;
          let lastOffset = 0;

          if (canvas && ctx2d) {
            const color = getComputedStyle(canvas).color;
            const dpr = Math.min(window.devicePixelRatio || 1, PARTICLES.maxDpr);

            onResize.push(() => {
              const nextW = canvas.clientWidth;
              const nextH = canvas.clientHeight;
              if (nextW === 0 || nextH === 0) return;

              canvas.width = Math.round(nextW * dpr);
              canvas.height = Math.round(nextH * dpr);
              ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
              syncParticles(particles, w, h, nextW, nextH);
              w = nextW;
              h = nextH;
              lastOffset = canvasOffset();

              if (!motionOK) drawParticles(ctx2d, particles, color, dpr);
            });

            if (motionOK) {
              const tick = (_time: number, deltaTime: number) => {
                const dt = deltaTime / 1000;

                if (pointer.active) {
                  const rect = canvas.getBoundingClientRect();
                  const tx = pointerTarget.x - rect.left;
                  const ty = pointerTarget.y - rect.top;
                  if (pointerTarget.snap) {
                    pointer.x = tx;
                    pointer.y = ty;
                    pointerTarget.snap = false;
                  } else {
                    const k = 1 - Math.pow(POINTER_SMOOTHING, dt * 60);
                    pointer.x += (tx - pointer.x) * k;
                    pointer.y += (ty - pointer.y) * k;
                  }
                }

                const offset = canvasOffset();
                const scrolled = offset - lastOffset;
                if (scrolled !== 0) {
                  lastOffset = offset;
                  for (const p of particles) p.y -= scrolled;
                }

                stepParticles(particles, dt, w, h, pointer);
                drawParticles(ctx2d, particles, color, dpr);
              };

              let ticking = false;
              const loop: Loop = {
                start: () => {
                  if (ticking) return;
                  ticking = true;
                  gsap.ticker.add(tick);
                },
                stop: () => {
                  if (!ticking) return;
                  ticking = false;
                  gsap.ticker.remove(tick);
                },
              };
              loops.push(loop);
              loop.start();
            }
          }

          if (motionOK) {
            gsap.utils.toArray<SVGGElement>("[data-shape]", root).forEach((el, i) => {
              const shape = preset.shapes[i % preset.shapes.length];
              if (!shape) return;
              const flip = isMirrored(tileOf(el)) ? -1 : 1;
              tweens.push(
                gsap.to(el, {
                  rotation: 360 * shape.direction * flip,
                  duration: shape.period,
                  ease: "none",
                  repeat: -1,
                  transformOrigin: "50% 50%",
                }),
              );
            });
          }

          if (motionOK && finePointer) {
            const layers = LAYER_IDS.flatMap((id) => {
              const el = root.querySelector<HTMLElement | SVGSVGElement>(
                `[data-layer="${id}"]`,
              );
              if (!el) return [];
              const { parallax, followDuration } = DEPTH_LAYERS[id];
              const vars = { duration: followDuration, ease: "power3" };
              return [
                {
                  parallax,
                  xTo: gsap.quickTo(el, "x", vars),
                  yTo: gsap.quickTo(el, "y", vars),
                },
              ];
            });

            const onMove = contextSafe((e: PointerEvent) => {
              const rect = root.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) return;

              const top = Math.max(rect.top, 0);
              const bottom = Math.min(rect.bottom, window.innerHeight);
              const visibleH = Math.max(bottom - top, 1);
              const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
              const ny = ((e.clientY - top) / visibleH) * 2 - 1;

              layers.forEach(({ parallax, xTo, yTo }) => {
                xTo((nx * parallax * rect.width) / 2);
                yTo((ny * parallax * visibleH) / 2);
              });

              pointerTarget.x = e.clientX;
              pointerTarget.y = e.clientY;
              if (!pointer.active) {
                pointer.active = true;
                pointerTarget.snap = true;
              }
            });

            const onLeave = contextSafe(() => {
              layers.forEach(({ xTo, yTo }) => {
                xTo(0);
                yTo(0);
              });
              pointer.active = false;
            });

            section.addEventListener("pointermove", onMove, { passive: true });
            section.addEventListener("pointerleave", onLeave);
            cleanups.push(() => {
              section.removeEventListener("pointermove", onMove);
              section.removeEventListener("pointerleave", onLeave);
            });
          }

          const resizeObserver = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const { width, height } = entry.contentRect;
            onResize.forEach((fn) => fn(width, height));
          });
          resizeObserver.observe(root);
          if (canvas) resizeObserver.observe(canvas);

          let intersectionObserver: IntersectionObserver | undefined;
          if (motionOK) {
            intersectionObserver = new IntersectionObserver(
              ([entry]) => {
                if (entry?.isIntersecting) resumeAll();
                else pauseAll();
              },
              { threshold: 0 },
            );
            intersectionObserver.observe(section);
          }

          return () => {
            resizeObserver.disconnect();
            intersectionObserver?.disconnect();
            loops.forEach((l) => l.stop());
            cleanups.forEach((fn) => fn());
          };
        },
      );
    },
    { scope: rootRef, dependencies: [preset, tiles] },
  );

  return null;
};
