# uz-nfc-card

**NFC va QR raqamli vizitkalar uchun bepul, ochiq kodli Next.js shablon.**
O‘zbek (lotin), rus va ingliz tillari tayyor. Ma’lumotlar bazasi kerak emas.

[English README →](README.md)

Har bir odam `sizning-saytingiz.uz/<ism>` manzilida kichik, tez mini-saytga ega bo‘ladi. Shu linkni NFC chipga (karta, stiker, stol stendi) yozasiz yoki QR-kod qilib bosib chiqarasiz. Kimdir telefonini chipga tekkizsa, sahifa ochiladi va bitta tugma bilan kontaktni saqlab oladi.

<!-- TODO: demo profilning telefon ko‘rinishidagi (390×844) skrinshotini docs/screenshot.png qilib qo‘shing va keyingi qatorni oching. -->
<!-- ![Telefondagi demo profil](docs/screenshot.png) -->
> 📷 *Skrinshot tez orada. Hozircha `npm run dev` qilib, `/demo-photographer` sahifasini oching.*

## Imkoniyatlar

- **Profil mini-sayti**: rasm, ism, lavozim, kompaniya, qisqa bio, telefon, Telegram, WhatsApp, Instagram, email, veb-sayt, LinkedIn, Facebook, TikTok, YouTube, xaritali manzil.
- **«Kontaktni saqlash» tugmasi**: rasm bilan vCard (`.vcf`) faylni yuklaydi. iPhone uni to‘g‘ridan-to‘g‘ri Kontaktlarda ochadi; Android’da faylni qanday ochish haqida qisqa ko‘rsatma chiqadi.
- **Har bir profil uchun QR-kod**: `/<slug>/qr` (bosma uchun SVG) va `/<slug>/qr?format=png` (1024 px PNG).
- **3 til, almashtirsa bo‘ladi**: `/<slug>` profilning o‘z tilida ochiladi; `/<slug>/uz`, `/<slug>/ru`, `/<slug>/en` boshqa tillardagi nusxalari.
- **3 ta neytral mavzu**: `light`, `dark`, `sand`, ustiga tugmaning o‘z rangi (`accent`).
- **Ixtiyoriy aloqa formasi → Telegram guruh.** Bot tokeni faqat muhit o‘zgaruvchilarida (env) turadi.
- **Profillar oddiy JSON fayllar.** Baza ham, admin panel ham yo‘q. Hamma sahifa oldindan tayyorlanadi, shuning uchun sekin mobil internetda ham tez ochiladi.
- O‘zbek raqamlarini chiroyli ko‘rsatish (`+998 XX XXX XX XX`), `@username` → link, mobil uchun Tailwind CSS.

## Tez boshlash

