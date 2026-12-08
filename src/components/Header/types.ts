import { PropsWithChildren } from "react";

import {
  PageHeaderDocumentDataLinksItem,
  Simplify,
} from "../../../prismicio-types";

export interface IHeaderLinkProps extends PropsWithChildren {
  link: Simplify<PageHeaderDocumentDataLinksItem>;
  className?: string;
  onNavigate?: () => void;
}
