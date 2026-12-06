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

## 2026-12-06, Claude Code, M3 inti dan review tahap 1

- Dibuat: `lib/inti/normalisasi.ts`, `pemeriksa.ts`, `pengurut.ts`, `preferensi.ts`, tesnya di `tes/inti/` (B9 tes 1 sampai 7 dan bagian `bersihkanTeks` dari tes 10), dan `supabase/0001_awal.sql` yang disalin dengan skrip dari A10. Commit `d628e28`. `npm test` 63/63 lolos; build, lint, dan cek tipe bersih. SQL belum pernah dijalankan. Pertanyaan "bagian server atau aplikasi" dilewati karena file tugas sudah menentukan file saya.
- Keputusan saya di pemeriksa, semuanya ke arah menolak lebih banyak (B4):
  - Kata kunci pantangan dicari juga di dalam kata lain, jadi "ikannya", "mie", dan "Indomie" kena. Kata biasa yang kebetulan memuatnya ("sajikan", "minyak", "lebih") dibebaskan lewat daftar `KATA_AMAN` di `pemeriksa.ts`. Kata yang tidak terdaftar tetap ditolak. Kalau saat uji M3 ada kata biasa yang membuat resep ditolak, tambahkan ke daftar itu.
  - `takaran` dan `bahan_utama` ikut dicek. `menggantikan` tidak, karena isinya bahan yang tidak dipakai.
  - "air matang", "nasi matang", "setengah matang", dan sejenisnya tidak dihitung sebagai petunjuk matang. "tomat matang" masih dihitung.
  - Kalau kamus tidak punya kata kunci untuk sebuah pantangan, pemeriksa melempar galat, bukan meloloskan resep.
  - Label di alasan memakai bentuk pendek A9 ("Seafood", "Kompor"), seperti di Lampiran 1.
- Review tahap 1 (`d117556`): `lib/kontrak.ts` sama persis dengan A8 ditambah `export type`; kata kunci kamus, `bahan_hewani`, dan `alias` sama dengan B6; ketiga resep contoh lolos pemeriksa; dari `.env*` hanya `.env.example` yang masuk Git, `arsip/` dan `referensi/taste/` tidak masuk; Smart App Control tidak memblokir build, tes, atau lint saat saya jalankan (`npm run dev` hanya dicek Gemini).
- Diperbaiki di commit `31c4283`: `lang="id"`, judul dan deskripsi halaman berbahasa Indonesia (`app/layout.tsx`), tema gelap bawaan dihapus (`app/globals.css`).
- Gagal atau diblokir: tidak ada.
- Belum yakin: `KATA_AMAN` baru dicoba dengan 45 kalimat resep dan draf kamus, jadi seberapa sering resep aman ikut ditolak belum terukur. Pantangan gandum ("mi", "kecap"), kedelai ("kecap"), dan ikan paling mungkin mendapat kurang dari 3 resep; ukur dengan 10 daftar bahan di B11.
- File yang diubah: file di atas dan `tugas/CATATAN.md`.

**Pertanyaan untuk Matthew**

1. Akun untuk sisa M0: siapa yang membuat repo GitHub (publik), Vercel Hobby, dan Supabase Free (region Singapura)? Google AI Studio baru perlu saat M2. Semuanya paket gratis, dibuat sendiri oleh pemiliknya. Setelah proyek Supabase ada: atur Auth sesuai A10, jalankan `supabase/0001_awal.sql` di SQL Editor, dan buat dua akun uji untuk cek RLS.
2. **Sebelum push ke repo publik:** semua commit memakai email Gmail pribadimu sebagai author, jadi siapa saja bisa membacanya. Mau diganti ke alamat noreply GitHub? Paling mudah sekarang, selagi commit masih sedikit dan belum di-push. Saya tidak mengubah pengaturan Git.
3. `cacheComponents` dan `partialPrefetching` (bawaan Next.js 16.5) dimatikan saja? Saran saya ya. Dengan `cacheComponents`, halaman lama disembunyikan dan tidak dilepas, jadi foto di Layar 1 bisa tertahan di memori, dan build menolak `cookies()` di luar `<Suspense>`. Kekurangannya: dokumentasi Next.js menyebut keduanya akan selalu aktif di versi besar berikutnya.
4. Kamus alergen (M1, kelompok): dengan kata kunci B6 sekarang, teks ini **lolos** padahal bisa berisi alergen: "terigu" tanpa "tepung", "makaroni", "mayo", "mayonaise", "omelet", "dadar", "lele", "salmon", "trasi", "saus kacang", "kacang goreng", "cream", "margarin", "sosis", "nugget", "pork", "wine", "rum". Mana yang ditambahkan? Jangan dipakai penguji yang punya alergi sebelum ini selesai.
5. `bahan_hewani` juga belum memuat lele, salmon, tuna, kepiting, sosis, bakso, dan nugget, jadi resepnya tidak wajib punya petunjuk matang. Ditambahkan?
6. "jamur tiram" ditolak untuk pantangan seafood dan "pasta tomat" untuk gandum, karena kata kuncinya "tiram" dan "pasta". Dibiarkan (aman) atau dikecualikan?
7. Cek alat hanya membaca field `alat` (B4). Langkah "panaskan di microwave" tetap lolos kalau AI lupa mencantumkan microwave di field itu. Begitu juga bahan hewani yang hanya disebut di langkah: cek kematangan tidak melihatnya. Langkah perlu ikut dicek?
8. A8 dan A10 tidak cocok: di `ResepAI`, `bahan_utama` tanpa batas panjang dan `nama_menu` boleh kosong, sedangkan tabel `riwayat` mewajibkan 1 sampai 40 dan 1 sampai 80 huruf. Resep seperti itu tampil, tetapi "Selesai masak" gagal disimpan. Boleh A8 diubah menjadi `min(1).max(40)` dan `min(1).max(80)`?
9. `PRD.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `PRODUCT.md`, `referensi/laporan/`, dan dua file tugas belum di-commit, karena tidak termasuk file tahap mana pun. Boleh saya commit? `README.md` juga masih teks bawaan Next.js; mau diganti README Racikos yang singkat?

- Untuk agen berikutnya: Supabase dan login belum dimulai, menunggu jawaban nomor 1 sampai 3. Route M3 memanggil `periksaResep(resep, { alat, pantangan, bahan, bahan_dasar }, aturan)`, dengan `bahan_dasar` dari permintaan (yang tercentang), bukan dari profil, lalu `urutkanResep`.
