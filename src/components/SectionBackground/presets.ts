import type {
  ContentPreset,
  HeroPreset,
  SectionBackgroundPreset,
  SectionBackgroundPresetId,
} from "./config";

// Limits for every value here: specs/002-hero-background-animation/data-model.md.
// Intensities of the content presets are mirrored in scripts/check-contrast.mjs.

const HERO: HeroPreset = {
  id: "hero",
  calmZone: true,
  particles: true,
  particleTone: "content.accent",
  intensity: { far: 1, mid: 1, near: 1 },
  // Every glow and shape sits outside the central 60% × 45% ellipse (calm zone).
  glows: [
    { id: "glow-top-left", x: 12, y: 18, size: 55, tone: "action.bg", opacity: 0.32, drift: { x: 6, y: 5, scale: 1.12, duration: 18 } },
    { id: "glow-top-right", x: 88, y: 24, size: 45, tone: "content.accent", opacity: 0.22, drift: { x: -5, y: 7, scale: 0.92, duration: 22 } },
    { id: "glow-bottom", x: 62, y: 92, size: 60, tone: "action.hover", opacity: 0.28, drift: { x: -7, y: -4, scale: 1.08, duration: 15 } },
  ],
  shapes: [
    { id: "tri-filled-left", kind: "triangle", variant: "filled", x: 8, y: 30, size: 40, tone: "action.bg", opacity: 0.35, period: 36, direction: 1, mobile: true },
    { id: "circle-outline-bottom-left", kind: "circle", variant: "outline", x: 20, y: 80, size: 72, tone: "content.accent", opacity: 0.3, period: 48, direction: -1, mobile: true },
    { id: "tri-dashed-top-right", kind: "triangle", variant: "dashed", x: 85, y: 12, size: 64, tone: "content.accent", opacity: 0.35, period: 42, direction: -1, mobile: true },
    { id: "circle-filled-right", kind: "circle", variant: "filled", x: 92, y: 60, size: 24, tone: "action.hover", opacity: 0.4, period: 24, direction: 1, mobile: true },
    { id: "circle-dashed-bottom-right", kind: "circle", variant: "dashed", x: 78, y: 88, size: 88, tone: "content.accent", opacity: 0.25, period: 60, direction: 1, mobile: true },
    { id: "hex-dashed-top-left", kind: "hexagon", variant: "dashed", x: 22, y: 14, size: 56, tone: "content.accent", opacity: 0.3, period: 44, direction: 1, mobile: true },
    { id: "tri-outline-top", kind: "triangle", variant: "outline", x: 72, y: 8, size: 48, tone: "action.hover", opacity: 0.35, period: 30, direction: 1, mobile: false },
    { id: "hex-filled-bottom", kind: "hexagon", variant: "filled", x: 30, y: 92, size: 32, tone: "action.bg", opacity: 0.4, period: 52, direction: -1, mobile: false },
    { id: "hex-outline-left", kind: "hexagon", variant: "outline", x: 4, y: 55, size: 40, tone: "action.bg", opacity: 0.4, period: 28, direction: -1, mobile: false },
  ],
};

const AMBIENT_INTENSITY = { far: 0.3, mid: 0.3, near: 0.17 };
const SHAPES_ONLY_INTENSITY = { far: 0, mid: 0.5, near: 0 };

const ABOUT: ContentPreset = {
  id: "about",
  calmZone: false,
  particles: true,
  particleTone: "action.hover",
  intensity: AMBIENT_INTENSITY,
  glows: [
    { id: "glow-right", x: 90, y: 15, size: 50, tone: "action.bg", opacity: 0.35, drift: { x: -6, y: 6, scale: 1.1, duration: 20 } },
    { id: "glow-left", x: 8, y: 80, size: 45, tone: "action.hover", opacity: 0.3, drift: { x: 5, y: -5, scale: 0.92, duration: 17 } },
  ],
  shapes: [
    { id: "hex-outline-top-left", kind: "hexagon", variant: "outline", x: 6, y: 12, size: 64, tone: "action.hover", opacity: 0.4, period: 40, direction: 1, mobile: true },
    { id: "tri-filled-right", kind: "triangle", variant: "filled", x: 93, y: 22, size: 36, tone: "action.bg", opacity: 0.4, period: 32, direction: -1, mobile: true },
    { id: "circle-dashed-right", kind: "circle", variant: "dashed", x: 90, y: 58, size: 80, tone: "action.hover", opacity: 0.35, period: 54, direction: 1, mobile: true },
    { id: "hex-filled-left", kind: "hexagon", variant: "filled", x: 8, y: 70, size: 28, tone: "action.bg", opacity: 0.4, period: 26, direction: -1, mobile: true },
    { id: "tri-dashed-left", kind: "triangle", variant: "dashed", x: 12, y: 40, size: 52, tone: "surface.strong", opacity: 0.4, period: 46, direction: 1, mobile: false },
    { id: "circle-outline-bottom-right", kind: "circle", variant: "outline", x: 95, y: 88, size: 44, tone: "action.bg", opacity: 0.35, period: 36, direction: -1, mobile: false },
    { id: "hex-dashed-bottom-left", kind: "hexagon", variant: "dashed", x: 4, y: 92, size: 72, tone: "action.hover", opacity: 0.3, period: 58, direction: 1, mobile: false },
  ],
};

