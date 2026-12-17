"use client";

import { PropsWithChildren, useEffect, useRef, useState } from "react";

export const StickyHeader: React.FC<PropsWithChildren> = ({ children }) => {
  const headerRef = useRef<HTMLElement>(null);
  const [atTop, setAtTop] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => {
      setAtTop(window.scrollY <= 0);
      setScrolled(window.scrollY > (headerRef.current?.offsetHeight ?? 0));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      ref={headerRef}
      data-at-top={atTop || undefined}
      data-scrolled={scrolled || undefined}
      className="group/header fixed inset-x-0 top-0 z-30 flex items-center h-16 lg:h-20 data-[scrolled]:h-14 px-2 lg:px-6 motion-safe:transition-[height] motion-safe:duration-base"
    >
      {/* backdrop-filter on the header itself would become the containing block
          of the fixed full-screen mobile menu, so it lives on its own layer. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-surface-base/[0.87] backdrop-blur-sm backdrop-brightness-200 shadow-header group-data-[at-top]/header:opacity-0 motion-safe:transition-opacity motion-safe:duration-base"
      />
      {children}
    </header>
  );
};
