import "server-only";

// Sends a message to your Telegram group through a bot.
// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are read ONLY from environment variables
// (.env.local on your computer, the hosting dashboard in production). Never put them in code.

const TIMEOUT_MS = 8000;

export function telegramConfigured() {
  return !!process.env.TELEGRAM_BOT_TOKEN?.trim() && !!process.env.TELEGRAM_CHAT_ID?.trim();
}

/** Makes user text safe for Telegram's HTML parse mode. */
export function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Returns true when Telegram accepted the message. Never throws. */
export async function sendTelegramMessage(html: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    console.warn("Telegram: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set, message not sent.");
    return false;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: html,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      const json = (await res.json().catch(() => null)) as { description?: string } | null;
      // Log the status only: the URL contains the token.
      console.warn(`Telegram sendMessage: ${res.status} ${json?.description ?? ""}`);
      return false;
    }
    return true;
  } catch (e) {
    console.warn("Telegram sendMessage failed:", e instanceof Error ? e.name : "error");
    return false;
  }
}
