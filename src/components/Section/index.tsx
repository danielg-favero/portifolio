import React from "react";

import { cn } from "@/utils";

import { ISectionProps } from "./types";

export * from "./types";

export const Section: React.FC<ISectionProps> = ({
  children,
  titleId,
  className,
  ...rest
}) => {
  return (
    <section
      {...rest}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cn("w-full px-4 py-20 scroll-mt-8 outline-none", className)}
    >
      <div className="m-auto max-w-7xl">{children}</div>
    </section>
  );
};
