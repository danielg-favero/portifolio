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

const resolve = (token) => {
  const value = token.split(".").reduce((node, key) => node?.[key], colors);
  if (typeof value !== "string" || !/^#[0-9a-f]{6}$/i.test(value)) {
    throw new Error(`Token "${token}" is not a 6-digit hex color in tailwind.config.js`);
  }
  return value;
};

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

for (const [fg, bg, min, note] of pairs) {
  const ratio = contrast(resolve(fg), resolve(bg));
  const ok = ratio >= min;
  if (!ok) failures++;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${fg.padEnd(18)} on ${bg.padEnd(15)} ${ratio
      .toFixed(2)
      .padStart(5)} (min ${min})${note ? `  ${note}` : ""}`
  );
}

if (failures > 0) {
  console.error(`\n${failures} pair(s) below the WCAG minimum.`);
  process.exit(1);
}

console.log(`\nAll ${pairs.length} pairs pass.`);
