import { DetailedHTMLProps, HTMLAttributes } from "react";

export interface ISectionProps
  extends DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> {
  id: string;
  titleId: string;
}
