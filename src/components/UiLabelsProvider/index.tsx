"use client";

import { createContext, PropsWithChildren, useContext } from "react";

import type { UiLabels } from "@/types";

interface UiLabelsContextValue {
  labels: UiLabels;
  lang: string;
}

const UiLabelsContext = createContext<UiLabelsContextValue | null>(null);

export const UiLabelsProvider: React.FC<
  PropsWithChildren<UiLabelsContextValue>
> = ({ labels, lang, children }) => (
  <UiLabelsContext.Provider value={{ labels, lang }}>
    {children}
  </UiLabelsContext.Provider>
);

export function useUiLabels(): UiLabelsContextValue {
  const value = useContext(UiLabelsContext);

  if (!value) {
    throw new Error("useUiLabels must be used inside <UiLabelsProvider>.");
  }

  return value;
}
