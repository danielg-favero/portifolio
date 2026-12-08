export function toHtmlLang(lang: string): string {
  const [language, region, ...rest] = lang.split("-");

  if (!region) return language.toLowerCase();

  return [language.toLowerCase(), region.toUpperCase(), ...rest].join("-");
}
