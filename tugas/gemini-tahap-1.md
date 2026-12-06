# Stage 1 for Gemini: project skeleton, contract, examples, dictionary draft

Written by Claude Code on 2026-12-06 (PRD D1.1). Read `AGENTS.md` and `PRD.md` sections A7, A8, B6, B9 and Lampiran 1 before starting. When this file and the PRD disagree, the PRD wins; write the conflict in your notes.

## Goal

A Next.js project at the root of `C:\Racikos` that runs on this laptop, with the shared contract, the example JSON and a draft of the allergen dictionary. No Supabase, no login, no API routes, no design. Claude Code reviews this stage and then builds the Supabase and login part.

## Steps

1. **Check tools.** Run `node -v`, `npm -v` and `git --version`. If Node is older than what the current Next.js docs require, stop and tell Matthew.
2. **Git.** If `C:\Racikos` has no `.git` folder, run `git init`. Do not create a GitHub repo and do not push; Matthew or a groupmate creates the GitHub repo later (PRD D2).
3. **Create the Next.js project at the root.** The root already holds `PRD.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `PRODUCT.md`, `.gitignore`, `referensi/`, `arsip/` and `tugas/`, so `create-next-app` may refuse a non-empty folder. If it does, create the project in a new empty folder outside the repo (for example `C:\Racikos-baru`), then move its files into `C:\Racikos` without overwriting any existing file, and delete that temporary folder. Options: TypeScript yes, App Router yes, ESLint yes, **Tailwind no**, `src/` directory no, import alias `@/*`. Merge the generated `.gitignore` lines into the existing `.gitignore`; keep every existing line.
4. **Smart App Control check (most important step).** Run `npm run dev` and confirm `http://localhost:3000` answers, stop it, then run `npm run build`. Windows Smart App Control may block unsigned native files (errors that mention a blocked file, an application control policy, or a `.node` file that fails to load). If something is blocked:
   - write the exact error in your notes;
   - try only the alternatives the official docs offer for that version (another bundler mode, the WASM fallback, an earlier version);
   - never change any Windows setting;
   - if nothing works, stop and tell Matthew. GitHub Codespaces or another member's laptop are the fallbacks (PRD D4).
5. **Packages.** Install `zod` (version 4, which has `z.toJSONSchema`) and `vitest` as a dev dependency. Add the script `"test": "vitest run"` and confirm `npm test` runs on this laptop (same Smart App Control rule as step 4). Do not install Supabase, Gemini or UI libraries yet.
6. **`lib/kontrak.ts`.** Copy the TypeScript block in PRD A8 exactly. The only addition allowed is a type export for each schema (`export type Profil = z.infer<typeof Profil>;` and so on). Do not rename, reorder or "improve" anything.
7. **`contoh/`.** Three files from Lampiran 1:
   - `kenali-bahan.json` and `galat-kuota.json`: copy exactly.
   - `racik-resep.json`: keep the given recipe and add two more invented recipes, so `resep` holds three. Each must pass `ResepTampil` and obey the rules in B4 and B7: one portion; tools only from `ALAT`; ingredients with source "ada" named exactly as in `kenali-bahan.json` (telur, bayam, bawang putih, nasi); source "dasar" only from the basic list in A9; at least one step containing "matang" when an animal ingredient is used; at most 10 steps; simple Indonesian with no em dashes. Keep `ditolak`, `percobaan` and `model_dipakai` as in the example.
8. **`tes/kontrak.test.ts`** (PRD B9 test 8 and the `NamaBahan` half of test 10):
   - each file in `contoh/` passes its schema (`JawabanKenali`, `JawabanRacik`, `Galat`);
   - `NamaBahan` accepts "bawang bombai" and "cabai (rawit)";
   - `NamaBahan` rejects a 41-character name and names containing `<`, `{`, `:` or a line break in the middle.
9. **`data/aturan-bahan.json`** (draft for M1). Use the structure in PRD B6. Include one entry per code in `PANTANGAN` (telur, ikan, seafood, kacang_tanah, kacang_lain, kedelai, susu, gandum, babi, alkohol), with keywords taken **only** from the B6 block and list. Do not add keywords of your own; the group researches more in M1. Give every group `"status": "belum dicek kelompok"`. Keep `bahan_hewani` and `alias` from B6, and set `versi` to today's date.
10. **`.env.example`.** Variable names from PRD B2 with empty values. For the Supabase public key, write a comment that Claude Code sets the exact name during M0 from the official Supabase guide.
11. **`app/page.tsx`.** Replace the starter page with one line of plain Indonesian text ("Racikos sedang dibangun.") and delete the starter images. No styling: design is M4.
12. **Check and commit.** `npm run build` and `npm test` pass. `git status` must not show `.env*` (except `.env.example`), `arsip/`, `referensi/taste/`, `node_modules/` or `.next/`. Then make one local commit: `Tahap 1: kerangka Next.js, kontrak, contoh, draf kamus`.
13. **Notes.** Append your entry to `tugas/CATATAN.md` (format in that file).

## Do not

- Touch `lib/supabase/`, `supabase/`, a middleware or proxy file, `app/api/`, or `lib/inti/`. Those are Claude Code's next stage.
- Create any account, or ask for, read or type an API key or password.
- Download skills or other tools from the internet. Installed skills are in `C:\Users\Matthew\.claude\skills\`; use them only if a step needs them (this stage does not).
- Edit `PRD.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` or `PRODUCT.md`. If you think one is wrong, say so in your notes.

## Done when

- `npm run dev`, `npm run build` and `npm test` work on this laptop, or the blocker is written down exactly.
- `lib/kontrak.ts` matches PRD A8, and all tests pass.
- `contoh/` has three valid files, `data/aturan-bahan.json` has ten draft groups, `.env.example` exists.
- One local commit, and an entry in `tugas/CATATAN.md`.
