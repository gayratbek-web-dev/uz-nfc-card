import type { Lang } from "./i18n";

// Site-wide settings. Change them here or through environment variables.
export const site = {
  /** Shown in the browser tab and on the home page. */
  name: "uz-nfc-card",
  /** Public address, used in QR codes, vCards and share links. Set NEXT_PUBLIC_SITE_URL in production. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  /** Language for the home page and for profiles that do not set "lang". */
  defaultLang: "uz" as Lang,
  /** List public profiles on the home page. Set to false for a private deployment. */
  showDirectory: true,
};

export function profileUrl(slug: string, lang?: Lang) {
  return lang ? `${site.url}/${slug}/${lang}` : `${site.url}/${slug}`;
}
