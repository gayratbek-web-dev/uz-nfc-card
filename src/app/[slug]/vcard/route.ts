import { getProfile, listProfiles } from "@/lib/profiles";
import { buildVCard, loadPhoto, vcardContentDisposition } from "@/lib/vcard";

// /<slug>/vcard — the .vcf file behind the "Save contact" button. Built at build time.

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listProfiles()).map((p) => ({ slug: p.slug }));
}

export async function GET(_req: Request, ctx: RouteContext<"/[slug]/vcard">) {
  const { slug } = await ctx.params;
  const profile = await getProfile(slug);
  if (!profile) return new Response("Not found", { status: 404 });

  const body = buildVCard(profile, await loadPhoto(profile.photo));
  return new Response(body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": vcardContentDisposition(profile),
    },
  });
}