const EXPERIENCE: ContentPreset = {
  id: "experience",
  calmZone: false,
  particles: true,
  particleTone: "action.hover",
  intensity: AMBIENT_INTENSITY,
  glows: [
    { id: "glow-top-left", x: 10, y: 20, size: 55, tone: "action.hover", opacity: 0.3, drift: { x: 7, y: 4, scale: 1.08, duration: 19 } },
    { id: "glow-bottom-right", x: 92, y: 75, size: 50, tone: "action.bg", opacity: 0.35, drift: { x: -5, y: -6, scale: 0.9, duration: 16 } },
  ],
  shapes: [
    { id: "circle-filled-top-right", kind: "circle", variant: "filled", x: 92, y: 10, size: 30, tone: "action.hover", opacity: 0.4, period: 28, direction: 1, mobile: true },
    { id: "hex-dashed-left", kind: "hexagon", variant: "dashed", x: 7, y: 26, size: 76, tone: "action.bg", opacity: 0.35, period: 50, direction: -1, mobile: true },
    { id: "tri-outline-right", kind: "triangle", variant: "outline", x: 94, y: 46, size: 56, tone: "action.hover", opacity: 0.4, period: 38, direction: 1, mobile: true },
    { id: "hex-outline-left", kind: "hexagon", variant: "outline", x: 10, y: 64, size: 40, tone: "action.bg", opacity: 0.4, period: 30, direction: 1, mobile: true },
    { id: "tri-filled-bottom-left", kind: "triangle", variant: "filled", x: 5, y: 86, size: 34, tone: "action.bg", opacity: 0.4, period: 44, direction: -1, mobile: false },
    { id: "circle-dashed-bottom-right", kind: "circle", variant: "dashed", x: 88, y: 80, size: 64, tone: "surface.strong", opacity: 0.4, period: 56, direction: 1, mobile: false },
    { id: "hex-filled-top-left", kind: "hexagon", variant: "filled", x: 14, y: 6, size: 26, tone: "action.hover", opacity: 0.35, period: 24, direction: -1, mobile: false },
  ],
};

const PROJECTS: ContentPreset = {
  id: "projects",
  calmZone: false,
  particles: false,
  particleTone: "action.hover",
  intensity: SHAPES_ONLY_INTENSITY,
  glows: [],
  shapes: [
    { id: "tri-outline-top-left", kind: "triangle", variant: "outline", x: 6, y: 18, size: 48, tone: "action.hover", opacity: 0.4, period: 36, direction: 1, mobile: true },
    { id: "hex-filled-right", kind: "hexagon", variant: "filled", x: 94, y: 30, size: 32, tone: "action.bg", opacity: 0.4, period: 30, direction: -1, mobile: true },
    { id: "circle-dashed-bottom-left", kind: "circle", variant: "dashed", x: 8, y: 78, size: 70, tone: "action.hover", opacity: 0.35, period: 52, direction: 1, mobile: true },
    { id: "hex-dashed-bottom-right", kind: "hexagon", variant: "dashed", x: 90, y: 84, size: 60, tone: "action.bg", opacity: 0.35, period: 46, direction: -1, mobile: false },
    { id: "circle-filled-top-right", kind: "circle", variant: "filled", x: 95, y: 8, size: 22, tone: "action.hover", opacity: 0.4, period: 26, direction: 1, mobile: false },
    { id: "tri-filled-left", kind: "triangle", variant: "filled", x: 3, y: 50, size: 30, tone: "surface.strong", opacity: 0.4, period: 40, direction: -1, mobile: false },
  ],
};

const MEDIA: ContentPreset = {
  id: "media",
  calmZone: false,
  particles: false,
  particleTone: "action.hover",
  intensity: SHAPES_ONLY_INTENSITY,
  glows: [],
  shapes: [
    { id: "hex-outline-top-right", kind: "hexagon", variant: "outline", x: 92, y: 16, size: 56, tone: "action.hover", opacity: 0.4, period: 42, direction: -1, mobile: true },
    { id: "circle-filled-left", kind: "circle", variant: "filled", x: 6, y: 34, size: 26, tone: "action.bg", opacity: 0.4, period: 28, direction: 1, mobile: true },
    { id: "tri-dashed-bottom-right", kind: "triangle", variant: "dashed", x: 90, y: 74, size: 64, tone: "action.hover", opacity: 0.35, period: 50, direction: 1, mobile: true },
    { id: "tri-filled-bottom-left", kind: "triangle", variant: "filled", x: 10, y: 88, size: 34, tone: "action.bg", opacity: 0.4, period: 34, direction: -1, mobile: false },
    { id: "circle-outline-top-left", kind: "circle", variant: "outline", x: 4, y: 8, size: 48, tone: "action.hover", opacity: 0.35, period: 38, direction: 1, mobile: false },
    { id: "hex-dashed-right", kind: "hexagon", variant: "dashed", x: 96, y: 52, size: 72, tone: "surface.strong", opacity: 0.4, period: 58, direction: -1, mobile: false },
  ],
};

export const PRESETS: Record<SectionBackgroundPresetId, SectionBackgroundPreset> = {
  hero: HERO,
  about: ABOUT,
  experience: EXPERIENCE,
  projects: PROJECTS,
  media: MEDIA,
};
