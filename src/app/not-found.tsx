import Link from "next/link";
import { getDictionary, LANGS } from "@/lib/i18n";

// One 404 page for every language, so it works without knowing which one the visitor wanted.

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-100 px-6 text-neutral-900">
      <div className="max-w-sm space-y-5 text-center">
        <p className="text-6xl font-extrabold tracking-tight text-neutral-300">404</p>
        {LANGS.map((l) => {
          const d = getDictionary(l);
          return (
            <div key={l} lang={l}>
              <h1 className="text-lg font-bold">{d.notFoundTitle}</h1>
              <p className="text-sm text-neutral-500">{d.notFoundText}</p>
            </div>
          );
        })}
        <Link href="/" className="inline-block rounded-xl bg-neutral-900 px-5 py-3 text-sm font-bold text-white">
          ←
        </Link>
      </div>
    </main>
  );
}
