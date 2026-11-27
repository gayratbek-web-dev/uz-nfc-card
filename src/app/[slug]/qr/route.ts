import type { NextRequest } from "next/server";
import QRCode from "qrcode";
import { getProfile } from "@/lib/profiles";
import { profileUrl } from "@/lib/site";

// /<slug>/qr                    → SVG (sharp at any size, good for print)
// /<slug>/qr?format=png         → 1024×1024 PNG
// add &download to get it as a file, e.g. /<slug>/qr?format=png&download

export async function GET(req: NextRequest, ctx: RouteContext<"/[slug]/qr">) {
  const { slug } = await ctx.params;
  const profile = await getProfile(slug);
  if (!profile) return new Response("Not found", { status: 404 });

  const url = profileUrl(profile.slug);
  const png = req.nextUrl.searchParams.get("format") === "png";
  const download = req.nextUrl.searchParams.has("download");
  const options = { errorCorrectionLevel: "M" as const, margin: 2, color: { dark: "#111111", light: "#ffffff" } };

  const body = png
    ? new Uint8Array(await QRCode.toBuffer(url, { ...options, type: "png", width: 1024 }))
    : await QRCode.toString(url, { ...options, type: "svg" });

  return new Response(body, {
    headers: {
      "Content-Type": png ? "image/png" : "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
      ...(download ? { "Content-Disposition": `attachment; filename="${profile.slug}-qr.${png ? "png" : "svg"}"` } : {}),
    },
  });
}
