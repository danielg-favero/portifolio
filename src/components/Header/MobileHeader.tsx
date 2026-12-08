"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GroupField } from "@prismicio/client";

import { cn } from "@/utils";
import { useFocusTrap } from "@/hooks";

import { Action } from "../Action";
import { Icon } from "../Icon";
import { useUiLabels } from "../UiLabelsProvider";
import { HeaderLink } from "./HeaderLink";

import {
  PageHeaderDocumentDataLinksItem,
  Simplify,
} from "../../../prismicio-types";

interface MobileHeaderProps {
  links: GroupField<Simplify<PageHeaderDocumentDataLinksItem>>;
}

const PANEL_ID = "mobile-nav";

export const MobileHeader: React.FC<MobileHeaderProps> = ({ links }) => {
  const { labels } = useUiLabels();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const close = useCallback(() => setIsOpen(false), []);

  useFocusTrap(containerRef, {
    active: isOpen,
    onEscape: close,
    initialFocusRef: navRef,
  });

  useEffect(() => {
    if (!isOpen) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="lg:hidden">
      <Action
        variant="icon"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        label={isOpen ? labels.nav_close : labels.nav_open}
        className={cn(
          "top-2 right-2 z-20 p-2 lg:p-2",
          isOpen ? "fixed" : "absolute"
        )}
      >
        <Icon name={isOpen ? "close" : "bars"} />
      </Action>
      <nav
        ref={navRef}
        id={PANEL_ID}
        aria-label={labels.nav_label}
        className={cn(
          "fixed inset-0 z-10 h-[100dvh] w-full bg-surface-alt flex flex-col justify-center",
          "motion-safe:transition-[opacity,visibility] motion-safe:duration-base",
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        )}
      >
        <ul className="flex flex-col gap-4">
          {links.map((link) => (
            <li key={link.label} className="flex justify-center">
              <HeaderLink link={link} onNavigate={close} className="w-full">
                {link.label}
              </HeaderLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
