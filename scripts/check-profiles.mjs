// npm run check:profiles — finds typos in profiles/*.json before you deploy.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const DIR = path.join(process.cwd(), "profiles");
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
const KNOWN = new Set([
  "slug", "name", "title", "company", "bio", "photo", "phone", "phone2", "email", "website", "telegram",
  "instagram", "whatsapp", "linkedin", "facebook", "tiktok", "youtube", "address", "mapUrl", "theme",
  "accent", "lang", "contactForm", "hidden",
]);
const THEMES = new Set(["light", "dark", "sand"]);
const LANGS = new Set(["uz", "ru", "en"]);

let problems = 0;
const seen = new Map();
const warn = (file, msg) => {
  problems++;
  console.log(`✗ ${file}: ${msg}`);
};

for (const file of (await readdir(DIR)).filter((f) => f.endsWith(".json") && !f.startsWith("_"))) {
  let p;
  try {
    p = JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  } catch (e) {
    warn(file, `not valid JSON (${e.message})`);
    continue;
  }
  const slug = (p.slug ?? file.replace(/\.json$/, "")).toLowerCase();
  if (!SLUG_RE.test(slug)) warn(file, `slug "${slug}" must be 2–40 chars: a-z, 0-9 and "-"`);
  if (seen.has(slug)) warn(file, `slug "${slug}" is already used by ${seen.get(slug)}`);
  seen.set(slug, file);
  if (typeof p.name !== "string" || !p.name.trim()) warn(file, `"name" is required`);
  for (const key of Object.keys(p)) if (!KNOWN.has(key)) warn(file, `unknown field "${key}"`);
  if (p.theme && !THEMES.has(p.theme)) warn(file, `theme must be one of: ${[...THEMES].join(", ")}`);
  if (p.lang && !LANGS.has(p.lang)) warn(file, `lang must be one of: ${[...LANGS].join(", ")}`);
  if (p.accent && !/^#[0-9a-f]{6}$/i.test(p.accent)) warn(file, `accent must look like "#2563eb"`);
  if (p.photo && !/^(\/|https:\/\/)/.test(p.photo)) warn(file, `photo must start with "/" or "https://"`);
}

console.log(problems ? `\n${problems} problem(s) found.` : `✓ ${seen.size} profile(s) look good.`);
process.exit(problems ? 1 : 0);
