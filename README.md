# uz-nfc-card

**Free, open-source NFC / QR digital business cards for Next.js.**
Uzbek (Latin), Russian and English built in. No database needed.

[O‘zbekcha README →](README.uz.md)

Each person gets a small, fast mini-site at `your-site.com/<name>`. Write that link onto an NFC tag (a card, a sticker, a table stand) or print it as a QR code. When someone taps the tag with their phone, the page opens and they can save the contact with one button.

<!-- TODO: add a 390×844 phone screenshot of a demo profile as docs/screenshot.png, then uncomment the next line. -->
<!-- ![A demo profile on a phone](docs/screenshot.png) -->
> 📷 *Screenshot coming soon. Run `npm run dev` and open `/demo-photographer` to see it live.*

## Features

- **Profile mini-site**: photo, name, job title, company, short bio, phone, Telegram, WhatsApp, Instagram, email, website, LinkedIn, Facebook, TikTok, YouTube, address with a map link.
- **"Save contact" button**: downloads a vCard (`.vcf`) with photo. iPhone opens it straight in Contacts; on Android a short hint explains how to open the file.
- **QR code for every profile**: `/<slug>/qr` (SVG for print) and `/<slug>/qr?format=png` (1024 px PNG).
- **3 languages, switchable**: `/<slug>` opens in the profile's own language; `/<slug>/uz`, `/<slug>/ru`, `/<slug>/en` are the other versions.
- **3 neutral themes**: `light`, `dark`, `sand`, plus your own button colour (`accent`).
- **Optional contact form → Telegram group.** The bot token lives only in environment variables.
- **Profiles are JSON files.** No database, no admin panel. Every page is static, so it opens fast on a slow mobile connection.
- Uzbek phone formatting (`+998 XX XXX XX XX`), `@username` → link conversion, mobile-first Tailwind CSS.

## Quick start

You need [Node.js](https://nodejs.org/) 20.9 or newer.

```bash
git clone https://github.com/<you>/uz-nfc-card.git
cd uz-nfc-card
npm install
npm run dev
```

Open <http://localhost:3000>. You will see three demo profiles (all names and numbers are made up).

## Add a profile

1. Copy `profiles/_template.json` to `profiles/<slug>.json`, for example `profiles/aziz.json`.
   The file name becomes the address: `your-site.com/aziz`. Use lowercase Latin letters, digits and `-`.
2. Fill in the fields you need and delete the rest. Only `name` is required.
3. Put the photo in `public/photos/` and write `"photo": "/photos/aziz.jpg"`. A square JPEG or PNG under 400 KB is also embedded into the vCard.
4. Run `npm run check:profiles` to catch typos, then `npm run dev` to see it.

```json
{
  "name": "Aziz Karimov",
  "title": { "uz": "Fotograf", "ru": "Фотограф", "en": "Photographer" },
  "phone": "+998 00 123 45 67",
  "telegram": "@aziz",
  "instagram": "aziz.photo",
  "theme": "light",
  "accent": "#2563eb",
  "lang": "uz"
}
```

| Field | What it is |
|---|---|
| `name` | Full name (required) |
| `title`, `company`, `bio`, `address` | Text, or one text per language: `{ "uz": "…", "ru": "…", "en": "…" }` |
| `photo` | `/photos/x.jpg` (file in `public/`) or an `https://` URL |
| `phone`, `phone2`, `whatsapp` | Any format; Uzbek numbers are shown as `+998 00 123 45 67` |
| `telegram`, `instagram`, `linkedin`, `facebook`, `tiktok`, `youtube` | `@username`, `username` or a full link. `telegram` can also be a phone number |
| `email`, `website`, `mapUrl` | As usual. Without `mapUrl` the address opens in Google Maps |
| `theme` | `light` (default), `dark` or `sand` |
| `accent` | Button colour, e.g. `#2563eb`. Text colour on it is picked automatically |
| `lang` | Language at `/<slug>`: `uz`, `ru` or `en` |
| `contactForm` | `true` shows the "Leave a message" form (needs Telegram env vars) |
| `hidden` | `true` hides it from the home-page list (the page still works) |

Site-wide settings (site name, default language, home-page list) are in `src/lib/site.ts`.

## Contact form → Telegram (optional)

1. Create a bot with [@BotFather](https://t.me/BotFather) and copy the token.
2. Add the bot to your Telegram group and send any message there.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `"chat":{"id": …}` (group ids start with `-100`).
4. Copy `.env.example` to `.env.local` and fill in `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. In production set them in your hosting dashboard.
5. Set `"contactForm": true` in the profile. Rebuild.

`.env.local` is in `.gitignore`. **Never commit the token**: anyone who has it can control your bot.

## Deploy

Set `NEXT_PUBLIC_SITE_URL` (for example `https://cards.example.com`) so QR codes and vCards point to your real address. Set it **before** the build: pages are generated at build time.

**Vercel:** import the repository at [vercel.com/new](https://vercel.com/new), add the environment variables, deploy. Every push redeploys.

**Netlify:** "Add new site → Import an existing project", pick the repository. Build command `npm run build`; Netlify detects Next.js automatically. Add the environment variables under *Site configuration → Environment variables*.

After you add or change a profile, push the change (or press "Redeploy") so the static pages are rebuilt.

## Write the link onto an NFC tag

Any NTAG213/215/216 tag works (stickers, PVC cards, key fobs). You need a phone with NFC and the free **NFC Tools** app (by wakdev, [Android](https://play.google.com/store/apps/details?id=com.wakdev.wdnfc) / [iPhone](https://apps.apple.com/app/nfc-tools/id1252962749)).

1. Open NFC Tools → **Write** → **Add a record** → **URL / URI**.
2. Type the full address, e.g. `https://cards.example.com/aziz`, and tap **OK**.
3. Tap **Write** and hold the tag against the phone (on iPhone: near the top edge; on Android: the middle of the back).
4. Test it: lock and unlock the phone, then touch the tag. The page should open.
5. Optional: **Other → Lock tag** makes it read-only. This cannot be undone, so lock only after testing.

Tips: metal surfaces block NFC (use an "anti-metal" tag); keep the link short; iPhone XS and newer read tags in the background without any app.

## Optional: Supabase instead of JSON files

Profiles are loaded through a tiny interface (`ProfileSource` in `src/lib/profiles.ts`). To keep profiles in a database, see [docs/supabase-adapter.md](docs/supabase-adapter.md).

## Contributing

Contributions are welcome, including small ones. Read [CONTRIBUTING.md](CONTRIBUTING.md). Good first issues:

- **A new theme**: add a block in `src/lib/themes.ts` (for example a high-contrast or a pastel theme).
- **Karakalpak language** (`kaa`): add a dictionary in `src/lib/i18n.ts`.
- **Click / Payme tip button**: an optional "Send a tip" button that opens a Click or Payme payment link from the profile.
- An Uzbek Cyrillic (`uz-Cyrl`) dictionary.
- A "Copy" button next to the phone number and email.

## Licence

[MIT](LICENSE). Use it for yourself, your clients or your business.
