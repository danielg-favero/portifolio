"use client";

import React from "react";

import { Action } from "../Action";
import { IHexagonButtonProps } from "./types";

export type { IHexagonButtonProps } from "./types";

export const HexagonButton: React.FC<IHexagonButtonProps> = (props) => (
  <Action variant="hexagon" {...props} />
);
