import React, { PropsWithChildren } from "react";

export const VisuallyHidden: React.FC<PropsWithChildren> = ({ children }) => (
  <span className="sr-only">{children}</span>
);
