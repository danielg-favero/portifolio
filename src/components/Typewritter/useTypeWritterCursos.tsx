import { useEffect, useState } from "react";

interface UseTypewritterCursorParams {
  delay?: number;
  paused?: boolean;
}

export const useTypewritterCursor = ({
  delay = 500,
  paused = false,
}: UseTypewritterCursorParams) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (paused) {
      setVisible(true);
      return;
    }

    const timeout = setTimeout(() => {
      setVisible((currentVisible) => !currentVisible);
    }, delay);

    return () => clearTimeout(timeout);
  }, [delay, visible, paused]);

  return visible ? "|" : "";
};
