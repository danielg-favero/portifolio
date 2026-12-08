import { useEffect, useRef, useState } from "react";

type Direction = "forward" | "backward";

interface UseTypewritterParams {
  text: string;
  delay?: number;
  infinite?: boolean;
  paused?: boolean;
  pauseDelay?: number;
  onCycleComplete?: () => void;
}

export const useTypewritter = ({
  text,
  delay = 100,
  infinite = true,
  paused = false,
  pauseDelay = 0,
  onCycleComplete,
}: UseTypewritterParams) => {
  const [length, setLength] = useState(0);
  const [direction, setDirection] = useState<Direction>("forward");

  const onCycleCompleteRef = useRef(onCycleComplete);
  onCycleCompleteRef.current = onCycleComplete;

  useEffect(() => {
    if (paused) return;

    let wait = delay;
    let step: () => void;

    if (direction === "forward") {
      if (length < text.length) {
        step = () => setLength((current) => current + 1);
      } else {
        if (!infinite) return;
        wait = pauseDelay || delay;
        step = () => setDirection("backward");
      }
    } else if (length > 0) {
      step = () => setLength((current) => current - 1);
    } else {
      step = () => {
        setDirection("forward");
        onCycleCompleteRef.current?.();
      };
    }

    const timeout = setTimeout(step, wait);

    return () => clearTimeout(timeout);
  }, [length, direction, text, delay, infinite, paused, pauseDelay]);

  return text.slice(0, length);
};
