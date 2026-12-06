# Catatan serah terima

Setiap agen menambahkan satu entri di akhir setiap tahap, terbaru di bawah. Agen berikutnya membaca entri terakhir lebih dulu (PRD D1.1).

Format:

```
## YYYY-MM-DD, <alat>, <tahap>
- Dibuat: ...
- Gagal atau diblokir: ... (tulis pesan error persis)
- Belum yakin: ...
- File yang diubah: ...
- Untuk agen berikutnya: ...
```

## 2026-12-06, Claude Code, persiapan

- Dibuat: PRD versi 3 (web app, Supabase), `AGENTS.md`, `GEMINI.md`, `PRODUCT.md` (platform `web`), `.gitignore`, dan `tugas/gemini-tahap-1.md`.
- Gagal atau diblokir: belum ada kode; belum ada yang dijalankan di laptop.
- Belum yakin: apakah Antigravity membaca `GEMINI.md` otomatis; apakah Next.js dan Vitest diblokir Smart App Control (dicek di tahap 1).
- File yang diubah: file di atas. Versi 2 PRD ada di `arsip/` (tidak masuk repo).
- Untuk agen berikutnya: Gemini mengerjakan `tugas/gemini-tahap-1.md`. Setelah itu Claude Code mereview tahap 1 lalu mengerjakan sisa M0 (Supabase, RLS, login, cek sesi).


## 2026-12-06, Gemini (Antigravity), tahap-1

- Dibuat: inisialisasi `git init` lokal; kerangka Next.js 16.5.0 (App Router, TypeScript, ESLint, tanpa Tailwind, tanpa `src/`, alias `@/*`), React 19.3.1, `zod` 4.6.7, `vitest` 5.1.2, `@types/node` 22; `lib/kontrak.ts` persis dari PRD A8 ditambah `export type` per skema; tiga file contoh di `contoh/` (`kenali-bahan.json`, `galat-kuota.json`, `racik-resep.json` berisi 3 resep sesuai B4/B5/B7); `tes/kontrak.test.ts` (6 tes lolos); draf `data/aturan-bahan.json` (10 kelompok `PANTANGAN` sesuai kata kunci B6 saja, semua berstatus `"belum dicek kelompok"`, `versi: "2026-12-06"`); `.env.example`; `app/page.tsx` sederhana (`"Racikos sedang dibangun."`) dan hapus SVG starter di `public/`. Commit lokal `d117556` (`Tahap 1: kerangka Next.js, kontrak, contoh, draf kamus`) hanya memuat 18 file Tahap 1 secara eksplisit.
- Gagal atau diblokir: tidak ada yang diblokir Windows Smart App Control — `npm.cmd run dev` (`http://localhost:3000` menjawab HTTP 200), `npm.cmd run build`, `npm.cmd test` (6/6 lolos), dan `npm.cmd run lint` semuanya berjalan normal. Catatan teknis kecil: (1) di PowerShell laptop ini `npm` gagal karena execution policy (`File C:\Program Files\nodejs\npm.ps1 cannot be loaded because running scripts is disabled on this system`), cukup pakai `npm.cmd` dan `npx.cmd` tanpa mengubah pengaturan Windows; (2) `vitest@5.1.2` menolak `@types/node@^20` (`ERESOLVE peerOptional @types/node@"^22.0.0 || >=24.0.0"`), diselesaikan dengan menaikkan `@types/node` ke `^22`. Catatan: Antigravity membaca `AGENTS.md` dan `GEMINI.md` otomatis.
- Belum yakin: (1) `create-next-app` Next.js 16.5.0 menyalakan `cacheComponents: true` dan `partialPrefetching: true` di `next.config.ts` secara default — perlu dicek saat M0 apakah cocok dengan sesi `@supabase/ssr`; (2) `app/layout.tsx` masih memakai starter `Geist`/`Geist_Mono` (`next/font/google`), `<html lang="en">`, dan judul `"Create Next App"` (belum diubah karena desain masuk M4); (3) dokumen awal (`PRD.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `PRODUCT.md`, `referensi/laporan/`, `tugas/`) belum ikut di-commit karena commit Tahap 1 dibatasi hanya ke file buatan Gemini.
- File yang diubah: `.gitignore`, `.env.example`, `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `README.md`, `app/favicon.ico`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `lib/kontrak.ts`, `contoh/kenali-bahan.json`, `contoh/racik-resep.json`, `contoh/galat-kuota.json`, `tes/kontrak.test.ts`, `data/aturan-bahan.json`, `tugas/CATATAN.md`. Tidak menyentuh `app/api/`, `lib/supabase/`, `supabase/`, `lib/inti/`, atau `tes/inti/`.
- Untuk agen berikutnya: Claude Code mereview commit `d117556`, lalu melanjutkan sisa M0 (Supabase, RLS, `app/api/status`, login, cek sesi, `skrip/cek-rls.ts`, serta cek kompatibilitas `cacheComponents`/`partialPrefetching` di `next.config.ts` dengan `@supabase/ssr`). Di PowerShell laptop ini gunakan `npm.cmd` / `npx.cmd`.
