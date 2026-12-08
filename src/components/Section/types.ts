import { DetailedHTMLProps, HTMLAttributes } from "react";

import type { SectionBackgroundPresetId } from "../SectionBackground/config";

export interface ISectionProps
  extends DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> {
  id: string;
  titleId: string;
  background?: SectionBackgroundPresetId;
}
