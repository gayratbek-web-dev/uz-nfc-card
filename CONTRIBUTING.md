# Contributing

Thank you for helping! Small pull requests are the easiest to review, so one change per PR is ideal.
You can write issues and PRs in English, Uzbek or Russian.

## Set up

```bash
npm install
npm run dev          # http://localhost:3000
```

## Before you open a pull request

```bash
npm run typecheck        # TypeScript
npm run check:profiles   # profile JSON files
npm run build            # the real production build
```

Open a demo profile on a phone-size screen (about 390 px wide) and check that your change looks right in all three themes (`/demo-photographer`, `/demo-dark`, `/demo-sand`) and all three languages.

## Guidelines

- **Keep it simple and fast.** The page opens right after an NFC tap, often on mobile data. Avoid new dependencies and client-side JavaScript unless they are really needed.
- **Every visible text goes through `src/lib/i18n.ts`**, in all languages. If you cannot translate one, copy the English text and say so in the PR.
- Uzbek text uses `o‘` and `g‘` with the ‘ character (U+2018) and ’ (U+2019) for the apostrophe, e.g. `Ma’lumot`.
- **No real personal data** in demo profiles or tests. Use made-up names, `example.com` addresses and `+998 00 …` numbers.
- **No secrets in code.** Tokens and keys go only in `.env.local` (ignored by git) and the hosting dashboard.

## Reporting bugs and ideas

Use the issue templates. For a bug, tell us the phone and browser (for example "iPhone 13, Safari") and the steps to see it.

By contributing you agree that your work is released under the [MIT licence](LICENSE).
