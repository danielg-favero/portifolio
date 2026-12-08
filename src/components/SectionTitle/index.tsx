import React from "react";

import { cn } from "@/utils";

import { ISectionTitleProps } from "./types";

export * from "./types";

export const SectionTitle: React.FC<ISectionTitleProps> = ({
  children,
  className,
  sectionId,
  ...rest
}) => {
  return (
    <div className="flex items-center gap-3 mb-20 lg:mb-32">
      <div aria-hidden="true" className="w-6 h-7 hexagon bg-action-bg" />
      <h2
        {...rest}
        className={cn("text-title font-medium text-content-primary", className)}
      >
        <a
          href={`#${sectionId}`}
          className="rounded-sm hover:text-content-accent motion-safe:transition-colors motion-safe:duration-fast"
        >
          {children}
        </a>
      </h2>
    </div>
  );
};
