import type { Localized } from "./types";

// All interface text in one place. To add a language (for example Karakalpak, "kaa"):
// 1) add it to LANGS, 2) add a dictionary below with the same keys, 3) done: /<slug>/kaa works.

export const LANGS = ["uz", "ru", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_NAMES: Record<Lang, string> = {
  uz: "O‘zbekcha",
  ru: "Русский",
  en: "English",
};

export const LANG_SHORT: Record<Lang, string> = { uz: "UZ", ru: "RU", en: "EN" };

/** For <html lang> / Open Graph locale. */
export const LANG_LOCALE: Record<Lang, string> = { uz: "uz_UZ", ru: "ru_RU", en: "en_US" };

const uz = {
  saveContact: "Kontaktni saqlash",
  androidHint: "Kontakt fayli yuklandi. Pastda chiqqan «Ochish» tugmasini bosing, keyin «Saqlash».",
  call: "Qo‘ng‘iroq",
  share: "Ulashish",
  linkCopied: "Link nusxalandi",
  showQr: "QR-kod",
  downloadQr: "QR-kodni yuklab olish",
  phone: "Telefon",
  phone2: "Qo‘shimcha telefon",
  email: "Email",
  website: "Veb-sayt",
  location: "Manzil",
  openMap: "Xaritada ochish",
  writeMessage: "Xabar yozish",
  contactTitle: "Xabar qoldiring",
  contactSubtitle: "Ismingiz va raqamingizni yozing — tez orada javob beramiz.",
  formName: "Ismingiz",
  formContact: "Telefon yoki Telegram",
  formMessage: "Xabar",
  formSend: "Yuborish",
  formSending: "Yuborilmoqda…",
  formSent: "Rahmat! Xabaringiz yuborildi.",
  formError: "Xabar yuborilmadi. Iltimos, keyinroq urinib ko‘ring yoki qo‘ng‘iroq qiling.",
  formInvalid: "Ism va telefon/Telegram maydonlarini to‘ldiring.",
  notFoundTitle: "Sahifa topilmadi",
  notFoundText: "Bu manzilda vizitka yo‘q. Linkni tekshirib ko‘ring.",
  homeTitle: "Raqamli vizitkalar",
  homeText: "NFC yoki QR orqali ochiladigan mini-sayt vizitkalar. Namuna profilni oching:",
  homeEmpty: "Hozircha ochiq profil yo‘q.",
  language: "Til",
};

export type Dictionary = typeof uz;

const ru: Dictionary = {
  saveContact: "Сохранить контакт",
  androidHint: "Файл контакта скачан. Нажмите «Открыть» внизу экрана, затем «Сохранить».",
  call: "Позвонить",
  share: "Поделиться",
  linkCopied: "Ссылка скопирована",
  showQr: "QR-код",
  downloadQr: "Скачать QR-код",
  phone: "Телефон",
  phone2: "Доп. телефон",
  email: "Email",
  website: "Сайт",
  location: "Адрес",
  openMap: "Открыть на карте",
  writeMessage: "Написать",
  contactTitle: "Оставьте сообщение",
  contactSubtitle: "Напишите имя и номер — мы скоро ответим.",
  formName: "Ваше имя",
  formContact: "Телефон или Telegram",
  formMessage: "Сообщение",
  formSend: "Отправить",
  formSending: "Отправляем…",
  formSent: "Спасибо! Сообщение отправлено.",
  formError: "Не удалось отправить. Попробуйте позже или позвоните.",
  formInvalid: "Заполните имя и телефон/Telegram.",
  notFoundTitle: "Страница не найдена",
  notFoundText: "По этому адресу визитки нет. Проверьте ссылку.",
  homeTitle: "Цифровые визитки",
  homeText: "Мини-сайты визитки, которые открываются по NFC или QR. Откройте пример:",
  homeEmpty: "Пока нет открытых профилей.",
  language: "Язык",
};

const en: Dictionary = {
  saveContact: "Save contact",
  androidHint: "The contact file was downloaded. Tap “Open” at the bottom of the screen, then “Save”.",
  call: "Call",
  share: "Share",
  linkCopied: "Link copied",
  showQr: "QR code",
  downloadQr: "Download QR code",
  phone: "Phone",
  phone2: "Second phone",
  email: "Email",
  website: "Website",
  location: "Address",
  openMap: "Open in maps",
  writeMessage: "Send a message",
  contactTitle: "Leave a message",
  contactSubtitle: "Write your name and number, and we will get back to you soon.",
  formName: "Your name",
  formContact: "Phone or Telegram",
  formMessage: "Message",
  formSend: "Send",
  formSending: "Sending…",
  formSent: "Thank you! Your message was sent.",
  formError: "The message was not sent. Please try again later or call.",
  formInvalid: "Please fill in your name and phone/Telegram.",
  notFoundTitle: "Page not found",
  notFoundText: "There is no card at this address. Please check the link.",
  homeTitle: "Digital business cards",
  homeText: "Mini-site business cards that open with an NFC tap or a QR scan. Open a demo profile:",
  homeEmpty: "No public profiles yet.",
  language: "Language",
};

const dictionaries: Record<Lang, Dictionary> = { uz, ru, en };

export function isLang(value: string | undefined): value is Lang {
  return !!value && (LANGS as readonly string[]).includes(value);
}

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}

/** Picks the text for a language: the requested one, then the profile's own language, then any. */
export function pick(value: Localized | undefined, lang: Lang, fallback: Lang): string | undefined {
  if (value == null) return undefined;
  if (typeof value === "string") return value.trim() || undefined;
  return (value[lang] || value[fallback] || Object.values(value).find(Boolean))?.trim() || undefined;
}
