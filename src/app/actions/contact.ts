"use server";

import { headers } from "next/headers";
import { getProfile } from "@/lib/profiles";
import { escapeHtml, sendTelegramMessage } from "@/lib/telegram";
import { profileUrl } from "@/lib/site";

export type ContactState = {
  status: "idle" | "sent" | "invalid" | "error";
  /** What the visitor typed, so the form can keep it after an error. */
  values?: { name: string; contact: string; message: string };
};

const LIMITS = { name: 80, contact: 80, message: 1000 };

// Very small spam guard: at most 5 messages per IP per 10 minutes (per server instance).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const field = (form: FormData, key: string, max: number) =>
  String(form.get(key) ?? "")
    .trim()
    .slice(0, max);

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real people never see or fill this field.
  if (field(form, "company_site", 200)) return { status: "sent" };

  const slug = field(form, "slug", 40);
  const name = field(form, "name", LIMITS.name);
  const contact = field(form, "contact", LIMITS.contact);
  const message = field(form, "message", LIMITS.message);
  const values = { name, contact, message };
  if (!name || !contact) return { status: "invalid", values };

  const profile = await getProfile(slug);
  if (!profile || !profile.contactForm) return { status: "error", values };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return { status: "error", values };

  const text = [
    `📩 <b>${escapeHtml(profile.name)}</b> — ${escapeHtml(profileUrl(profile.slug))}`,
    "",
    `👤 ${escapeHtml(name)}`,
    `📞 ${escapeHtml(contact)}`,
    message ? `\n💬 ${escapeHtml(message)}` : "",
  ]
    .filter((l) => l !== "")
    .join("\n");

  const ok = await sendTelegramMessage(text);
  return ok ? { status: "sent" } : { status: "error", values };
}
