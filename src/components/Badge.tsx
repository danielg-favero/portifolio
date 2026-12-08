import React, { PropsWithChildren } from "react";

import { cn } from "@/utils";

type BadgeVariant = "primary" | "secondary" | "tertiary";
type BadgeSize = "md" | "sm";

interface IBadgeProps extends PropsWithChildren {
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

const variantStyle: Record<BadgeVariant, string> = {
  primary: "bg-action-bg text-content-primary",
  secondary: "bg-surface-strong text-content-primary",
  tertiary: "bg-surface-raised text-content-primary",
};

const sizeStyle: Record<BadgeSize, string> = {
  md: "px-8 py-2 text-caption lg:text-body-sm",
  sm: "px-4 py-1.5 text-caption",
};

export const Badge: React.FC<IBadgeProps> = ({
  size = "md",
  variant = "primary",
  className,
  children,
}) => (
  <span
    className={cn(
      "inline-block rounded-full w-fit font-normal text-center",
      variantStyle[variant],
      sizeStyle[size],
      className
    )}
  >
    {children}
  </span>
);
