import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { ChevronRight, Download, Globe, Mail, MapPin, Phone, QrCode } from "lucide-react";
import type { Profile } from "@/lib/types";
import { getDictionary, LANG_NAMES, LANG_SHORT, LANGS, pick, type Lang } from "@/lib/i18n";
import { defaultAccent, getTheme, isHexColor, readableTextOn, type ThemeName } from "@/lib/themes";
import { profileUrl, site } from "@/lib/site";
import {
  facebookHref,
  formatPhone,
  handleLabel,
  instagramHref,
  isPhoneLike,
  linkedinHref,
  mailHref,
  mapHref,
  samePhone,
  telegramHref,
  telHref,
  tiktokHref,
  websiteHref,
  whatsappHref,
  youtubeHref,
} from "@/lib/links";
import {
  brandColor,
  brandTile,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  TelegramIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
  type Brand,
} from "./icons";
import { SaveContactButton } from "./save-contact-button";
import { ShareButton } from "./share-button";
import { ContactForm } from "./contact-form";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
type Row = { key: string; label: string; value: string; href: string; icon: Icon; brand?: Brand; external?: boolean };

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function ProfileView({ profile: p, lang, showContactForm }: { profile: Profile; lang: Lang; showContactForm: boolean }) {
  const d = getDictionary(lang);
  const own = p.lang ?? site.defaultLang;
  const tx = (v: Parameters<typeof pick>[0]) => pick(v, lang, own);

  const themeName: ThemeName = p.theme && p.theme in defaultAccent ? p.theme : "light";
  const t = getTheme(themeName);
  const accent = isHexColor(p.accent) ? p.accent : defaultAccent[themeName];
  const accentText = readableTextOn(accent);

  const title = tx(p.title);
  const company = tx(p.company);
  const bio = tx(p.bio);
  const address = tx(p.address);
  const subtitle = [title, company].filter(Boolean).join(" · ");

  /** Messenger row text: do not repeat a phone number already shown above. */
  const messengerLabel = (value: string) => {
    if (!isPhoneLike(value)) return handleLabel(value);
    return [p.phone, p.phone2].some((ph) => ph && samePhone(ph, value)) ? d.writeMessage : formatPhone(value);
  };

  const rows: Row[] = [];
  if (p.phone) rows.push({ key: "phone", label: d.phone, value: formatPhone(p.phone), href: telHref(p.phone), icon: Phone });
  if (p.phone2) rows.push({ key: "phone2", label: d.phone2, value: formatPhone(p.phone2), href: telHref(p.phone2), icon: Phone });
  if (p.telegram)
    rows.push({ key: "telegram", label: "Telegram", value: messengerLabel(p.telegram), href: telegramHref(p.telegram), icon: TelegramIcon, brand: "telegram", external: true });
  if (p.whatsapp)
    rows.push({ key: "whatsapp", label: "WhatsApp", value: messengerLabel(p.whatsapp), href: whatsappHref(p.whatsapp), icon: WhatsAppIcon, brand: "whatsapp", external: true });
  if (p.instagram)
    rows.push({ key: "instagram", label: "Instagram", value: handleLabel(p.instagram), href: instagramHref(p.instagram), icon: InstagramIcon, brand: "instagram", external: true });
  if (p.email) rows.push({ key: "email", label: d.email, value: p.email, href: mailHref(p.email), icon: Mail });
  if (p.website)
    rows.push({ key: "website", label: d.website, value: handleLabel(websiteHref(p.website)), href: websiteHref(p.website), icon: Globe, external: true });
  if (p.linkedin)
    rows.push({ key: "linkedin", label: "LinkedIn", value: handleLabel(p.linkedin), href: linkedinHref(p.linkedin), icon: LinkedInIcon, brand: "linkedin", external: true });
  if (p.facebook)
    rows.push({ key: "facebook", label: "Facebook", value: handleLabel(p.facebook), href: facebookHref(p.facebook), icon: FacebookIcon, brand: "facebook", external: true });
  if (p.tiktok)
    rows.push({ key: "tiktok", label: "TikTok", value: handleLabel(p.tiktok), href: tiktokHref(p.tiktok), icon: TikTokIcon, brand: "tiktok", external: true });
  if (p.youtube)
    rows.push({ key: "youtube", label: "YouTube", value: handleLabel(p.youtube), href: youtubeHref(p.youtube), icon: YouTubeIcon, brand: "youtube", external: true });
  const map = mapHref(p.mapUrl, address);
  if (map) rows.push({ key: "map", label: d.location, value: address || d.openMap, href: map, icon: MapPin, external: true });

  const quick = rows.filter((r) => ["phone", "telegram", "whatsapp", "email"].includes(r.key)).slice(0, 4);

  return (
    <main lang={lang} className={`min-h-dvh ${t.page}`}>
      <div className="mx-auto w-full max-w-md pb-12">
        {/* Header band in the accent colour + language switcher */}
        <div
          className="relative h-32 rounded-b-[2rem]"
          style={{ background: `linear-gradient(135deg, ${accent}33, ${accent}10)` }}
        >
          <nav aria-label={d.language} className="absolute right-4 top-4 flex gap-1 rounded-full bg-black/5 p-1 backdrop-blur-sm">
            {LANGS.map((l) => (
              <Link
                key={l}
                href={`/${p.slug}/${l}`}
                hrefLang={l}
                lang={l}
                title={LANG_NAMES[l]}
                aria-current={l === lang ? "page" : undefined}
                className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${l === lang ? "bg-white text-neutral-900 shadow-sm" : "opacity-70 hover:opacity-100"}`}
              >
                {LANG_SHORT[l]}
              </Link>
            ))}
          </nav>
        </div>

        <div className="px-5">
          {/* Photo */}
          <div className="relative z-10 -mt-16 flex justify-center">
            {p.photo ? (
              // Plain <img>: photos may come from any host, and the page is tiny anyway.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.photo} alt={p.name} width={128} height={128} className={`size-32 rounded-full object-cover ring-[6px] ${t.ring}`} />
            ) : (
              <div
                className={`flex size-32 items-center justify-center rounded-full text-4xl font-bold ring-[6px] ${t.ring}`}
                style={{ background: accent, color: accentText }}
                aria-hidden
              >
                {initials(p.name)}
              </div>
            )}
          </div>

          {/* Name and job title */}
          <div className="mt-4 text-center">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight">{p.name}</h1>
            {subtitle && <p className={`mt-1.5 text-[15px] font-medium ${t.muted}`}>{subtitle}</p>}
            {bio && <p className={`mx-auto mt-3 max-w-sm whitespace-pre-line text-[15px] leading-relaxed ${t.muted}`}>{bio}</p>}
          </div>

          {/* Main button */}
          <SaveContactButton
            href={`/${p.slug}/vcard`}
            label={d.saveContact}
            hint={d.androidHint}
            className="mt-6 flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl text-[16px] font-bold shadow-lg shadow-black/10 transition active:scale-[0.98]"
            style={{ background: accent, color: accentText }}
            hintClassName={`mt-3 flex gap-2 rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${t.hint}`}
          />

          {/* Quick actions */}
          {quick.length > 0 && (
            <div className="mt-4 grid gap-2.5" style={{ gridTemplateColumns: `repeat(${quick.length}, minmax(0, 1fr))` }}>
              {quick.map((r) => (
                <a
                  key={r.key}
                  href={r.href}
                  target={r.external ? "_blank" : undefined}
                  rel={r.external ? "noopener noreferrer" : undefined}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl py-3 text-xs font-semibold transition ${t.secondary}`}
                >
                  <r.icon className="size-6" style={r.brand ? { color: brandColor[r.brand] } : undefined} aria-hidden />
                  {r.key === "phone" ? d.call : r.label}
                </a>
              ))}
            </div>
          )}

          {/* All contacts */}
          {rows.length > 0 && (
            <ul className={`mt-5 divide-y overflow-hidden rounded-2xl ${t.card} ${t.divider}`}>
              {rows.map((r) => (
                <li key={r.key}>
                  <a
                    href={r.href}
                    target={r.external ? "_blank" : undefined}
                    rel={r.external ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-current/[0.03]"
                  >
                    {r.brand ? (
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{ background: brandTile(r.brand) }}
                      >
                        <r.icon className="size-[22px]" aria-hidden />
                      </span>
                    ) : (
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${t.iconTile}`}>
                        <r.icon className="size-5" aria-hidden />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className={`block text-xs font-medium ${t.muted}`}>{r.label}</span>
                      <span className="block truncate text-[15px] font-semibold">{r.value}</span>
                    </span>
                    <ChevronRight className={`size-4 shrink-0 ${t.muted}`} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {showContactForm && (
            <ContactForm
              slug={p.slug}
              labels={d}
              theme={t}
              accent={accent}
              accentText={accentText}
            />
          )}

          {/* Share + QR */}
          <div className="mt-4 grid gap-2.5">
            <ShareButton
              url={profileUrl(p.slug)}
              title={p.name}
              label={d.share}
              copiedLabel={d.linkCopied}
              className={`flex h-12 items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold transition ${t.secondary}`}
            />
            <details className="group">
              <summary
                className={`flex h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold transition [&::-webkit-details-marker]:hidden ${t.secondary}`}
              >
                <QrCode className="size-5" aria-hidden />
                {d.showQr}
              </summary>
              <div className={`mt-2.5 flex flex-col items-center gap-3 rounded-2xl p-5 ${t.card}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/${p.slug}/qr`} alt={`QR: ${profileUrl(p.slug)}`} width={208} height={208} className="size-52 rounded-xl bg-white p-2" loading="lazy" />
                <a href={`/${p.slug}/qr?format=png&download`} className={`inline-flex items-center gap-1.5 text-sm font-semibold ${t.muted}`}>
                  <Download className="size-4" aria-hidden />
                  {d.downloadQr}
                </a>
              </div>
            </details>
          </div>
        </div>
      </div>
    </main>
  );
}
