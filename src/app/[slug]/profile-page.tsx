import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProfile } from "@/lib/profiles";
import { LANG_LOCALE, LANGS, pick, type Lang } from "@/lib/i18n";
import { profileUrl, site } from "@/lib/site";
import { telegramConfigured } from "@/lib/telegram";
import { ProfileView } from "@/components/profile-view";

// Shared by /[slug] (profile's own language) and /[slug]/[lang].

export async function profileMetadata(slug: string, lang?: Lang): Promise<Metadata> {
  const p = await getProfile(slug);
  if (!p) return { title: "404" };
  const l = lang ?? p.lang ?? site.defaultLang;
  const own = p.lang ?? site.defaultLang;
  const description =
    [pick(p.title, l, own), pick(p.company, l, own)].filter(Boolean).join(" · ") || pick(p.bio, l, own) || p.name;
  return {
    title: p.name,
    description,
    alternates: {
      canonical: profileUrl(p.slug, lang),
      languages: Object.fromEntries(LANGS.map((x) => [x, profileUrl(p.slug, x)])),
    },
    openGraph: {
      type: "profile",
      title: p.name,
      description,
      locale: LANG_LOCALE[l],
      url: profileUrl(p.slug, lang),
      images: p.photo ? [{ url: p.photo }] : undefined,
    },
    // Personal cards usually should not show up in search engines. Change to true if you want them indexed.
    robots: { index: false, follow: true },
  };
}

export async function ProfilePage({ slug, lang }: { slug: string; lang?: Lang }) {
  const profile = await getProfile(slug);
  if (!profile) notFound();
  const l = lang ?? profile.lang ?? site.defaultLang;
  return <ProfileView profile={profile} lang={l} showContactForm={!!profile.contactForm && telegramConfigured()} />;
}
