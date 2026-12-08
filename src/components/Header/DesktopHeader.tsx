"use client";

import { GroupField } from "@prismicio/client";

import { useUiLabels } from "../UiLabelsProvider";
import { HeaderLink } from "./HeaderLink";
import {
  PageHeaderDocumentDataLinksItem,
  Simplify,
} from "../../../prismicio-types";

interface DesktopHeaderProps {
  links: GroupField<Simplify<PageHeaderDocumentDataLinksItem>>;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({ links }) => {
  const { labels } = useUiLabels();

  return (
    <nav
      aria-label={labels.nav_label}
      className="hidden lg:flex absolute right-1/2 translate-x-1/2 top-4 z-10"
    >
      <ul className="flex flex-row justify-center">
        {links.map((link) => (
          <li key={link.label}>
            <HeaderLink link={link}>{link.label}</HeaderLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
