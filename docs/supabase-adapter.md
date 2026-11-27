# Optional: Supabase adapter

By default profiles are JSON files in `profiles/`. That is enough for tens or even hundreds of cards.
If you want to edit profiles without a redeploy (for example from your own admin tool), you can load them from
[Supabase](https://supabase.com) (Postgres) instead. Nothing else in the app needs to change.

## 1. Table

Run this in the Supabase SQL Editor:

```sql
create table if not exists public.profiles (
  slug        text primary key check (slug ~ '^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$'),
  data        jsonb not null,          -- the same object you would write in profiles/<slug>.json
  is_public   boolean not null default true,
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Anyone may read public profiles; nobody can write with the anon key.
drop policy if exists "read public profiles" on public.profiles;
create policy "read public profiles" on public.profiles
  for select using (is_public);
```

Keeping the profile as one `jsonb` column means the shape stays identical to the JSON files,
so `localized` fields like `{ "uz": "…", "ru": "…" }` work without extra columns.

## 2. Environment variables

Add to `.env.local` (and your hosting dashboard):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
```

Only the **anon** key is needed, because the table is read-only for it. Never put the `service_role` key in a
`NEXT_PUBLIC_` variable.

## 3. Adapter

`npm install @supabase/supabase-js`, then create `src/lib/supabase-source.ts`:

```ts
import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Profile, ProfileFile } from "./types";
import { isValidSlug, type ProfileSource } from "./profiles";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } },
);

const toProfile = (row: { slug: string; data: ProfileFile }): Profile => ({ ...row.data, slug: row.slug });

export const supabaseSource: ProfileSource = {
  async list() {
    const { data, error } = await supabase.from("profiles").select("slug, data").eq("is_public", true);
    if (error) throw error;
    return (data ?? []).map(toProfile).sort((a, b) => a.name.localeCompare(b.name));
  },
  async get(slug) {
    if (!isValidSlug(slug)) return null;
    const { data } = await supabase
      .from("profiles")
      .select("slug, data")
      .eq("slug", slug)
      .eq("is_public", true)
      .maybeSingle();
    return data ? toProfile(data) : null;
  },
};
```

In `src/lib/profiles.ts` switch the source:

```ts
import { supabaseSource } from "./supabase-source";
const source: ProfileSource = supabaseSource;
```

## 4. Let new profiles appear without a rebuild

Pages are static by default. With a database you usually want new or edited profiles to show up on their own.
In `src/app/[slug]/page.tsx`, `src/app/[slug]/[lang]/page.tsx` and `src/app/[slug]/vcard/route.ts`:

```ts
export const dynamicParams = true; // render unknown slugs on first visit
export const revalidate = 60;      // refresh a cached page at most once a minute
```

## 5. Move existing JSON profiles

A one-off script, run with `node --env-file=.env.local scripts/import.mjs` using a **service_role** key that you
keep only on your computer:

```js
import { readdir, readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
for (const f of (await readdir("profiles")).filter((f) => f.endsWith(".json") && !f.startsWith("_"))) {
  const data = JSON.parse(await readFile(`profiles/${f}`, "utf8"));
  const slug = data.slug ?? f.replace(/\.json$/, "");
  const { error } = await db.from("profiles").upsert({ slug, data });
  console.log(error ? `✗ ${slug}: ${error.message}` : `✓ ${slug}`);
}
```
