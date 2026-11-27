import Link from "next/link";
import { ChevronRight, Nfc } from "lucide-react";
import { listProfiles } from "@/lib/profiles";
import { getDictionary, pick } from "@/lib/i18n";
import { site } from "@/lib/site";

// Home page: a short intro and the list of public profiles (turn it off with site.showDirectory = false).

export default async function Home() {
  const d = getDictionary(site.defaultLang);
  const profiles = site.showDirectory ? (await listProfiles()).filter((p) => !p.hidden) : [];

  return (
    <main className="min-h-dvh bg-neutral-100 text-neutral-900">
      <div className="mx-auto max-w-md px-5 py-14">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-neutral-900 text-white">
          <Nfc className="size-6" aria-hidden />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">{d.homeTitle}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">{d.homeText}</p>

        {profiles.length > 0 ? (
          <ul className="mt-6 divide-y divide-black/5 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
            {profiles.map((p) => {
              const subtitle = pick(p.title, site.defaultLang, p.lang ?? site.defaultLang);
              return (
                <li key={p.slug}>
                  <Link href={`/${p.slug}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-neutral-50">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="block truncate text-sm text-neutral-500">
                        /{p.slug}
                        {subtitle ? ` · ${subtitle}` : ""}
                      </span>
                    </span>
                    <ChevronRight className="size-4 text-neutral-400" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-6 text-sm text-neutral-500">{d.homeEmpty}</p>
        )}
      </div>
    </main>
  );
}
