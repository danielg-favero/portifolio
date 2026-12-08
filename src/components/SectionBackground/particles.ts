import { PARTICLES } from "./config";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Cruise velocity the damping converges back to. */
  cx: number;
  cy: number;
  r: number;
  a: number;
}

export interface Pointer {
  x: number;
  y: number;
  active: boolean;
}

const MAX_DT = 0.05;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const between = ([min, max]: [number, number], rand: () => number) =>
  min + (max - min) * rand();

export const targetCount = (w: number, h: number): number => {
  if (w <= 0 || h <= 0) return 0;
  return clamp(
    Math.round((w * h) / PARTICLES.areaPerParticle),
    PARTICLES.min,
    PARTICLES.max,
  );
};

export const createParticle = (
  w: number,
  h: number,
  rand: () => number = Math.random,
): Particle => {
  const angle = rand() * Math.PI * 2;
  const speed = between(PARTICLES.speed, rand);
  const cx = Math.cos(angle) * speed;
  const cy = Math.sin(angle) * speed;

  return {
    x: rand() * w,
    y: rand() * h,
    vx: cx,
    vy: cy,
    cx,
    cy,
    r: between(PARTICLES.radius, rand),
    a: between(PARTICLES.alpha, rand),
  };
};

/** Rescales positions to the new area and adds/removes particles to keep density constant. */
export const syncParticles = (
  list: Particle[],
  prevW: number,
  prevH: number,
  w: number,
  h: number,
): void => {
  if (prevW > 0 && prevH > 0) {
    const sx = w / prevW;
    const sy = h / prevH;
    for (const p of list) {
      p.x *= sx;
      p.y *= sy;
    }
  }

  const target = targetCount(w, h);
  while (list.length < target) list.push(createParticle(w, h));
  if (list.length > target) list.length = target;
};

export const stepParticles = (
  list: Particle[],
  dtSeconds: number,
  w: number,
  h: number,
  pointer?: Pointer,
): void => {
  const dt = Math.min(Math.max(dtSeconds, 0), MAX_DT);
  const ease = 1 - Math.pow(PARTICLES.damping, dt * 60);
  const { repelRadius, repelForce } = PARTICLES;

  for (const p of list) {
    if (pointer?.active) {
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < repelRadius) {
        const push = repelForce * (1 - d / repelRadius) ** 2 * dt;
        p.vx += (dx / d) * push;
        p.vy += (dy / d) * push;
      }
    }

    p.vx += (p.cx - p.vx) * ease;
    p.vy += (p.cy - p.vy) * ease;

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (p.x < -p.r) p.x = w + p.r;
    else if (p.x > w + p.r) p.x = -p.r;
    if (p.y < -p.r) p.y = h + p.r;
    else if (p.y > h + p.r) p.y = -p.r;
  }
};

export const drawParticles = (
  ctx: CanvasRenderingContext2D,
  list: Particle[],
  color: string,
  dpr: number,
): void => {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width / dpr, height / dpr);
  ctx.fillStyle = color;

  for (const p of list) {
    ctx.globalAlpha = p.a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
};
