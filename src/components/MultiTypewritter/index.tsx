"use client";

import { HTMLAttributes } from "react";

import { useMultiTypewritter } from "./useMultiTypewritter";
import { Typewritter } from "../Typewritter";

interface MultiTypewritterProps extends HTMLAttributes<HTMLSpanElement> {
  words: string[];
  delay?: number;
  pauseDelay?: number;
  paused?: boolean;
}

export const MultiTypewritter: React.FC<MultiTypewritterProps> = ({
  words,
  delay = 100,
  pauseDelay = 1500,
  paused = false,
  ...props
}) => {
  const { currentWord, next } = useMultiTypewritter(words);

  return (
    <Typewritter
      text={currentWord}
      infinite
      delay={delay}
      pauseDelay={pauseDelay}
      paused={paused}
      onCycleComplete={next}
      {...props}
    />
  );
};
