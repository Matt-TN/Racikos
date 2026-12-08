# Racikos

A mobile-first web app for BINUS students living in a kos: photograph the ingredients you have, check the list, get three one-portion recipes that fit your cooking tools and dietary restrictions. Users open it by link in their phone's browser and log in with email and password. It is the prototype for a group final project in Intelligent Automation (Kelompok 1). Group members build it with AI coding agents (Claude Code, Codex, or Gemini in Antigravity), all in this one repository.

These are the rules for every agent. Codex reads this file directly; Claude Code reads it through `CLAUDE.md`; Gemini through `GEMINI.md` or the opening prompt in PRD D1.1. Where a rule names Claude Code, it means any AI coding agent unless it says otherwise.

## Start of every session

0. Read the latest entry in `tugas/CATATAN.md`, and the instruction file in `tugas/` that the user names, if any.

1. Ask the user which part they are working on: the server part (PRD section B), the app part (PRD section C), or both. Change only the files that part owns, as listed in the folder-owner table in `PRD.md` A7, unless the user is doing both. The shared root files (`package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `.gitignore`, `.env.example`) are set up during M0. Change `lib/kontrak.ts` or the SQL files in `supabase/` only after `PRD.md` A8 or A10 has been updated and whoever works on the other part agrees.
2. If a step needs an account (GitHub, Vercel, Supabase, Google AI Studio), stop and ask the user to create it themselves, in their own name, on the free plan. Accounts belong to whoever builds the part that needs them, not necessarily Matthew (PRD D2, Akun). Never create accounts, and never ask for, read or type a password or API key. That includes the test-account passwords in `.env.local` that `skrip/cek-rls.ts` uses: the user types them.

## Two agents on Matthew's laptop (PRD D1.1)

Matthew alternates Gemini in Antigravity and Claude Code in this same folder. Gemini takes stages whose spec is already fixed in the PRD (project skeleton, copying the contract, data drafts, the AI gateway, building screens from `DESIGN.md`). Claude Code takes security (Supabase, RLS, login, server session check), the checker rules in `lib/inti/`, final design checks, and reviews every Gemini stage before it reaches `main`. The full table, with thinking levels, is in PRD D1.1.

- Two agents may run at the same time only on separate files, as their instruction files say. Never edit, delete or reformat a file another agent owns in that stage. Never install packages or change `package.json` while the other agent's stage is running, unless your stage owns it. Commit only your own files by path (`git add <paths>`, never `git add -A` or `git add .`).
- At the end of every stage, append an entry to `tugas/CATATAN.md`: date, tool, what you built, what failed, what you are unsure about, and the files you changed.
- Gemini: do not touch `lib/supabase/`, `supabase/`, the session middleware or proxy file, or the checker rules in `lib/inti/` unless Matthew says so explicitly.
- Skills installed on this laptop (impeccable, antislop, ponytail and others) live in `C:\Users\Matthew\.claude\skills\`. Use the local copies; never download them again.

## Where things are

- **PRD (source of truth for scope, rules, contract, database and build order):** `PRD.md` (Indonesian), version 3. Read section A before any work, then B or C for your part, and D for how the group works. If the PRD and the group's report disagree, ask Matthew; do not pick one yourself. Exception: the report has not been updated to PRD version 3 yet, and for the items listed in PRD D7.2 the PRD wins.
- **Contract between pages and API:** `PRD.md` A8, implemented in `lib/kontrak.ts`.
- **Database tables and Row Level Security:** `PRD.md` A10, implemented in `supabase/0001_awal.sql`.
- **Product record for the Impeccable design skill:** `PRODUCT.md`.
- **Visual references chosen by Matthew:** `referensi/taste/`. They are screenshots of other people's designs, so they stay on Matthew's laptop and are never committed. PRD C6.1 describes them in words. Matthew added five phone app screenshots on 7 Dec 2026; never copy the private content in them (balances, account names) anywhere.
- **The report's figures:** `referensi/laporan/`. `gambar3_arsitektur.png` still shows version 2; use the diagram in PRD A7.
- **`arsip/`:** the old PRD version 2, kept on Matthew's laptop only. Never build from it.

## Layout

One public GitHub repo holding one Next.js project (App Router, TypeScript) at the root, deployed to Vercel. No workspaces.

- `app/`: pages (app part) and `app/api/` routes (server part).
- `lib/kontrak.ts`: shared Zod schemas and types (PRD A8).
- `lib/inti/`: pure server logic with no Next.js and no Supabase imports, so the Vitest tests run offline.
- `lib/supabase/`: Supabase clients for browser and server, following the official `@supabase/ssr` guide.
- `lib/klien/`, `komponen/`: app-side helpers and components.
- `supabase/`: numbered SQL files, run by the Supabase project owner in the dashboard's SQL Editor.
- `data/aturan-bahan.json`, `skrip/`, `tes/`, `contoh/`, `public/`: see PRD A7.

## Hard requirements

- **Stack:** Next.js + TypeScript on Vercel, Supabase (Auth with email and password, Postgres with Row Level Security), Gemini through the API for photos, GPT-OSS 120B on Groq for recipes, Gemini to judge whether each dish makes sense (8 Dec 2026). Chosen by Matthew on 6 Dec 2026. Do not switch frameworks without asking Matthew. Styling with CSS Modules and CSS variables, and no CSS framework, is the PRD's own proposal (fewer native binaries for Smart App Control) that Matthew may override; until he does, do not add a CSS framework. Names that change between versions (Supabase key names, the middleware or proxy file, SDK parameters) are checked in the official docs, not guessed.
- **Zero cost.** Free plans only. Never enable billing on Google AI Studio or Google Cloud, never upgrade Vercel, Supabase or OpenRouter, never buy credits or a domain. If a step asks for a credit card, stop and ask Matthew.
- **Public repo.** Anyone can read it. Never commit keys, passwords, `.env` files, the link to the group's report, respondent data, testers' emails, test photos, `referensi/taste/` or `arsip/`.
- **Indonesian only** for all app text. No em dashes in app text.
- **Safety:** every AI recipe is checked on the server by fixed rules (tools, ingredient availability, allergen dictionary including steps and menu name, doneness cue for animal ingredients) before it is shown. Never trust the AI for these. Every recipe card carries the label "dibuat AI".
- **Untrusted text:** typed ingredient names, text the AI reads off packaging in photos, and history rows (users can write their own rows straight to Supabase) all reach the AI prompt. Validate typed names with `NamaBahan`, clean the rest with `bersihkanTeks`, and pass them to the AI as a JSON data block (PRD B8).
- **Auth:** every API route except `/api/status` verifies the session with Supabase on the server, the way the official guide recommends for server code; reading the cookie alone is not enough. Without a valid session, return `BELUM_MASUK`.
- **Database:** Row Level Security on every table, with policies that allow only the row owner. Never use the Supabase secret or service_role key anywhere. The API reads with the user's session; pages write profile, history and test-log rows. Run `skrip/cek-rls.ts` after any schema change.
- **Privacy:** photos are never stored (not in the browser after the ingredient list appears, not on the server, not in Supabase, not in logs). Accounts hold an email only: no names or phone numbers. Never log emails, profiles, ingredients or history.
- **Secrets:** the production Gemini key lives only in Vercel's environment variables. For local testing, each person puts their own free key in `.env.local` (git-ignored) and never shares it in chat. Anything named `NEXT_PUBLIC_*` is visible in the browser, so a secret must never go there; the Supabase URL and public (publishable or anon) key are designed to be public and rely on RLS. Model names come from environment variables, never hard-coded.
- **Readable code.** Clear names and comments that say what a part does and why. Rules live in `lib/inti/` and are tested with Vitest; `npm test` needs no internet.
- **Smart App Control** on Matthew's laptop blocks some unsigned native binaries. Check `npm run dev`, `npm run build` and `npm test` first during M0. Never change that Windows setting; use another version or mode, GitHub Codespaces, or another member's laptop.
- **Out of scope** (do not build): nutrition, shopping links, composition check when buying, weekly plans, expiry reminders, recommendations from other users, installable app (manifest, home-screen icon, app stores), Google or phone login, email verification, automatic password reset, in-app account deletion, notifications. See PRD A5.

## Design rules

- Follow PRD section C6 and, once it exists, `DESIGN.md`. The taste images for the design phase (M4) are in, and Matthew chose the direction in C6.3.
- Gradients and pill shapes are allowed only when used well, within the limits in PRD C6.4 (Matthew, 7 Dec 2026; this replaces the earlier full ban). Glow effects and the usual AI look stay banned. Emoji and AI-generated images are allowed, but never an AI image presented as the photo of a recipe's result.
- The landing page (`/`) is a Persuade surface (full expression of the references) and doubles as the welcome screen. Work screens are Operate surfaces (the references lend type, palette, density and one signature move; controls stay standard web controls).
- Body text at least 16 px in `rem`, touch targets at least 48 × 48 px, browser zoom never disabled, status never by colour alone, one light theme. Check every screen in Chrome on Android and Safari on iPhone at 360 px wide.
- Impeccable is installed only in Matthew's Claude Code. Without it, build screens from `DESIGN.md` and PRD C6.4, and leave the choice of visual direction to Matthew (PRD C6.7).
- Reply in the language the user writes in.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
