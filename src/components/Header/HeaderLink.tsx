"use client";

import React from "react";

import { Action } from "../Action";
import { IHeaderLinkProps } from "./types";

const targetId = (url?: string | null) => url?.split("#")[1];

export const HeaderLink: React.FC<IHeaderLinkProps> = ({
  children,
  className,
  link,
  onNavigate,
}) => {
  const url =
    "url" in link.internal_link ? link.internal_link.url : undefined;

  const handleClick = () => {
    onNavigate?.();

    const id = targetId(url);
    if (!id) return;

    requestAnimationFrame(() => {
      document.getElementById(id)?.focus({ preventScroll: true });
    });
  };

  return (
    <Action
      variant="nav"
      field={link.internal_link}
      external={false}
      onClick={handleClick}
      className={className}
    >
      {children}
    </Action>
  );
};
