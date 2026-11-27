// Three neutral themes. Add your own here: copy one block, give it a name, change the classes.
// Then use it in a profile with "theme": "<name>".

export interface Theme {
  page: string;
  card: string;
  muted: string;
  ring: string;
  iconTile: string;
  secondary: string;
  divider: string;
  input: string;
  hint: string;
}

export const themes = {
  light: {
    page: "bg-neutral-100 text-neutral-900",
    card: "bg-white ring-1 ring-black/5 shadow-sm",
    muted: "text-neutral-500",
    ring: "ring-neutral-100",
    iconTile: "bg-neutral-100 text-neutral-700",
    secondary: "bg-white ring-1 ring-black/10 text-neutral-900 hover:bg-neutral-50",
    divider: "divide-black/5",
    input: "bg-neutral-50 ring-1 ring-black/10 placeholder:text-neutral-400",
    hint: "bg-neutral-200/70 text-neutral-700",
  },
  dark: {
    page: "bg-neutral-950 text-neutral-50",
    card: "bg-neutral-900 ring-1 ring-white/10",
    muted: "text-neutral-400",
    ring: "ring-neutral-950",
    iconTile: "bg-white/10 text-neutral-200",
    secondary: "bg-neutral-900 ring-1 ring-white/15 text-neutral-50 hover:bg-neutral-800",
    divider: "divide-white/10",
    input: "bg-neutral-950 ring-1 ring-white/15 placeholder:text-neutral-500",
    hint: "bg-white/10 text-neutral-200",
  },
  sand: {
    page: "bg-stone-200/60 text-stone-900",
    card: "bg-stone-50 ring-1 ring-stone-900/10",
    muted: "text-stone-500",
    ring: "ring-stone-100",
    iconTile: "bg-stone-200 text-stone-700",
    secondary: "bg-stone-50 ring-1 ring-stone-900/15 text-stone-900 hover:bg-stone-100",
    divider: "divide-stone-900/10",
    input: "bg-white ring-1 ring-stone-900/15 placeholder:text-stone-400",
    hint: "bg-stone-300/60 text-stone-800",
  },
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;

export function getTheme(name: string | undefined): Theme {
  return themes[(name as ThemeName) in themes ? (name as ThemeName) : "light"];
}

/** Default button colours per theme, used when a profile sets no "accent". */
export const defaultAccent: Record<ThemeName, string> = {
  light: "#171717",
  dark: "#fafafa",
  sand: "#44403c",
};

/** Black or white text, whichever reads better on the given background colour. */
export function readableTextOn(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#ffffff";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.179 ? "#111111" : "#ffffff";
}

export function isHexColor(value: string | undefined): value is string {
  return !!value && /^#[0-9a-f]{6}$/i.test(value.trim());
}
