import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Profile, ProfileFile } from "./types";
import { isLang } from "./i18n";

// Where profiles come from. By default: one JSON file per person in ./profiles.
// Want a database instead? Write another ProfileSource (see docs/supabase-adapter.md) and change `source` below.

export interface ProfileSource {
  list(): Promise<Profile[]>;
  get(slug: string): Promise<Profile | null>;
}

/** Lowercase Latin letters, digits and "-", 2–40 characters. Also used as the URL: /<slug>. */
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

/** Words that cannot be a slug, because the site uses them itself. */
const RESERVED = new Set(["api", "_next", "favicon.ico", "icon.svg", "robots.txt", "sitemap.xml", "demo"]);

export function isValidSlug(slug: string) {
  return SLUG_RE.test(slug) && !RESERVED.has(slug);
}

function normalize(raw: ProfileFile, fileSlug: string): Profile | null {
  const slug = (raw.slug ?? fileSlug).trim().toLowerCase();
  if (!isValidSlug(slug) || typeof raw.name !== "string" || !raw.name.trim()) {
    console.warn(`profiles: skipped "${fileSlug}.json" (bad slug or missing "name")`);
    return null;
  }
  return { ...raw, slug, name: raw.name.trim(), lang: isLang(raw.lang) ? raw.lang : undefined };
}

const PROFILES_DIR = path.join(process.cwd(), "profiles");

export const jsonFileSource: ProfileSource = {
  async list() {
    let files: string[] = [];
    try {
      files = (await fs.readdir(PROFILES_DIR)).filter((f) => f.endsWith(".json") && !f.startsWith("_"));
    } catch {
      return [];
    }
    const all = await Promise.all(
      files.map(async (f) => {
        try {
          const raw = JSON.parse(await fs.readFile(path.join(PROFILES_DIR, f), "utf8")) as ProfileFile;
          return normalize(raw, f.replace(/\.json$/, ""));
        } catch (e) {
          console.warn(`profiles: could not read ${f}:`, e instanceof Error ? e.message : e);
          return null;
        }
      }),
    );
    return all.filter((p): p is Profile => p !== null).sort((a, b) => a.name.localeCompare(b.name));
  },
  async get(slug) {
    if (!isValidSlug(slug)) return null;
    // A profile may set "slug" different from its file name, so look through the list.
    return (await this.list()).find((p) => p.slug === slug) ?? null;
  },
};

const source: ProfileSource = jsonFileSource;

export const listProfiles = () => source.list();
export const getProfile = (slug: string) => source.get(slug.toLowerCase());
