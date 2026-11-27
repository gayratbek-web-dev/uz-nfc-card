import type { Metadata, Viewport } from "next";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: "NFC / QR digital business cards.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Each page sets its own `lang` on <main>; this is the site default.
  return (
    <html lang={site.defaultLang} className="h-full antialiased">
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
