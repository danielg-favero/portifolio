"use client";

import { HTMLAttributes } from "react";

import { useTypewritter } from "./useTypewritter";
import { useTypewritterCursor } from "./useTypeWritterCursos";

interface TypewritterProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  delay?: number;
  infinite?: boolean;
  paused?: boolean;
  pauseDelay?: number;
  onCycleComplete?: () => void;
}

export const Typewritter: React.FC<TypewritterProps> = ({
  text,
  delay = 100,
  infinite = true,
  paused = false,
  pauseDelay,
  onCycleComplete,
  ...props
}) => {
  const animatedText = useTypewritter({
    text,
    delay,
    infinite,
    paused,
    pauseDelay,
    onCycleComplete,
  });
  const cursor = useTypewritterCursor({ delay: 500, paused });

  return (
    <span aria-hidden="true" {...props}>
      {animatedText}
      <span className="inline-block w-[1ch]">{cursor}</span>
    </span>
  );
};
