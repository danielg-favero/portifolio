"use client";

import React from "react";

import { Action } from "../Action";
import { ILinkButtonProps } from "./types";

export type { ILinkButtonProps } from "./types";

export const LinkButton: React.FC<ILinkButtonProps> = (props) => (
  <Action variant="icon" {...props} />
);
