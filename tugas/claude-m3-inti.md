# Claude Code, parallel with Gemini stage 1: pure rules of M3 and the SQL file

Written 2026-12-06. Runs while Gemini works on `tugas/gemini-tahap-1.md` in the same folder, and Matthew is asleep. Nothing here needs an account, a key, or Matthew.

## Your files (nobody else touches them during this stage)

- `lib/inti/normalisasi.ts` (normalisation, alias, `bersihkanTeks`: B4, B8)
- `lib/inti/pemeriksa.ts` (B4)
- `lib/inti/pengurut.ts` and `lib/inti/preferensi.ts` (B5)
- `tes/inti/*.test.ts` (B9 tests 1 to 7, and the `bersihkanTeks` half of test 10)
- `supabase/0001_awal.sql` (copy the SQL in A10 exactly)

## Gemini's files (do not edit, delete, format or commit them)

Everything else in stage 1: the Next.js skeleton, `package.json`, `package-lock.json`, configs, `.gitignore`, `.env.example`, `app/`, `lib/kontrak.ts`, `contoh/`, `data/aturan-bahan.json`, `tes/kontrak.test.ts`.

## Rules for running side by side

1. Do not run `npm install` or change `package.json`. Gemini installs `zod` and `vitest`.
2. Import types and schemas from `@/lib/kontrak` as defined in PRD A8. If that file does not exist yet, write your code against A8 anyway and wait to run tests.
3. Pure functions only: no Next.js, no Supabase, no network. Rules read the dictionary as a parameter (typed from the B6 structure), so tests use a small in-test dictionary and do not depend on Gemini's draft `data/aturan-bahan.json`.
4. Before running tests or committing, wait until Gemini's entry appears in `tugas/CATATAN.md` (check every few minutes with a background wait, not a busy loop). Then run `npm test`.
5. Commit only your files by path: `git add lib/inti tes/inti supabase tugas/CATATAN.md`, message `M3 inti: normalisasi, pemeriksa, pengurut, preferensi, tes; skema SQL`. Never `git add -A`.
6. After that, review Gemini's stage 1 (see below) but do not start the Supabase or login work: it needs Matthew to create accounts.

## Review of Gemini's stage 1 (after its CATATAN entry appears)

Use the code-review skill. Check: `lib/kontrak.ts` matches A8 exactly; `npm run build` and `npm test` pass; the allergen draft has no keywords beyond B6; `git ls-files` shows nothing from `.env*` (except `.env.example`), `arsip/`, `referensi/taste/`; Smart App Control results. Fix small problems in a separate commit and list them; leave big ones as questions for Matthew.

## Finish

Append one entry to `tugas/CATATAN.md` covering both the M3 rules and the review, including every question for Matthew (accounts to create for M0, anything unclear in the PRD). Then stop.
