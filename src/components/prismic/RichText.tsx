import { RichTextField } from "@prismicio/client";
import { PrismicRichText, PrismicRichTextProps } from "@prismicio/react";
import React from "react";

import { cn } from "@/utils";

import { IPrismicComponentsProps } from "./types";

export const RichText: React.FC<
  IPrismicComponentsProps<RichTextField> &
    PrismicRichTextProps & { headingId?: string }
> = ({ className, field, headingId, ...rest }) => {
  return (
    <PrismicRichText
      field={field}
      components={{
        heading1: ({ children }) => (
          <h1
            id={headingId}
            className={cn(
              "text-display font-semibold text-content-display",
              className
            )}
          >
            {children}
          </h1>
        ),
        heading2: ({ children }) => (
          <h2
            className={cn(
              "text-title font-medium text-content-primary",
              className
            )}
          >
            {children}
          </h2>
        ),
        heading3: ({ children }) => (
          <h3
            className={cn(
              "text-title-sm font-medium text-content-primary",
              className
            )}
          >
            {children}
          </h3>
        ),
        heading4: ({ children }) => (
          <h4
            className={cn(
              "text-title-sm font-medium text-content-primary",
              className
            )}
          >
            {children}
          </h4>
        ),
        paragraph: ({ children }) => (
          <p
            className={cn(
              "text-body font-light text-content-primary",
              className
            )}
          >
            {children}
          </p>
        ),
      }}
      {...rest}
    />
  );
};
