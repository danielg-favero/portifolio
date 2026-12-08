"use client";

import React from "react";

import { Action } from "../Action";
import { IButtonProps } from "./types";

export type { IButtonProps } from "./types";

export const Button: React.FC<IButtonProps> = (props) => (
  <Action variant="primary" {...props} />
);
