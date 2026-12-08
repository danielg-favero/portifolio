import type { LinkField } from "@prismicio/client";

import type { ActionLinkProps } from "../Action/types";

export interface ILinkButtonProps extends Omit<ActionLinkProps, "variant"> {
  field: LinkField;
}
