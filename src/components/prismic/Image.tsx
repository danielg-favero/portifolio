import { ImageField } from "@prismicio/client";
import { PrismicNextImage, PrismicNextImageProps } from "@prismicio/next";
import React from "react";

import { IPrismicComponentsProps } from "./types";

export const PrismicImage: React.FC<
  IPrismicComponentsProps<ImageField> &
    Omit<PrismicNextImageProps, "alt" | "fallbackAlt" | "field">
> = ({ className, field, ...rest }) => {
  return (
    <PrismicNextImage
      className={className}
      field={field}
      fallbackAlt=""
      {...rest}
    />
  );
};
