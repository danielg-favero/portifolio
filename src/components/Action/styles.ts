import { cn } from "@/utils";

import type { ActionVariant } from "./types";

const scaleOnPress =
  "motion-safe:transition-transform motion-safe:duration-fast motion-safe:hover:scale-105 motion-safe:active:scale-95";

const disabled =
  "disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:pointer-events-none";

const variants: Record<ActionVariant, string> = {
  primary: cn(
    "flex items-center justify-center gap-4 w-full lg:w-fit min-h-[44px] px-12 py-3 lg:py-4 rounded",
    "text-body font-light tracking-widest text-center uppercase",
    "bg-action-bg text-action-fg hover:bg-action-hover active:bg-action-active",
    scaleOnPress
  ),
  hexagon: cn("group inline-flex rounded-sm text-action-fg", scaleOnPress),
  icon: cn(
    "inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2 lg:p-4 rounded-lg",
    "text-content-secondary hover:text-content-accent active:text-content-primary",
    scaleOnPress
  ),
  slider: cn(
    "flex items-center justify-center w-[72px] h-[72px] rounded-lg",
    "bg-surface-raised text-content-secondary hover:text-content-accent active:bg-surface-strong",
    scaleOnPress
  ),
  nav: cn(
    "inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-sm",
    "text-title lg:text-body font-medium text-center",
    "text-content-accent hover:text-content-primary active:text-content-secondary",
    "motion-safe:transition-colors motion-safe:duration-fast"
  ),
};

export const hexagonShapeStyles = cn(
  "hexagon flex items-center justify-center w-16 h-[72px] lg:w-[76px] lg:h-[88px]",
  "bg-action-bg group-hover:bg-action-hover group-active:bg-action-active",
  "motion-safe:transition-colors motion-safe:duration-fast"
);

export function actionStyles({
  variant = "primary",
  className,
}: {
  variant?: ActionVariant;
  className?: string;
}) {
  return cn(variants[variant], disabled, className);
}
