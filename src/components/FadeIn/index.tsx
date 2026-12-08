"use client";

import { PropsWithChildren, useEffect, useRef } from "react";

import { cn } from "@/utils";

import "./styles.css";

const PENDING = "fadein-pending";

export const FadeIn = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) => {
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = domRef.current;
    if (!element) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isBelowViewport =
      element.getBoundingClientRect().top > window.innerHeight;

    if (reduceMotion || !isBelowViewport) return;

    element.classList.add(PENDING);

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;

      element.classList.remove(PENDING);
      observer.disconnect();
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
      element.classList.remove(PENDING);
    };
  }, []);

  return (
    <div ref={domRef} className={cn("fadein h-full", className)}>
      {children}
    </div>
  );
};
