import { DetailedHTMLProps, HTMLAttributes } from "react";

export interface ISectionTitleProps
  extends DetailedHTMLProps<
    HTMLAttributes<HTMLHeadingElement>,
    HTMLHeadingElement
  > {
  id: string;
  sectionId: string;
}
