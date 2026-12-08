import React from "react";

import { cn } from "@/utils";

import { SectionBackground } from "../SectionBackground";
import { ISectionProps } from "./types";

export * from "./types";

export const Section: React.FC<ISectionProps> = ({
  children,
  titleId,
  className,
  background,
  ...rest
}) => {
  return (
    <section
      {...rest}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cn(
        "w-full px-4 py-20 scroll-mt-8 outline-none",
        background && "relative isolate",
        className,
      )}
    >
      {background && <SectionBackground preset={background} />}
      <div className="m-auto max-w-7xl">{children}</div>
    </section>
  );
};
