"use client";

import React, { CSSProperties, useEffect, useRef, useState } from "react";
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
import { mirrorX, tileCount, tileIndexes } from "./tiles";

export type { SectionBackgroundPresetId } from "./config";

const SectionBackgroundAnimator = dynamic(
  () =>
    import("./SectionBackgroundAnimator").then(
      (m) => m.SectionBackgroundAnimator,
    ),
  { ssr: false },
);

const ShapeMark = ({ shape, tile }: { shape: Shape; tile: number }) => {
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
    <svg x={`${mirrorX(shape.x, tile)}%`} y={`${shape.y}%`} overflow="visible">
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

const LAYER_TRACK = "absolute inset-y-0 -inset-x-[5%]";

const layerStyle = (
  preset: SectionBackgroundPreset,
  id: DepthLayerId,
): CSSProperties | undefined =>
  preset.intensity[id] < 1 ? { opacity: preset.intensity[id] } : undefined;

const useTiles = (rootRef: React.RefObject<HTMLElement>) => {
  const [tiles, setTiles] = useState(1);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const update = () =>
      setTiles(tileCount(root.offsetHeight, window.innerHeight));

    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [rootRef]);

  return tiles;
};

export interface SectionBackgroundProps {
  preset: SectionBackgroundPresetId;
}

export const SectionBackground = ({ preset: presetId }: SectionBackgroundProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const preset = PRESETS[presetId];
  const tiles = useTiles(rootRef);
  const tileList = tileIndexes(tiles);
  const tileHeight = 100 / tiles;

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
            className={LAYER_TRACK}
            style={layerStyle(preset, "far")}
          >
            {tileList.map((tile) => (
              <div
                key={tile}
                data-tile={tile}
                className="absolute inset-x-0"
                style={{ top: `${tile * tileHeight}%`, height: `${tileHeight}%` }}
              >
                {preset.glows.map((glow) => (
                  <div
                    key={glow.id}
                    data-glow
                    className={cn("absolute rounded-full", TONE_CLASS[glow.tone])}
                    style={{
                      left: `calc(${mirrorX(glow.x, tile)}% - ${glow.size / 2}vmin)`,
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
            ))}
          </div>
        )}
        <div
          data-layer="mid"
          className={LAYER_TRACK}
          style={layerStyle(preset, "mid")}
        >
          <svg
            focusable="false"
            className="block h-full w-full overflow-visible"
          >
            {tileList.map((tile) => (
              <svg
                key={tile}
                data-tile={tile}
                y={`${tile * tileHeight}%`}
                width="100%"
                height={`${tileHeight}%`}
                overflow="visible"
              >
                {preset.shapes.map((shape) => (
                  <ShapeMark key={shape.id} shape={shape} tile={tile} />
                ))}
              </svg>
            ))}
          </svg>
        </div>
        {preset.particles && (
          <div
            data-layer="near"
            className={LAYER_TRACK}
            style={layerStyle(preset, "near")}
          >
            <canvas
              className={cn(
                "sticky top-0 block h-[min(100%,100svh)] w-full",
                TONE_CLASS[preset.particleTone],
              )}
            />
          </div>
        )}
      </div>
      <SectionBackgroundAnimator rootRef={rootRef} preset={preset} tiles={tiles} />
    </>
  );
};
