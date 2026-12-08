export const tileCount = (sectionHeight: number, viewportHeight: number): number => {
  if (sectionHeight <= 0 || viewportHeight <= 0) return 1;
  return Math.max(1, Math.round(sectionHeight / viewportHeight));
};

export const tileIndexes = (tiles: number): number[] =>
  Array.from({ length: tiles }, (_, i) => i);

export const isMirrored = (tile: number): boolean => tile % 2 === 1;

export const mirrorX = (x: number, tile: number): number =>
  isMirrored(tile) ? 100 - x : x;
