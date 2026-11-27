import { listProfiles } from "@/lib/profiles";
import { ProfilePage, profileMetadata } from "./profile-page";

// /<slug> — the address you write onto the NFC tag. Built as a static page at build time.

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listProfiles()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  return profileMetadata(slug);
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  return <ProfilePage slug={slug} />;
}
