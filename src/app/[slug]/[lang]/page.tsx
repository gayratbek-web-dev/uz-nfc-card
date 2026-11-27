import { notFound } from "next/navigation";
import { listProfiles } from "@/lib/profiles";
import { isLang, LANGS } from "@/lib/i18n";
import { ProfilePage, profileMetadata } from "../profile-page";

// /<slug>/uz, /<slug>/ru, /<slug>/en — the same card in another language.

export const dynamicParams = false;

export async function generateStaticParams() {
  const profiles = await listProfiles();
  return profiles.flatMap((p) => LANGS.map((lang) => ({ slug: p.slug, lang })));
}

export async function generateMetadata({ params }: PageProps<"/[slug]/[lang]">) {
  const { slug, lang } = await params;
  return profileMetadata(slug, isLang(lang) ? lang : undefined);
}

export default async function Page({ params }: PageProps<"/[slug]/[lang]">) {
  const { slug, lang } = await params;
  if (!isLang(lang)) notFound();
  return <ProfilePage slug={slug} lang={lang} />;
}
