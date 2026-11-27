import { promises as fs } from "node:fs";
import path from "node:path";
import type { Profile } from "./types";
import { pick, type Lang } from "./i18n";
import {
  facebookHref,
  instagramHref,
  linkedinHref,
  telegramHref,
  tiktokHref,
  vcardPhone,
  websiteHref,
  whatsappHref,
  youtubeHref,
} from "./links";
import { profileUrl, site } from "./site";

// vCard 3.0: the format both iPhone and Android understand for "Save contact".

const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");

/** RFC 6350: lines longer than 75 bytes are folded. */
function fold(line: string) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const ch of line) {
    const size = enc.encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export type VCardPhoto = { base64: string; type: "JPEG" | "PNG" } | null;

const MAX_PHOTO_BYTES = 400_000;

function photoType(name: string): "JPEG" | "PNG" | null {
  if (/png/i.test(name)) return "PNG";
  if (/jpe?g/i.test(name)) return "JPEG";
  return null;
}

/** Loads the profile photo (a file in /public or an https URL) so it can be embedded. SVG/WebP are skipped. */
export async function loadPhoto(photo: string | undefined): Promise<VCardPhoto> {
  if (!photo) return null;
  try {
    if (photo.startsWith("/")) {
      const type = photoType(path.extname(photo));
      if (!type) return null;
      const publicDir = path.join(process.cwd(), "public");
      const file = path.resolve(publicDir, "." + photo);
      if (!file.startsWith(publicDir + path.sep)) return null; // stay inside /public
      const buf = await fs.readFile(file);
      return buf.byteLength > MAX_PHOTO_BYTES ? null : { base64: buf.toString("base64"), type };
    }
    if (!/^https:\/\//i.test(photo)) return null;
    const res = await fetch(photo, { signal: AbortSignal.timeout(4000) });
    const type = res.ok ? photoType(res.headers.get("content-type") ?? "") : null;
    if (!type) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.byteLength > MAX_PHOTO_BYTES ? null : { base64: buf.toString("base64"), type };
  } catch {
    return null;
  }
}

/** Download file name is the person's name, e.g. "Aziz Karimov.vcf" (with an ASCII fallback). */
export function vcardContentDisposition(p: Profile) {
  const name = p.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim() || p.slug;
  const encoded = encodeURIComponent(`${name}.vcf`).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename="${p.slug}.vcf"; filename*=UTF-8''${encoded}`;
}

export function buildVCard(p: Profile, photo: VCardPhoto = null, lang: Lang = p.lang ?? site.defaultLang) {
  const t = (v: Parameters<typeof pick>[0]) => pick(v, lang, p.lang ?? site.defaultLang);
  const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0"];

  // N: family;given — we cannot know which part is which, so the full name goes into "given".
  lines.push(`N:;${esc(p.name)};;;`);
  lines.push(`FN:${esc(p.name)}`);

  const company = t(p.company);
  const title = t(p.title);
  if (company) lines.push(`ORG:${esc(company)}`);
  if (title) lines.push(`TITLE:${esc(title)}`);
  if (p.phone) lines.push(`TEL;TYPE=CELL:${vcardPhone(p.phone)}`);
  if (p.phone2) lines.push(`TEL;TYPE=WORK:${vcardPhone(p.phone2)}`);
  if (p.whatsapp && p.whatsapp.replace(/\D/g, "") !== (p.phone ?? "").replace(/\D/g, "")) {
    lines.push(`TEL;TYPE=CELL:${vcardPhone(p.whatsapp)}`);
  }
  if (p.email) lines.push(`EMAIL;TYPE=INTERNET:${p.email.trim()}`);
  if (p.website) lines.push(`URL:${websiteHref(p.website)}`);
  lines.push(`URL:${profileUrl(p.slug)}`);

  const address = t(p.address);
  if (address) lines.push(`ADR;TYPE=WORK:;;${esc(address)};;;;`);

  const socials: [string, string | undefined, (v: string) => string][] = [
    ["telegram", p.telegram, telegramHref],
    ["instagram", p.instagram, instagramHref],
    ["whatsapp", p.whatsapp, whatsappHref],
    ["facebook", p.facebook, facebookHref],
    ["linkedin", p.linkedin, linkedinHref],
    ["tiktok", p.tiktok, tiktokHref],
    ["youtube", p.youtube, youtubeHref],
  ];
  for (const [type, value, href] of socials) {
    if (value) lines.push(`X-SOCIALPROFILE;TYPE=${type}:${href(value)}`);
  }

  const bio = t(p.bio);
  if (bio) lines.push(`NOTE:${esc(bio)}`);
  if (photo) lines.push(`PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`);

  lines.push("END:VCARD");
  return lines.map(fold).join("\r\n") + "\r\n";
}
