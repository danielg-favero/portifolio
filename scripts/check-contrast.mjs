#!/usr/bin/env node

import config from "../tailwind.config.js";

const { colors } = config.theme;

const NORMAL = 4.5;
const LARGE = 3;

const surfaces = ["base", "alt", "raised", "strong"].map((s) => `surface.${s}`);

const pairs = [
  ...surfaces.map((bg) => ["content.primary", bg, NORMAL]),
  ["content.primary", "action.bg", NORMAL],
  ...surfaces.map((bg) => ["content.secondary", bg, NORMAL]),
  ...surfaces.map((bg) => ["content.accent", bg, NORMAL]),
  ["content.display", "surface.base", LARGE, "large text (h1) only"],
  ["action.fg", "action.bg", NORMAL],
  ["action.fg", "action.hover", NORMAL],
  ["action.fg", "action.active", NORMAL],
  ["focus", "surface.base", LARGE, "focus indicator"],
  ["focus", "surface.alt", LARGE, "focus indicator"],
  ["focus", "surface.raised", LARGE, "focus indicator"],
];

// Hero background (specs/002, research R6): every decorative layer sits under a
// "calm zone" mask whose alpha behind the Hero copy is CALM_ZONE.minAlpha.
// The most opaque layer is the particles (alpha <= 0.7, tone content.accent);
// glows and shapes stay <= 0.4. Worst-case tint behind the text is therefore
// minAlpha × 0.7. Keep both numbers in sync with
// src/slices/Hero/HeroBackground/config.ts (CALM_ZONE.minAlpha, PARTICLES.alpha).
const CALM_ZONE_MIN_ALPHA = 0.03;
const MAX_LAYER_ALPHA = 0.7;
const CALM_ZONE_ALPHA = Number((CALM_ZONE_MIN_ALPHA * MAX_LAYER_ALPHA).toFixed(3));
const GLOW_TOKENS = ["action.bg", "action.hover", "content.accent"];

const resolve = (token) => {
  const value = token.split(".").reduce((node, key) => node?.[key], colors);
  if (typeof value !== "string" || !/^#[0-9a-f]{6}$/i.test(value)) {
    throw new Error(`Token "${token}" is not a 6-digit hex color in tailwind.config.js`);
  }
  return value;
};

const mix = (fgHex, bgHex, alpha) => {
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return (
    "#" +
    [1, 3, 5]
      .map((i) => Math.round(channel(fgHex, i) * alpha + channel(bgHex, i) * (1 - alpha)))
      .map((c) => c.toString(16).padStart(2, "0"))
      .join("")
  );
};

const composites = GLOW_TOKENS.flatMap((glow) => {
  const bgHex = mix(resolve(glow), resolve("surface.base"), CALM_ZONE_ALPHA);
  const label = `base+${glow}@${CALM_ZONE_ALPHA}`;
  return [
    { fg: "content.display", bgHex, label, min: LARGE, note: "h1 over calm zone" },
    { fg: "content.secondary", bgHex, label, min: NORMAL, note: "copy over calm zone" },
  ];
});

// Content-section presets (specs/002, research R13): no calm zone, so every
// layer is dimmed and content.accent is not allowed as a tone. Worst case is all
// layers stacked at their max alpha. Keep in sync with
// src/components/SectionBackground/presets.ts (intensity) and the max alphas in
// config.ts / data-model.md (glow 0.35, shape 0.4, particle 0.7).
const LAYER_MAX = { far: 0.35, mid: 0.4, near: 0.7 };
const CONTENT_PRESETS = {
  ambient: { far: 0.3, mid: 0.3, near: 0.17 }, // about, experience
  shapes: { far: 0, mid: 0.5, near: 0 }, // projects, media
};
const CONTENT_TONES = ["action.bg", "action.hover", "surface.strong"];
const CONTENT_TEXT = [
  ["content.primary", NORMAL],
  ["content.secondary", NORMAL],
  ["content.accent", NORMAL],
  ["focus", LARGE],
];

const presetComposites = Object.entries(CONTENT_PRESETS).flatMap(([name, intensity]) => {
  const clear = Object.keys(LAYER_MAX).reduce(
    (acc, layer) => acc * (1 - LAYER_MAX[layer] * intensity[layer]),
    1
  );
  const tint = Number((1 - clear).toFixed(3));
  // Sections alternate surface.base / surface.alt (src/app/[lang]/page.tsx).
  return ["base", "alt"].flatMap((surface) =>
    CONTENT_TONES.flatMap((tone) => {
      const bgHex = mix(resolve(tone), resolve(`surface.${surface}`), tint);
      return CONTENT_TEXT.map(([fg, min]) => ({
        fg,
        bgHex,
        label: `${surface}+${tone}@${tint}`,
        min,
        note: `${name} preset worst case`,
      }));
    })
  );
});

// Sticky header (src/components/Header/StickyHeader.tsx): surface.base over
// blurred page content. Worst case behind it is pure white (project images).
// Keep in sync with the bg-surface-base opacity of the header.
const HEADER_ALPHA = 0.87;
const headerComposites = CONTENT_TEXT.map(([fg, min]) => ({
  fg,
  bgHex: mix(resolve("surface.base"), "#FFFFFF", HEADER_ALPHA),
  label: `white+base@${HEADER_ALPHA}`,
  min,
  note: "sticky header worst case",
}));

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

let failures = 0;

const checks = [
  ...pairs.map(([fg, bg, min, note]) => ({ fg, bgHex: resolve(bg), label: bg, min, note })),
  ...composites,
  ...presetComposites,
  ...headerComposites,
];

for (const { fg, bgHex, label, min, note } of checks) {
  const ratio = contrast(resolve(fg), bgHex);
  const ok = ratio >= min;
  if (!ok) failures++;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${fg.padEnd(18)} on ${label.padEnd(15)} ${ratio
      .toFixed(2)
      .padStart(5)} (min ${min})${note ? `  ${note}` : ""}`
  );
}

if (failures > 0) {
  console.error(`\n${failures} pair(s) below the WCAG minimum.`);
  process.exit(1);
}

console.log(`\nAll ${checks.length} pairs pass.`);
