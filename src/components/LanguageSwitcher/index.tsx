import Link from "next/link";

import { VisuallyHidden } from "@/components/VisuallyHidden";
import { Locales } from "@/types";
import { cn, toHtmlLang } from "@/utils";

interface LanguageSwitcherProps {
  locales: Locales[];
  currentLang: string;
  languageNames: Record<string, string>;
  label: string;
  className?: string;
}

const localeFlags = [
  { label: "PT", value: "pt-br", flag: "🇧🇷" },
  { label: "EN", value: "en-us", flag: "🇺🇸" },
];

export const LanguageSwitcher = ({
  locales,
  currentLang,
  languageNames,
  label,
  className,
}: LanguageSwitcherProps) => (
  <nav
    aria-label={label}
    className={className}
  >
    <ul className="flex flex-wrap items-center gap-1">
      {locales.map(({ lang, url }) => {
        const isCurrent = lang === currentLang;
        const htmlLang = toHtmlLang(lang);
        const locale = localeFlags.find(({ value }) => value === lang);

        return (
          <li key={lang}>
            <Link
              href={`/${url}`}
              lang={htmlLang}
              hrefLang={htmlLang}
              aria-current={isCurrent ? "true" : undefined}
              className={cn(
                "inline-flex items-center gap-2 min-h-[44px] min-w-[44px] px-3 rounded-sm text-body-sm",
                "underline-offset-4 decoration-2",
                "group-data-[scrolled]/header:text-caption motion-safe:transition-[font-size] motion-safe:duration-fast",
                isCurrent
                  ? "text-content-primary decoration-action-bg"
                  : "text-content-secondary hover:text-content-primary",
              )}
            >
              {locale && <span aria-hidden="true">{locale.flag}</span>}
              {locale?.label ?? htmlLang}
              {languageNames[lang] && (
                <VisuallyHidden> {languageNames[lang]}</VisuallyHidden>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  </nav>
);
