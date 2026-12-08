"use client";

import React from "react";

import { Action } from "../Action";
import { ISliderButtonProps } from "./types";

export type { ISliderButtonProps } from "./types";

export const SliderButton: React.FC<ISliderButtonProps> = (props) => (
  <Action variant="slider" {...props} />
);
