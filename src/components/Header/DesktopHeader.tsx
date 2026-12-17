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
      className="hidden lg:flex items-center absolute inset-y-0 right-1/2 translate-x-1/2"
    >
      <ul className="flex flex-row justify-center">
        {links.map((link) => (
          <li key={link.label}>
            <HeaderLink
              link={link}
              className="lg:group-data-[scrolled]/header:text-body-sm motion-safe:transition-[color,font-size]"
            >
              {link.label}
            </HeaderLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
