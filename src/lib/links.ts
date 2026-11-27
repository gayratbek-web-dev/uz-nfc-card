// Turns whatever the profile author typed (@username, a full link or a phone number) into a working link.
// Phone helpers know the Uzbek format (+998 XX XXX XX XX) and leave other countries untouched.

const isUrl = (v: string) => /^https?:\/\//i.test(v);
const stripAt = (v: string) => v.trim().replace(/^@/, "");
const telDigits = (v: string) => v.replace(/[^\d+]/g, "");

/** International digits only. A 9-digit local Uzbek number gets the 998 country code. */
const intlDigits = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d.length === 9 ? `998${d}` : d;
};

export function telHref(phone: string) {
  const d = telDigits(phone);
  return `tel:${d.replace(/\D/g, "").length === 9 && !d.startsWith("+") ? `+998${d}` : d}`;
}

/** True when the value is a phone number rather than a username (e.g. typed into the Telegram field). */
export function isPhoneLike(value: string) {
  return /^\+?\d{7,15}$/.test(value.trim().replace(/[\s()-]/g, ""));
}

/** "+998 00 123 45 67" and "998001234567" are the same number. */
export function samePhone(a: string, b: string) {
  const tail = (v: string) => v.replace(/\D/g, "").slice(-9);
  return tail(a).length === 9 && tail(a) === tail(b);
}

/** For display: "+998001234567" → "+998 00 123 45 67". Non-Uzbek numbers are returned as typed. */
export function formatPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  const local = d.length === 12 && d.startsWith("998") ? d.slice(3) : d.length === 9 ? d : null;
  if (!local) return phone.trim();
  return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7)}`;
}

/** For vCard TEL lines: digits with a leading "+" when we know the country code. */
export function vcardPhone(phone: string) {
  const d = intlDigits(phone);
  return phone.trim().startsWith("+") || d.startsWith("998") ? `+${d}` : d;
}

export function mailHref(email: string) {
  return `mailto:${email.trim()}`;
}

export function websiteHref(value: string) {
  const v = value.trim();
  return isUrl(v) ? v : `https://${v}`;
}

export function telegramHref(value: string) {
  const v = value.trim();
  if (isUrl(v)) return v;
  if (isPhoneLike(v)) return `https://t.me/+${intlDigits(v)}`;
  return `https://t.me/${stripAt(v)}`;
}

// With "www": iPhone opens this address straight in the Instagram app.
export function instagramHref(value: string) {
  const v = value.trim();
  return isUrl(v)
    ? v.replace(/^https?:\/\/instagram\.com\b/i, "https://www.instagram.com")
    : `https://www.instagram.com/${stripAt(v)}/`;
}

export function whatsappHref(value: string) {
  const v = value.trim();
  return isUrl(v) ? v : `https://wa.me/${intlDigits(v)}`;
}

export function facebookHref(value: string) {
  const v = value.trim();
  return isUrl(v) ? v : `https://facebook.com/${stripAt(v)}`;
}

export function linkedinHref(value: string) {
  const v = value.trim();
  return isUrl(v) ? v : `https://www.linkedin.com/in/${stripAt(v)}`;
}

export function tiktokHref(value: string) {
  const v = value.trim();
  return isUrl(v) ? v : `https://www.tiktok.com/@${stripAt(v)}`;
}

export function youtubeHref(value: string) {
  const v = value.trim();
  return isUrl(v) ? v : `https://youtube.com/@${stripAt(v)}`;
}

export function mapHref(mapUrl: string | undefined, address: string | undefined) {
  if (mapUrl && isSafeHttpUrl(mapUrl)) return mapUrl.trim();
  if (address) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return null;
}

/** Short form for display: "@username" or "site.uz/path". */
export function handleLabel(value: string) {
  const v = value.trim();
  if (!isUrl(v)) return v.startsWith("@") || /^\+?\d/.test(v) ? v : `@${v}`;
  try {
    const u = new URL(v);
    const host = u.hostname.replace(/^www\./, "");
    const path = u.pathname.replace(/\/$/, "");
    return path && path !== "/" ? `${host}${path}` : host;
  } catch {
    return v;
  }
}

export function isSafeHttpUrl(value: string) {
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}