[Node.js](https://nodejs.org/) 20.9 yoki undan yangi versiyasi kerak.

```bash
git clone https://github.com/<siz>/uz-nfc-card.git
cd uz-nfc-card
npm install
npm run dev
```

<http://localhost:3000> ni oching. Uchta demo profil ko‘rinadi (ism va raqamlar o‘ylab topilgan).

## Profil qo‘shish

1. `profiles/_template.json` faylini `profiles/<slug>.json` nomi bilan nusxalang, masalan `profiles/aziz.json`.
   Fayl nomi manzilga aylanadi: `sizning-saytingiz.uz/aziz`. Faqat kichik lotin harflari, raqamlar va `-` ishlating.
2. Kerakli maydonlarni to‘ldiring, keraksizini o‘chiring. Faqat `name` majburiy.
3. Rasmni `public/photos/` papkasiga qo‘ying va `"photo": "/photos/aziz.jpg"` deb yozing. 400 KB dan kichik kvadrat JPEG yoki PNG vCard ichiga ham qo‘shiladi.
4. Xatolarni tekshirish uchun `npm run check:profiles`, keyin ko‘rish uchun `npm run dev`.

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

| Maydon | Nima u |
|---|---|
| `name` | To‘liq ism (majburiy) |
| `title`, `company`, `bio`, `address` | Matn yoki har til uchun alohida: `{ "uz": "…", "ru": "…", "en": "…" }` |
| `photo` | `/photos/x.jpg` (`public/` ichidagi fayl) yoki `https://` link |
| `phone`, `phone2`, `whatsapp` | Istalgan ko‘rinishda; o‘zbek raqamlari `+998 00 123 45 67` bo‘lib chiqadi |
| `telegram`, `instagram`, `linkedin`, `facebook`, `tiktok`, `youtube` | `@username`, `username` yoki to‘liq link. `telegram` telefon raqam ham bo‘lishi mumkin |
| `email`, `website`, `mapUrl` | Odatdagidek. `mapUrl` bo‘lmasa, manzil Google Maps’da ochiladi |
| `theme` | `light` (standart), `dark` yoki `sand` |
| `accent` | Tugma rangi, masalan `#2563eb`. Undagi yozuv rangi o‘zi tanlanadi |
| `lang` | `/<slug>` ochiladigan til: `uz`, `ru` yoki `en` |
| `contactForm` | `true` bo‘lsa, «Xabar qoldiring» formasi chiqadi (Telegram env kerak) |
| `hidden` | `true` bo‘lsa, bosh sahifadagi ro‘yxatda ko‘rinmaydi (sahifaning o‘zi ishlayveradi) |

Butun sayt sozlamalari (sayt nomi, standart til, bosh sahifadagi ro‘yxat) `src/lib/site.ts` faylida.

## Aloqa formasi → Telegram (ixtiyoriy)

1. [@BotFather](https://t.me/BotFather) orqali bot yarating va tokenni nusxalang.
2. Botni Telegram guruhingizga qo‘shing va guruhga istalgan xabar yozing.
3. `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching va `"chat":{"id": …}` raqamini oling (guruh raqami `-100` bilan boshlanadi).
4. `.env.example` ni `.env.local` nomi bilan nusxalang va `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` ni yozing. Saytda esa ularni hosting sozlamalariga kiriting.
5. Profilda `"contactForm": true` qiling. Qaytadan build qiling.

`.env.local` fayli `.gitignore` ichida. **Tokenni hech qachon GitHub’ga yuklamang**: kimda token bo‘lsa, botingizni boshqara oladi.

## Saytga chiqarish (deploy)

`NEXT_PUBLIC_SITE_URL` ni yozing (masalan `https://cards.example.com`), shunda QR-kod va vCard haqiqiy manzilingizga olib boradi. Uni build’dan **oldin** kiriting: sahifalar build paytida yasaladi.

**Vercel:** [vercel.com/new](https://vercel.com/new) da repozitoriyni import qiling, env o‘zgaruvchilarni qo‘shing, Deploy bosing. Har bir push’dan keyin sayt o‘zi yangilanadi.

**Netlify:** «Add new site → Import an existing project», repozitoriyni tanlang. Build buyrug‘i `npm run build`; Netlify Next.js’ni o‘zi taniydi. Env o‘zgaruvchilarni *Site configuration → Environment variables* bo‘limiga qo‘shing.

Profil qo‘shsangiz yoki o‘zgartirsangiz, o‘zgarishni push qiling (yoki «Redeploy» bosing), shunda sahifalar qayta yasaladi.

## Linkni NFC chipga yozish

Istalgan NTAG213/215/216 chip ishlaydi (stiker, PVC karta, brelok). NFC’li telefon va bepul **NFC Tools** ilovasi (wakdev, [Android](https://play.google.com/store/apps/details?id=com.wakdev.wdnfc) / [iPhone](https://apps.apple.com/app/nfc-tools/id1252962749)) kerak.

1. NFC Tools → **Write** (Yozish) → **Add a record** → **URL / URI**.
2. To‘liq manzilni yozing, masalan `https://cards.example.com/aziz`, va **OK** bosing.
3. **Write** bosing va chipni telefonga yaqinlashtiring (iPhone’da tepa qismiga, Android’da orqa tomonining o‘rtasiga).
4. Tekshiring: telefonni qulflab-oching va chipga tekkizing. Sahifa ochilishi kerak.
5. Ixtiyoriy: **Other → Lock tag** chipni faqat o‘qiladigan qiladi. Buni qaytarib bo‘lmaydi, shuning uchun faqat tekshirgandan keyin qulflang.

Maslahatlar: metall NFC’ni to‘sadi («anti-metal» chip oling); linkni qisqa qiling; iPhone XS va yangilari chipni hech qanday ilovasiz o‘qiydi.

## Ixtiyoriy: JSON o‘rniga Supabase

Profillar kichik interfeys orqali yuklanadi (`src/lib/profiles.ts` ichidagi `ProfileSource`). Profillarni bazada saqlash uchun [docs/supabase-adapter.md](docs/supabase-adapter.md) ga qarang.

## Hissa qo‘shish

Har qanday yordam, hatto kichigi ham, xush kelibsiz. [CONTRIBUTING.md](CONTRIBUTING.md) ni o‘qing. Boshlash uchun yaxshi vazifalar:

- **Yangi mavzu (theme)**: `src/lib/themes.ts` ga yangi blok qo‘shing (masalan, yuqori kontrastli yoki pastel).
- **Qoraqalpoq tili** (`kaa`): `src/lib/i18n.ts` ga lug‘at qo‘shing.
- **Click / Payme «choy puli» tugmasi**: profildagi Click yoki Payme to‘lov linkini ochadigan ixtiyoriy tugma.
- O‘zbek kirill (`uz-Cyrl`) lug‘ati.
- Telefon raqami va email yonida «Nusxalash» tugmasi.

## Litsenziya

[MIT](LICENSE). O‘zingiz, mijozlaringiz yoki biznesingiz uchun bemalol ishlating.
