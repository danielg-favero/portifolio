"use client";

import React, { CSSProperties, useRef } from "react";
import dynamic from "next/dynamic";

import { cn } from "@/utils";

import {
  backgroundMask,
  DepthLayerId,
  SectionBackgroundPreset,
  SectionBackgroundPresetId,
  Shape,
  TONE_CLASS,
} from "./config";
import { PRESETS } from "./presets";
import { hexagonPoints, trianglePoints } from "./shapes";

export type { SectionBackgroundPresetId } from "./config";

const SectionBackgroundAnimator = dynamic(
  () =>
    import("./SectionBackgroundAnimator").then(
      (m) => m.SectionBackgroundAnimator,
    ),
  { ssr: false },
);

const ShapeMark = ({ shape }: { shape: Shape }) => {
  const paint =
    shape.variant === "filled"
      ? { className: "fill-current" }
      : {
          className: "stroke-current",
          fill: "none",
          strokeWidth: 1.5,
          strokeDasharray: shape.variant === "dashed" ? "6 6" : undefined,
          vectorEffect: "non-scaling-stroke",
        };

  return (
    <svg x={`${shape.x}%`} y={`${shape.y}%`} overflow="visible">
      <g
        data-shape
        opacity={shape.opacity}
        className={cn(TONE_CLASS[shape.tone], !shape.mobile && "hidden sm:block")}
      >
        {shape.kind === "circle" && <circle r={shape.size / 2} {...paint} />}
        {shape.kind === "triangle" && (
          <polygon points={trianglePoints(shape.size)} {...paint} />
        )}
        {shape.kind === "hexagon" && (
          <polygon points={hexagonPoints(shape.size)} {...paint} />
        )}
      </g>
    </svg>
  );
};

const layerStyle = (
  preset: SectionBackgroundPreset,
  id: DepthLayerId,
): CSSProperties | undefined =>
  preset.intensity[id] < 1 ? { opacity: preset.intensity[id] } : undefined;

export interface SectionBackgroundProps {
  preset: SectionBackgroundPresetId;
}

/**
 * Decorative animated background for a section (glows, shapes, particles).
 * Render it as the first child of a `relative isolate` element; `Section`
 * does that through its `background` prop.
 */
export const SectionBackground = ({ preset: presetId }: SectionBackgroundProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const preset = PRESETS[presetId];

  return (
    <>
      <div
        ref={rootRef}
        data-section-bg
        data-preset={preset.id}
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 -z-10 overflow-clip"
        style={backgroundMask(preset)}
      >
        {preset.glows.length > 0 && (
          <div
            data-layer="far"
            className="absolute -inset-[5%]"
            style={layerStyle(preset, "far")}
          >
            {preset.glows.map((glow) => (
              <div
                key={glow.id}
                data-glow
                className={cn("absolute rounded-full", TONE_CLASS[glow.tone])}
                style={{
                  left: `calc(${glow.x}% - ${glow.size / 2}vmin)`,
                  top: `calc(${glow.y}% - ${glow.size / 2}vmin)`,
                  width: `${glow.size}vmin`,
                  height: `${glow.size}vmin`,
                  opacity: glow.opacity,
                  background:
                    "radial-gradient(circle, currentColor 0%, transparent 70%)",
                }}
              />
            ))}
          </div>
        )}
        <svg
          data-layer="mid"
          focusable="false"
          className="absolute -inset-[5%] h-[110%] w-[110%] overflow-visible"
          style={layerStyle(preset, "mid")}
        >
          {preset.shapes.map((shape) => (
            <ShapeMark key={shape.id} shape={shape} />
          ))}
        </svg>
        {preset.particles && (
          // The canvas is viewport-sized and sticky, so tall sections don't get a
          // huge canvas; `overflow-clip` on the root (not hidden) keeps sticky working.
          <div
            data-layer="near"
            className="absolute inset-y-0 -inset-x-[5%]"
            style={layerStyle(preset, "near")}
          >
            <canvas
              className={cn(
                "sticky top-0 h-[100svh] w-full",
                TONE_CLASS[preset.particleTone],
              )}
            />
          </div>
        )}
      </div>
      <SectionBackgroundAnimator rootRef={rootRef} preset={preset} />
    </>
  );
};
