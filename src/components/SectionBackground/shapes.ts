const round = (n: number) => Math.round(n * 100) / 100;

/** Equilateral triangle centred on its bounding box, so it rotates in place. */
export const trianglePoints = (side: number): string => {
  const half = round(side / 2);
  const h = round((side * Math.sqrt(3)) / 4);
  return `0,${-h} ${half},${h} ${-half},${h}`;
};

/** Regular pointy-top hexagon (like HexagonButton), circumradius size/2, centred on the origin. */
export const hexagonPoints = (size: number): string => {
  const r = size / 2;
  return Array.from({ length: 6 }, (_, k) => {
    const theta = ((-90 + 60 * k) * Math.PI) / 180;
    return `${round(r * Math.cos(theta))},${round(r * Math.sin(theta))}`;
  }).join(" ");
};
