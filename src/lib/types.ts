import type { Lang } from "./i18n";
import type { ThemeName } from "./themes";

/** A plain string, or one string per language: { "uz": "...", "ru": "...", "en": "..." }. */
export type Localized = string | Partial<Record<Lang, string>>;

/** One profile, exactly as it is written in profiles/<slug>.json. Every field except `name` is optional. */
export interface ProfileFile {
  /** Defaults to the file name (profiles/aziz-demo.json → "aziz-demo"). */
  slug?: string;
  name: string;
  title?: Localized;
  company?: Localized;
  bio?: Localized;
  /** "/photos/me.jpg" (a file in /public) or an https:// URL. JPEG/PNG is also embedded into the vCard. */
  photo?: string;

  phone?: string;
  phone2?: string;
  email?: string;
  website?: string;
  telegram?: string;
  instagram?: string;
  whatsapp?: string;
  linkedin?: string;
  facebook?: string;
  tiktok?: string;
  youtube?: string;

  address?: Localized;
  /** A Google Maps / Yandex Maps / 2GIS link. If missing, the address is searched on Google Maps. */
  mapUrl?: string;

  theme?: ThemeName;
  /** Button colour, e.g. "#2563eb". Text on it turns black or white automatically. */
  accent?: string;
  /** Language the page opens in at /<slug>. The other languages live at /<slug>/uz, /ru, /en. */
  lang?: Lang;
  /** Show the "Send a message" form. It only works when TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set. */
  contactForm?: boolean;
  /** Keep the profile out of the list on the home page (the page itself still works). */
  hidden?: boolean;
}

export interface Profile extends ProfileFile {
  slug: string;
}
