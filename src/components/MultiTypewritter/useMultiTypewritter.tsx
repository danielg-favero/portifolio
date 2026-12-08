"use client";

import { useCallback, useState } from "react";

export const useMultiTypewritter = (words: string[]) => {
  const [index, setIndex] = useState(0);

  const next = useCallback(() => {
    setIndex((current) => (current + 1) % Math.max(words.length, 1));
  }, [words.length]);

  return { currentWord: words[index] ?? "", next };
};
