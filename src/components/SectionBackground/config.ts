import type { CSSProperties } from "react";

export type DepthLayerId = "far" | "mid" | "near";

export interface DepthLayer {
  parallax: number;
  followDuration: number;
}

export type Tone =
  | "action.bg"
  | "action.hover"
  | "surface.strong"
  | "content.accent";

export type ContentTone = Exclude<Tone, "content.accent">;

export const TONE_CLASS: Record<Tone, string> = {
  "action.bg": "text-action-bg",
  "action.hover": "text-action-hover",
  "surface.strong": "text-surface-strong",
  "content.accent": "text-content-accent",
};

export interface Drift {
  x: number;
  y: number;
  scale: number;
  duration: number;
}

export interface Glow<T extends Tone = Tone> {
  id: string;
  x: number;
  y: number;
  size: number;
  tone: T;
  opacity: number;
  drift: Drift;
}

export type ShapeKind = "triangle" | "circle" | "hexagon";
export type ShapeVariant = "filled" | "outline" | "dashed";

export interface Shape<T extends Tone = Tone> {
  id: string;
  kind: ShapeKind;
  variant: ShapeVariant;
  x: number;
  y: number;
  size: number;
  tone: T;
  opacity: number;
  period: number;
  direction: 1 | -1;
  mobile: boolean;
}

export type SectionBackgroundPresetId =
  | "hero"
  | "about"
  | "experience"
  | "projects"
  | "media";

export type LayerIntensity = Record<DepthLayerId, number>;

interface PresetBase {
  particles: boolean;
  intensity: LayerIntensity;
}

export interface HeroPreset extends PresetBase {
  id: "hero";
  calmZone: true;
  glows: Glow[];
  shapes: Shape[];
  particleTone: Tone;
}

export interface ContentPreset extends PresetBase {
  id: Exclude<SectionBackgroundPresetId, "hero">;
  calmZone: false;
  glows: Glow<ContentTone>[];
  shapes: Shape<ContentTone>[];
  particleTone: ContentTone;
}

export type SectionBackgroundPreset = HeroPreset | ContentPreset;

export interface ParticleSettings {
  areaPerParticle: number;
  min: number;
  max: number;
  radius: [number, number];
  alpha: [number, number];
  speed: [number, number];
  repelRadius: number;
  repelForce: number;
  damping: number;
  maxDpr: number;
}

export interface CalmZone {
  rx: string;
  ry: string;
  minAlpha: number;
}

export const DEPTH_LAYERS: Record<DepthLayerId, DepthLayer> = {
  far: { parallax: 0.02, followDuration: 1.2 },
  mid: { parallax: 0.05, followDuration: 1.0 },
  near: { parallax: 0.09, followDuration: 0.8 },
};

export const PARTICLES: ParticleSettings = {
  areaPerParticle: 14000,
  min: 24,
  max: 80,
  radius: [0.8, 2.4],
  alpha: [0.25, 0.7],
  speed: [6, 28],
  repelRadius: 120,
  repelForce: 260,
  damping: 0.92,
  maxDpr: 2,
};

export const CALM_ZONE: CalmZone = {
  rx: "30%",
  ry: "22.5%",
  minAlpha: 0.03,
};

export const EDGE_FADE = { size: "96px" };

const MASK_SCALE = 1.8;

export const calmZoneMask = (): string => {
  const rx = parseFloat(CALM_ZONE.rx) * MASK_SCALE;
  const ry = parseFloat(CALM_ZONE.ry) * MASK_SCALE;
  const calmEdge = Math.round((1 / MASK_SCALE) * 100);
  const a = CALM_ZONE.minAlpha;

  return `radial-gradient(ellipse ${rx}% ${ry}% at 50% 50%, rgba(0,0,0,${a}) 0%, rgba(0,0,0,${a}) ${calmEdge}%, rgba(0,0,0,1) 100%)`;
};

export const edgeFadeMask = (): string =>
  `linear-gradient(to bottom, transparent 0%, black ${EDGE_FADE.size}, black calc(100% - ${EDGE_FADE.size}), transparent 100%)`;

export const backgroundMask = (preset: SectionBackgroundPreset): CSSProperties => {
  const edge = edgeFadeMask();

  if (!preset.calmZone) {
    return { maskImage: edge, WebkitMaskImage: edge };
  }

  const both = `${edge}, ${calmZoneMask()}`;
  return {
    maskImage: both,
    WebkitMaskImage: both,
    maskComposite: "intersect",
    WebkitMaskComposite: "source-in",
  };
};
