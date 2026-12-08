import { useParams } from "next/navigation";

import { AvailableLocales } from "@/types";

const KNOWN_LOCALES: readonly AvailableLocales[] = ["pt-br", "en-us"];

export function isKnownLocale(locale: string): locale is AvailableLocales {
  return (KNOWN_LOCALES as readonly string[]).includes(locale);
}

export function useLocale() {
  const params = useParams<{ lang: string }>();

  return { currentLocale: params?.lang ?? "" };
}
