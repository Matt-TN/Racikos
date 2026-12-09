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

## 2026-12-06, Claude Code, jawaban Matthew dan M0 tanpa akun

- Dibuat dari jawaban Matthew (PRD diubah lebih dulu untuk nomor 4, 5, 7, 8):
  - Nomor 3: `cacheComponents` dan `partialPrefetching` dimatikan.
  - Nomor 4: 18 kata masuk kamus, semua kelompok masih "belum dicek kelompok". Kata sehari-hari seperti "harum", "rumput", "meleleh", dan "memindahkan" dibebaskan dan ikut dites. Dari 877 kata yang dicoba dengan kamus ini, 23 masih salah ditolak, hampir semuanya kata yang jarang ada di resep.
  - Nomor 5: tujuh bahan hewani ditambahkan. Nomor 6: tidak diubah.
  - Nomor 7: alat yang disebut jelas di langkah ikut dicek; "panci rice cooker" tidak dihitung sebagai panci.
  - Nomor 8: batas `nama_menu` dan `bahan_utama` di A8 dan `lib/kontrak.ts` sama dengan tabel `riwayat`.
  - Nomor 9: dokumen proyek di-commit setelah dicek, dan README diganti.
- Dibuat untuk M0: `lib/supabase/` (klien browser, server, proxy), `proxy.ts`, `/api/status`, `/masuk`, `/privasi`, halaman sementara `/racik` dan `/profil-awal`, tombol Keluar, dan `skrip/cek-rls.ts` (`npm run cek-rls`). Semua halaman wajib masuk kecuali `/`, `/masuk`, dan `/privasi`. Tampilannya sengaja polos; desain di M4. Skrip cek RLS juga menulis baris `profil` kalau akun A belum punya, di luar yang ditulis B10.2.
- Hasil: 79 tes, build, dan lint lolos. Alur daftar, masuk, dan keluar dicoba di browser, dan cookie palsu ditolak, tetapi dengan Supabase tiruan di laptop. **Supabase sungguhan, SQL, RLS, dan Vercel belum dicoba.**
- Git: repo di https://github.com/Matt-TN/Racikos. Email semua commit diganti ke noreply GitHub sebelum push, jadi hash lama di catatan ini berubah: `d117556` → `5d81d1e`, `d628e28` → `747cf83`, `31c4283` → `d8ccca6`. Seluruh riwayat dicek sebelum push: tidak ada Gmail, kunci, kata sandi, link laporan, atau file terlarang.
- Gagal atau diblokir: tidak ada.
- File yang diubah: lihat commit `0500967` dan `48025b5`. File M2 milik Gemini dan `tugas/riset-kamus.md` tidak disentuh dan belum di-commit.

**Yang dibutuhkan dari Matthew**

1. Setuju menambah hak akses tabel ke A10? Proyek Supabase baru bisa tidak memberi hak akses otomatis, sehingga pengguna yang sudah masuk pun ditolak (galat 42501). Kalau setuju, jalankan ini setelah `0001_awal.sql`, lalu kabari saya supaya A10 diperbarui dan SQL-nya disimpan sebagai `supabase/0002_hak_akses.sql`:

   ```sql
   revoke all on profil, riwayat, sesi_racik from anon, authenticated;
   grant select, insert, update, delete on profil, riwayat, sesi_racik to authenticated;
   ```
2. "sosis" saya masukkan ke telur, kedelai, susu, gandum, dan babi; "nugget" ke kelompok yang sama kecuali babi. Akibatnya pengguna dengan pantangan babi tidak pernah mendapat resep sosis, termasuk sosis ayam halal. Dibiarkan, atau sosis dikeluarkan dari babi?
3. Kapan data uji dihapus (D6 nomor 8)? Tanggalnya harus ada di `/privasi` sebelum penguji mendaftar.
4. `tugas/riset-kamus.md` (riset Gemini) boleh di-commit? Kandidat katanya belum dimasukkan ke kamus; kelompok yang memilih.
5. "oven" tidak ada di daftar alat A9, jadi langkah "panggang di oven" masih lolos. Ditolak juga?

- Untuk agen berikutnya: setiap API route selain `/api/status` memanggil `ambilIdPengguna()` dari `lib/supabase/server.ts` dan menjawab `BELUM_MASUK` (401) kalau hasilnya null; `proxy.ts` sengaja tidak menjaga `/api/`. Jangan memakai `getSession` di server. Sisa M0: jalankan SQL dan `npm run cek-rls`, pasang di Vercel, lalu uji foto di kedua HP.

## 2026-12-06, Claude Code, skema Supabase terpasang

- Dibuat: atas perintah Matthew, `0001_awal.sql` lalu hak akses tabel dijalankan sekali di proyek Supabase Racikos. Hak akses dicatat di A10 dan `supabase/0002_hak_akses.sql`. **Jangan jalankan kedua file itu lagi di proyek ini.**
- Dicek: `profil`, `riwayat`, dan `sesi_racik` ada, RLS menyala, masing-masing punya satu policy "milik sendiri"; `authenticated` hanya punya select, insert, update, delete; `anon` tidak punya hak apa pun.
- Belum dicek: perilaku dengan akun sungguhan (`npm run cek-rls`), menunggu dua akun uji dari Matthew. Pengaturan Auth di A10 juga belum dicek.
- Peringatan Supabase tentang `rls_auto_enable()` aman diabaikan: itu pemicu yang menyalakan RLS di tabel baru, dan tidak bisa dipanggil langsung.
- File yang diubah: `PRD.md` A10, `supabase/0002_hak_akses.sql`, `tugas/CATATAN.md`.

## 2026-12-06, Claude Code, sosis, oven, dan review M2 bagian 1

- Dibuat dari jawaban Matthew (PRD diubah lebih dulu):
  - "sosis" keluar dari kelompok babi dan tetap ada di telur, kedelai, susu, dan gandum. "Sosis babi" tetap ditolak lewat kata "babi". **Kelompok perlu mengecek keputusan ini** (dicatat di B6): sosis tanpa kata "babi" sekarang lolos untuk pantangan babi, apa pun isinya.
  - Langkah yang menyebut oven selalu ditolak dengan alasan "alat: Oven". "Microwave oven" dihitung sebagai microwave. "Wadah tahan oven" ikut ditolak; dibiarkan karena aman.
  - Tes baru `tes/aturan-bahan.test.ts` memakai kamus sungguhan, supaya suntingan yang merusak file itu ketahuan.
- Review M2 bagian 1 (Gemini): instruksi sesuai B7, perapian daftar bahan sesuai B3.3, dan tidak ada yang ditulis ke log (B8). Dua masalah di `lib/inti/ai.ts` sudah diperbaiki dan dites:
  - Batas 45 detik dihitung per panggilan, jadi satu permintaan bisa sampai 180 detik. Sekarang per model termasuk coba ulangnya, paling lama 90 detik. Model cadangan tetap boleh mencoba ulang satu kali untuk jawaban rusak. Aturan ini saya tulis di B3.2.
  - Koneksi yang putus tidak memicu model cadangan. Sekarang memicu.
- Hasil: 117 tes, build, dan lint lolos.
- Belum dicoba: Gemini sungguhan, login dan RLS dengan akun sungguhan, dan Vercel. Konektor Supabase tidak dipakai.
- Gagal atau diblokir: tidak ada.
- Belum yakin: aturan waktu di B3.2 adalah usulan saya, bukan keputusan Matthew (pertanyaan 3). Setiap kata yang memuat "oven" ditolak, kecuali "microwave oven". Galat apa pun tanpa status HTTP memicu model cadangan, termasuk bug di adapter.
- File yang diubah: `PRD.md` (B3.2, B4, B6, B7, B9), `data/aturan-bahan.json`, `lib/inti/pemeriksa.ts`, `lib/inti/ai.ts`, `tes/aturan-bahan.test.ts`, `tes/inti/pemeriksa.test.ts`, `tes/inti/ai.test.ts`, `tugas/CATATAN.md`. Ikut di-commit tanpa diubah: `lib/inti/instruksi.ts`, `lib/inti/kenali-bahan.ts`, `tes/inti/kenali-bahan.test.ts`, `tugas/m2-bagian-1.md`, `tugas/riset-kamus.md`.

**Pertanyaan untuk Matthew**

1. Kapan data uji dihapus (D6 nomor 8)? Tanggalnya harus ada di `/privasi` sebelum penguji mendaftar.
2. `/api/racik-resep` boleh meminta AI sampai 3 kali (B3.4), jadi paling buruk 270 detik, sedangkan halaman hanya menunggu 90 detik (C3.6). Saran saya: seluruh permintaan dibatasi 80 detik, lalu resep yang sudah lolos dikembalikan walau kurang dari 3. Setuju? Perlu diputuskan sebelum M3.
3. Saya menambahkan aturan ini ke B3.2: 45 detik per model termasuk coba ulangnya, koneksi putus dihitung sebagai tidak menjawab, dan model cadangan juga boleh mencoba ulang satu kali. Setuju? Kekurangannya: kalau jawaban rusak baru datang di detik ke-30, coba ulangnya hanya punya 15 detik.

**Langkah Vercel untuk Matthew**

Nama menu dicek di dokumentasi Vercel, bukan di dashboard. Yang bertanda (*) tidak disebut di sana, jadi tulisannya bisa berbeda. Kalau diminta kartu kredit atau upgrade, berhenti. Dokumentasinya tidak menyebut apakah nomor HP diminta saat mendaftar; kalau diminta, kamu yang memutuskan.

1. Buka https://vercel.com/signup.
2. Pilih paket Hobby (*).
3. Klik GitHub, lalu masuk dengan akun Matt-TN.
4. Izinkan Vercel di halaman GitHub. Kalau ditanya repo mana, pilih hanya `Racikos` (*).
5. Buka https://vercel.com/new.
6. Di baris `Racikos`, klik Import (*).
7. Biarkan Framework Preset "Next.js" dan Root Directory apa adanya (*). Jangan klik Deploy dulu.
8. Buka bagian Environment Variables (*).
9. Isi nama `NEXT_PUBLIC_SUPABASE_URL` dan nilainya Project URL dari dashboard Supabase.
10. Tambah satu lagi: nama `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, nilainya kunci yang diawali `sb_publishable_`. Jangan pernah memakai kunci `sb_secret_` atau service_role, dan jangan memasukkan variabel `UJI_...`.
11. Klik Deploy, lalu tunggu sampai selesai.
12. Buka proyeknya, klik Settings, lalu Environment Variables. Pastikan kedua variabel berlaku untuk Production dan Preview. Kalau belum, klik titik tiga di sampingnya, ubah, lalu Save.
13. Masih di Settings, klik Functions, lalu buka Function Regions.
14. Pilih hanya Singapore (sin1) (*), lalu simpan. Paket Hobby hanya boleh satu region.
15. Klik Deployments. Di deployment paling atas, klik titik tiga, lalu Redeploy, lalu Redeploy sekali lagi.
16. Buka `https://(alamat proyekmu).vercel.app/api/status`. Harus muncul `"ok":true`.
17. Kirim alamat itu ke Claude Code. Variabel Gemini baru ditambahkan saat M2 bagian 2.

**Masih menunggu Matthew di Supabase:** pengaturan Auth (Confirm email mati, kata sandi minimal 8), dua akun uji, dan `.env.local`. Setelah itu jalankan `npm.cmd run cek-rls`.

- Untuk agen berikutnya (M2 bagian 2): adapter `@google/genai` harus meneruskan `signal` dan melempar galat dengan `status` HTTP, karena galat tanpa status dianggap koneksi putus. Cek apakah Gemini menerima `$schema` dari `z.toJSONSchema`. Cek sesi dan batas 4 MB ada di route, bukan di `kenaliBahan`.

## 2026-12-07, Claude Code, cek RLS pertama dan batas 80 detik

- Jawaban Matthew:
  - Tanggal hapus data uji belum ada. Tidak ada penguji yang mendaftar sebelum tanggal itu ditetapkan (dicatat di D6 nomor 8).
  - Seluruh permintaan `/api/racik-resep` dibatasi 80 detik, lalu resep yang sudah lolos dikembalikan (B3.4). Dibangun di M3. Tambahan dari saya: kalau AI belum menjawab sekali pun saat batas tercapai, jawabannya `AI_GAGAL`.
  - Aturan waktu di B3.2 disetujui.
- Gagal atau diblokir: `npm.cmd run cek-rls` sudah dijalankan ke Supabase sungguhan. Akun uji A bisa masuk, akun uji B ditolak (`invalid_credentials`), jadi skrip berhenti sebelum menulis data. **RLS dengan akun sungguhan belum terbukti.** Kodenya tidak bermasalah; email atau kata sandi B di `.env.local` tidak cocok dengan Supabase.
- **Wajib sebelum penguji bergabung:** kedua akun uji memakai kata sandi sementara yang lemah. Ganti kedua akun itu.
- Belum yakin: pengaturan Auth menurut Matthew sudah selesai, tetapi belum saya cek.
- File yang diubah: `PRD.md` (B3.4, D6), `tugas/CATATAN.md`. File M2 bagian 2 milik Gemini tidak disentuh.
- Untuk agen berikutnya: ulangi `npm.cmd run cek-rls` setelah Matthew memperbaiki akun B.

## 2026-12-07, Claude Code, cek RLS lolos

- Hasil: Matthew membuat ulang akun uji B, lalu `npm.cmd run cek-rls` dijalankan lagi ke Supabase sungguhan. **Semua 18 langkah lolos.** B tidak bisa melihat, mengubah, atau menghapus data A, dan tidak bisa menulis `riwayat` atau `sesi_racik` atas nama A. Tanpa masuk, ketiga tabel tidak terbaca. Baris uji sudah dihapus.
- Gagal atau diblokir: tidak ada. Kode, SQL, dan database tidak diubah.
- Belum dicoba: daftar, masuk, dan keluar lewat halaman aplikasi dengan Supabase sungguhan, dan Vercel.
- **Masih wajib sebelum penguji bergabung:** ganti kedua akun uji (kata sandinya lemah) dan tetapkan tanggal hapus data (D6 nomor 8).
- File yang diubah: `tugas/CATATAN.md`.
- Untuk agen berikutnya: jalankan `cek-rls` lagi setiap kali skema berubah.

## 2026-12-07, Claude Code, review M2 bagian 2, M3, dan pilihan model Gemini

- Review M2 bagian 2 (Gemini): adapter, route, dan skrip sesuai B3.2, B3.3, B8, dan B10.1. Dua masalah di `skrip/uji-foto.ts` diperbaiki dan dites:
  - CSV baru ditulis setelah foto terakhir, jadi kuota habis di tengah jalan menghilangkan semua hasil, dan menjalankan ulang menimpa jawaban kelompok. Sekarang CSV ditulis setiap foto dan dilanjutkan kalau sudah ada. Untuk mengulang dari awal atau mencoba model lain, pakai nama CSV baru.
  - CSV dengan titik koma (bawaan Excel berbahasa Indonesia) terbaca sebagai "belum diisi". Sekarang ditolak dengan pesan jelas. Isi jawabannya di Google Sheets.
- Dibuat untuk M3:
  - `app/api/racik-resep/route.ts` dan `lib/inti/racik-resep.ts` (B3.4), dengan batas 80 detik untuk seluruh permintaan, dan instruksi resep (B7) di `lib/inti/instruksi.ts`.
  - Alat dan pantangan selalu dari profil di database, tidak pernah dari permintaan.
  - `lib/balasan-api.ts`: jawaban galat dan log aman untuk kedua route.
- Hasil: 153 tes, build, dan lint lolos. Di build sungguhan, kedua endpoint menjawab `BELUM_MASUK` (401) tanpa sesi.
- Belum dicoba: Gemini sungguhan, `/api/racik-resep` membaca profil dan riwayat dengan akun sungguhan (di tes Supabase-nya palsu), dan Vercel termasuk `maxDuration`.
- Gagal atau diblokir: tidak ada.

**Model Gemini yang disarankan** (keputusan Matthew, D6 nomor 4)

```
GEMINI_MODEL_UTAMA=gemini-3.8-flash
GEMINI_MODEL_CADANGAN=gemini-3.5-flash-lite
```

- Menurut dokumentasi Google (7 Desember 2026), keduanya stabil, gratis untuk masukan dan keluaran, membaca gambar, mendukung JSON terstruktur, dan belum punya tanggal penutupan.
- Alasan: 3.8 Flash adalah Flash yang paling pintar menurut Google, dengan thinking bawaan "medium". 3.5 Flash-Lite dibuat untuk jawaban cepat, dengan thinking bawaan "minimal", jadi cocok saat model utama lambat atau kuotanya habis. `gemini-4-hydrogen` juga gratis, tetapi thinking bawaannya "high", jadi lebih berisiko melewati 45 detik.
- Belum pasti: batas kuota gratis tidak ditulis di dokumentasi (lihat https://aistudio.google.com/rate-limit setelah masuk), dan `responseJsonSchema` dengan `$schema` belum dicoba di kedua model ini. Uji 20 foto yang menentukan apakah pilihannya tetap.

**Pertanyaan untuk Matthew**

1. **Syarat kuota gratis Gemini.** Pemilik kunci harus berumur 18 tahun ke atas, dan aplikasinya tidak boleh ditujukan untuk, atau kemungkinan besar dipakai, orang di bawah 18 tahun. Syaratnya juga menyebut layanan ini untuk pengembang, bukan pemakaian konsumen. Sebagian mahasiswa baru bisa masih 17 tahun. Saran saya: pemilik kunci, penguji, dan pencoba saat demo semuanya 18 tahun ke atas, dan halaman Daftar meminta konfirmasi umur. Setuju? Kalau ragu, tanyakan ke dosen.
2. Kalau AI gagal atau kuota habis saat permintaan ulang (percobaan 2 atau 3), resep yang sudah lolos tetap dikirim. Kalau belum ada yang lolos, pengguna melihat daftar kosong beserta alasan penolakan, bukan pesan kuota. PRD baru mengatur ini untuk batas 80 detik. Setuju? Kalau ya, saya tulis di B3.4.
3. Setuju dengan kedua nama model di atas?

**Langkah Matthew sebelum uji Gemini pertama**

1. Buat kunci di https://aistudio.google.com/api-keys dengan akun sendiri. Jangan mengaktifkan billing.
2. Ketik sendiri `GEMINI_API_KEY` dan kedua baris model di atas di `.env.local`.
3. Nanti di Vercel: tambahkan ketiga variabel yang sama di Settings, Environment Variables, lalu Redeploy. Jangan diawali `NEXT_PUBLIC_`.

- Belum yakin:
  - Resep dengan dua pelanggaran dihitung di dua alasan, jadi jumlah di `ditolak` bisa lebih besar dari jumlah resep yang ditolak. Perhatikan saat menulis laporan.
  - Kalau dua model menjawab dalam satu permintaan, `model_dipakai` berisi keduanya, dipisah koma.
  - Nama model yang salah atau sudah ditutup (404) tidak memicu model cadangan, sesuai B3.2.
  - Uji foto memakai foto asli, sedangkan aplikasi mengecilkannya dulu, jadi hasilnya bisa sedikit berbeda. Foto HEIC dari iPhone dilewati; ubah ke JPEG dulu.
- File yang diubah: lihat commit `38f0ba2` (M2 bagian 2) dan `e664cbd` (M3), lalu `tugas/CATATAN.md`. Daftar file di PRD B2 belum memuat `lib/gemini.ts`, `lib/balasan-api.ts`, `lib/inti/kenali-bahan.ts`, dan `lib/inti/racik-resep.ts`.
- Untuk agen berikutnya: jangan memanggil Gemini sungguhan sebelum Matthew mengizinkan. Kalau panggilan pertama terlalu lambat, turunkan `thinkingConfig.thinkingLevel` ke "low" di `lib/gemini.ts`; "minimal" ditolak oleh 3.8 Flash.

## 2026-12-07, Claude Code, uji Gemini sungguhan, 18+, dan region Singapura

- Dibuat dari jawaban Matthew (PRD diubah lebih dulu: B2, B3.4, C3.2, D6 nomor 4):
  - Daftar wajib mencentang "Saya berumur 18 tahun ke atas". Dicoba di browser: tanpa salah satu centang, pendaftaran tidak terkirim.
  - Kalau AI gagal, kuota habis, atau batas 80 detik tercapai saat membuat ulang, resep yang lolos tetap dikirim. Kalau belum ada yang lolos, galatnya yang dikirim.
  - `vercel.json`: fungsi berjalan di `sin1`. Dicek di https://racikos.vercel.app: `/api/status` menjawab versi `b4ff19f` dari `sin1` (sebelumnya `iad1`), dan kedua endpoint AI menolak tanpa sesi.
- Uji Gemini sungguhan, 14 dari 15 panggilan terpakai:

| Uji | Model utama | Waktu | Dijawab oleh | Hasil |
|---|---|---|---|---|
| `uji-foto`, bawang putih | 3.8 Flash | 6,4 detik | 3.5 Flash-Lite (utama 503, "high demand") | benar |
| `uji-foto`, telur | 3.8 Flash | 47 detik | 3.5 Flash-Lite (utama tidak menjawab) | "telur ayam" |
| `/api/kenali-bahan`, 2 foto | 3.8 Flash | 46,6 detik | 3.5 Flash-Lite (utama tidak menjawab) | keduanya benar |
| `/api/racik-resep` | 3.8 Flash | 80,0 detik | 3.5 Flash-Lite (utama tidak menjawab 2 kali) | 2 resep, 1 ditolak (alat: Panci), percobaan 2 |
| `uji-foto`, telur, thinking "low" | 3.8 Flash | 46 detik | 3.5 Flash-Lite (utama tidak menjawab) | "telur" |
| `/api/kenali-bahan`, 2 foto | 3.5 Flash-Lite | 2,1 detik | 3.5 Flash-Lite | 200 |
| `/api/racik-resep` | 3.5 Flash-Lite | 3,4 detik | 3.5 Flash-Lite | 3 resep, 1 ditolak (alat: Panci), percobaan 2 |

- **Temuan utama:** `gemini-3.8-flash` gagal di semua 6 panggilan (satu 503, lima tidak menjawab sampai dibatalkan). Thinking "low" tidak membantu, jadi pengaturan itu tidak disimpan. `gemini-3.5-flash-lite` menjawab semua 8 panggilan dalam 1 sampai 2,4 detik.
- Diperbaiki: permintaan ulang resep langsung memakai model yang terakhir menjawab, jadi tidak menunggu model utama yang macet dua kali.
- `skrip/uji-api.ts` (`npm run uji-api -- <foto.jpg>`, server lokal harus jalan) masuk sebagai akun uji A dan memanggil kedua endpoint. Profil uji A dibuat: rice cooker, kompor, teflon, pantangan seafood.
- Hasil: 155 tes dan build lolos (sebelum tes `lib/klien/` milik Gemini ada). Lint gagal hanya di file Gemini yang belum selesai: `lib/klien/api.ts` baris 91, `prefer-const`. File lain lolos.
- Belum dicoba: kedua endpoint di Vercel dengan akun sungguhan, dan foto dari HP. Dua foto uji adalah gambar dari internet, jadi ini belum uji 20 foto.
- Gagal atau diblokir: tidak ada selain model utama di atas.

**Pertanyaan untuk Matthew**

1. Tukar urutan model? Saran saya ya: `GEMINI_MODEL_UTAMA=gemini-3.5-flash-lite` dan `GEMINI_MODEL_CADANGAN=gemini-3.8-flash`, di `.env.local` dan di Vercel, lalu Redeploy. Dengan urutan sekarang, pengguna bisa menunggu sekitar 47 detik untuk foto dan sama lamanya atau lebih untuk resep.
2. Situsnya publik dan siapa saja bisa mendaftar, padahal tanggal hapus data belum ada (D6 nomor 8). Matikan dulu "Allow new users to sign up" di pengaturan Authentication Supabase sampai tanggalnya ditetapkan?
3. AI kadang menulis "telur ayam", kadang "telur". Saat menilai uji 20 foto, "telur ayam" dihitung salah kalau jawabannya "telur". Tambahkan alias "telur ayam" menjadi "telur" di B6?

- Belum yakin: macetnya 3.8 Flash bisa hanya sementara. Semua panggilan dilakukan dalam waktu singkat di hari yang sama.
- File yang diubah: lihat commit `b4ff19f`, lalu `tugas/CATATAN.md`. `lib/klien/`, `tes/klien/`, dan `tugas/m4-logika.md` milik Gemini tidak disentuh.
- Untuk agen berikutnya: izin panggilan Gemini sungguhan dari Matthew hanya untuk 15 panggilan ini. Minta izin lagi sebelum menjalankan `uji-foto` atau `uji-api`.

## 2026-12-07, Claude Code, review logika klien M4

- Dari Matthew: kedua model Gemini sudah ditukar di `.env.local` dan Vercel (dicatat di D6 nomor 4), dan pendaftaran baru di Supabase sudah dimatikan. Alias "telur ayam" menjadi "telur" ditambahkan (B6).
- Dicek di Supabase sungguhan dengan akun uji A: `simpanProfil` tanpa `user_id` berhasil, baik untuk profil baru maupun yang sudah ada. Profil A dikembalikan seperti semula.
- Review `lib/klien/` (Gemini): sebagian besar sesuai PRD. Yang diperbaiki, dengan tes kecuali tombol Keluar:
  - "Ketik bahan saja" setelah mencoba foto masih memuat daftar lama. Sekarang mulai kosong (C3.4).
  - Bahan dan resep tetap ada di tab setelah Keluar, jadi bisa terlihat pengguna berikutnya. Tombol Keluar sekarang menghapusnya.
  - Catatan uji ikut menyimpan nama bahan lewat `ditolak`. Sekarang hanya jenis alasannya, misalnya "bahan tidak tersedia"; nama alat tetap dicatat (C5).
  - `dipilih_pada` tertimpa kalau pengguna mencari menu lagi di sesi yang sama. Sekarang hanya resep pertama yang dicatat (C5).
  - Saat halaman pertama dimuat, catatan uji bisa tertulis dengan id palsu yang sama untuk semua orang. Id awal sekarang kosong, dan catatan dengan id kosong dilewati.
  - Batas 90 detik tidak mencakup isi jawaban. Sekarang mencakup.
  - `crypto.randomUUID` tidak ada saat HP membuka alamat laptop lewat http (C2), jadi sesi akan gagal dimulai. Sekarang ada cadangannya.
  - Pesan untuk lebih dari 40 bahan menyuruh menambah bahan. Sekarang menyebut batas 1 sampai 40.
- Hasil: 194 tes, build, dan lint lolos. Tidak ada panggilan Gemini sungguhan.
- Belum dicoba: `lib/klien/gambar.ts` di HP sungguhan (orientasi, HEIC, memori Safari), dan tombol Keluar di browser setelah perubahan ini.
- Risiko yang masih terbuka: kalau login kedaluwarsa tanpa menekan Keluar lalu orang lain masuk di tab yang sama, bahan dan resep pengguna sebelumnya masih ada di tab itu. Menghapusnya setiap kali masuk akan menutup celah ini, tetapi daftar pengguna yang sama juga ikut hilang.
- Gagal atau diblokir: tidak ada.
- File yang diubah: `PRD.md` (B6, C2, D6), `data/aturan-bahan.json`, `komponen/tombol-keluar.tsx`, `lib/klien/`, `tes/klien/`, `tes/aturan-bahan.test.ts`, `tugas/CATATAN.md`. `tugas/m4-logika.md` ikut di-commit tanpa diubah.

**Pertanyaan untuk Matthew**

1. A10 menyebut kolom `ditolak` sebagai salinan jawaban API, tetapi C5 melarang mencatat nama bahan. Saya mengikuti C5. Akibatnya laporan bisa menghitung "pantangan Seafood", tetapi tidak tahu kata mana yang memicunya. Setuju?

- Untuk agen berikutnya, saat membuat layar M4:
  - Panggil `setHasilRacik(null)` saat "Cari menu" ditekan dan setelah profil disimpan, supaya resep lama tidak tampil.
  - Catat `dipilih_pada` hanya kalau `sesi.sudahCatatDipilih` masih false, sebelum memanggil `pastikanIdRiwayat`.
  - "Cari menu" butuh minimal satu bahan selain bahan dasar (C3.5). Fungsi untuk syarat ini belum ada.
  - Saat memanggil `/api/racik-resep`, isi `bahan_dasar` dengan `sesi.bahanDasarDipakai`.

## 2026-12-07, Claude Code, review layar polos M4

- Dari Matthew: catatan uji tidak menyimpan nama bahan. A10 dan C5 sudah disamakan. Di `supabase/0001_awal.sql` hanya komentarnya yang berubah, jadi tidak perlu dijalankan ulang.
- Dicek di Supabase sungguhan:
  - Satu baris `sesi_racik` ditulis lewat fungsi aplikasi dengan akun uji B. Semua 20 kolom tersimpan benar, dan `ditolak` tanpa nama bahan.
  - `hapusDataSaya` dengan akun B menghapus semua baris B di tiga tabel. Data A tetap sama, tetapi A hanya punya baris profil. Untuk `riwayat` dan `sesi_racik`, buktinya tetap dari cek-rls sebelumnya (B tidak bisa menghapus milik A).
  - Akun B sekarang kosong, jadi masuk dengan B akan membuka Profil awal.
- Review layar (Gemini): alurnya sesuai PRD. Yang diperbaiki:
  - Meninggalkan Layar 1 saat foto dikenali: jawaban yang terlambat bisa menimpa daftar yang sudah diketik dan memindahkan halaman. Sekarang dibatalkan.
  - Catatan uji sesi kedua: `mulai_pada` terisi saat tombol ditekan, bukan saat Layar 1 dibuka, jadi waktu memotret tidak terhitung. Setelah profil disimpan, masak berikutnya juga menimpa baris sesi lama. Keduanya sudah benar sekarang (C5).
  - Risiko dari catatan sebelumnya ditutup: kalau orang lain masuk di tab yang sama, bahan dan resep pengguna lama dibuang. Pengguna yang sama tetap bisa melanjutkan.
  - Profil awal tidak lagi menampilkan formulir kosong kalau profil gagal dibaca, karena menyimpannya bisa menghapus pantangan.
  - "Mulai racik baru" dan "Racik lagi" sempat menampilkan pesan salah seperti "Resep tidak ditemukan". Memuat ulang Layar 2 sempat menampilkan daftar kosong.
  - Teks Layar 1 "Foto tidak disimpan" diganti, karena Google ikut memproses foto.
  - Kecil: pesan "Profil tersimpan" hilang saat profil pertama disimpan di tab Profil, bahan dasar lama muncul setelah tombol kembali browser, jumlah di Riwayat, dan label tombol untuk pembaca layar.
- Dicoba di browser lebar 360 px dengan data contoh dan Supabase tiruan di laptop: seluruh alur, muat ulang, tombol kembali, ketuk dua kali, ganti pengguna, hapus data, dan Keluar. Tidak ada geser ke samping di Layar 1, 2, dan 3.
- Hasil: 207 tes, build, dan lint lolos. Tidak ada panggilan Gemini sungguhan.
- Gagal atau diblokir: tidak ada.
- Belum yakin:
  - Tahap "Mengecek alat dan pantangan" muncul setelah 2,5 detik, bukan dari kabar server.
  - Pesan "Foto ini tidak bisa dibaca" hilang begitu Layar 2 terbuka, jadi bisa terlewat kalau foto lain berhasil.
  - Sesi yang ditinggal sebelum resep tampil lalu dilanjutkan lama kemudian memakai `mulai_pada` yang lama. Abaikan baris yang waktunya tidak wajar.
  - Di `npm run dev`, "Cari menu" bisa memanggil API dua kali (React Strict Mode). Di situs yang sudah di-deploy tidak.
- File yang diubah: `PRD.md` (A10, C2, C4, C5), `supabase/0001_awal.sql` (komentar), `app/(aplikasi)/`, `komponen/`, `lib/klien/`, `tes/klien/`, `tugas/CATATAN.md`. `tugas/m4-layar-polos.md` ikut di-commit tanpa diubah.

**Daftar uji HP untuk Matthew** (https://racikos.vercel.app, di Chrome Android dan Safari iPhone; memakai kuota Gemini sungguhan)

1. [ ] Masuk dengan akun B. Profil awal terbuka; isi alat dan satu pantangan, lalu simpan.
2. [ ] "Ambil foto": kamera belakang terbuka, dan foto tidak terbalik atau hilang setelah kembali ke Racikos.
3. [ ] "Pilih dari galeri": pilih 5 foto sekaligus, di Android termasuk satu HEIC kalau ada. Lalu "Kenali bahan".
4. [ ] Layar 2: "Cari menu" mati sampai semua "Benar?" dijawab. Tambah dan hapus satu bahan.
5. [ ] Layar 3: setiap kartu berlabel "dibuat AI" dan tidak perlu digeser ke samping. Muat ulang halaman: resepnya tetap sama.
6. [ ] Layar 4: "Selesai masak", beri rating, lalu cek Riwayat hanya berisi satu baris untuk masakan itu.
7. [ ] Tombol kembali browser dari Layar 4 sampai Layar 1 berjalan wajar.
8. [ ] Perbesar huruf browser: semua tombol dan teks masih terbaca.
9. [ ] Keluar, lalu masuk dengan akun A di tab yang sama: bahan dan resep B tidak terlihat.
10. [ ] Di Supabase, baris terbaru `sesi_racik` terisi dan tidak memuat nama bahan. Terakhir, coba "Hapus data saya" dengan akun B saja.

- Saat review ini berjalan, arah desain baru ditulis di `PRD.md` (A6, A7, C6, D1, D3, D6), `AGENTS.md`, dan `PRODUCT.md` oleh sesi perencanaan. Isinya tidak saya ubah, dan ikut di-commit atas permintaan Matthew.
- Navigasi bawah sekarang berurutan Riwayat, Racik, Profil (C6.4). Tombol kamera besar untuk Racik dibuat saat desain.
- Untuk agen berikutnya: saat desain (M4), ikuti arah itu. Ganti markup di `komponen/` dan CSS-nya; logikanya di `lib/klien/use-*.ts`.


### 2026-12-07 — Gemini (Antigravity) — M4: Implementasi desain kandidat-4 ke aplikasi

- Dibangun:
  - Menulis `DESIGN.md` dari arah `kandidat-4` yang disetujui Matthew (`#D64800` solid di atas `#FFFDF9`/`#FFFFFF`, tinta `#161412`, Figtree, tanpa kotak oranye pudar, tanpa pil di sekitar status, mengikuti landing Figtree bold `kandidat-4`).
  - Menaruh semua token desain di `app/globals.css`, memuat `Figtree` lewat `next/font/google` di `app/layout.tsx`, dan mengubah deskripsi halaman menjadi "Resep satu porsi dari bahan yang kamu punya."
  - Membangun aset SVG solid bersama di `komponen/ilustrasi.tsx` (15 bahan + gambar netral untuk bahan tidak dikenal, 6 alat masak, ilustrasi dapur landing, piring viewfinder, wajan tunggu, logo Racikos), ikon kontrol di `komponen/ikon.tsx`, lembar bawah aman tekan lama di `komponen/lembar-bawah.tsx` + `komponen/lembar-bawah.module.css`, dan CSS Module terpadu di `komponen/tampilan.module.css`. Menghapus `komponen/layar-polos.module.css`.
  - Mengganti markup dan CSS seluruh layar publik (`app/page.tsx`, `app/masuk/page.tsx`, `app/masuk/formulir-akun.tsx`, `app/privasi/page.tsx`) dan layar kerja (`app/(aplikasi)/layout.tsx`, `app/(aplikasi)/profil-awal/page.tsx`, `app/(aplikasi)/racik/*`, `komponen/navigasi-bawah.tsx`, `komponen/tombol-keluar.tsx`, `komponen/formulir-profil.tsx`, `komponen/layar-profil.tsx`, `komponen/layar-foto.tsx`, `komponen/layar-cek-bahan.tsx`, `komponen/layar-pilihan.tsx`, `komponen/layar-detail-resep.tsx`, `komponen/layar-riwayat.tsx`) dengan mempertahankan hook, data asli, dan semua keadaan PRD C6.6. Pada lebar laptop, layar kerja tetap satu kolom terbaca tanpa bingkai HP atau bilah pratinjau.
  - Perbaikan yang ikut dikerjakan:
    - Tekan lama Layar 2: `LembarBawah` hanya menutup saat klik latar kalau `pointerdown` juga dimulai di latar, ditambah pelindung klik semu setelah long press (`pointerdown`/`keydown` baru langsung membuka klik normal) sehingga lembar tetap terbuka saat jari diangkat dan ketuk biasa serta keyboard tetap bekerja.
    - Tambah bahan duplikat di Layar 2: `validasiTambahBahan` (`lib/klien/label.ts`) dan `reducerSesiRacik` (`lib/klien/sesi-racik.tsx`) menolak bahan yang sudah ada tanpa membedakan kapital dan spasi berlebih, dengan pesan seperti "Telur sudah ada di daftar."
    - Bahan yang sudah ada di daftar utama Layar 2 disembunyikan dari daftar "Bahan dasar yang biasa kamu punya" (`saringBahanDasarTampil`).
    - Baris bertanda "Hampir busuk?" (saran AI yang belum dikonfirmasi, dilacak lewat field opsional `busuk_butuh_cek` di `ItemBahanCek`) membuka lembar dengan tiga pilihan: "Ya, hampir busuk" (mengonfirmasi tanpa menambah `tandaBusukDiubah`), "Hapus tanda", dan "Hapus".
    - Layar tunggu (`Proses`) hanya menampilkan teks `tahap` aktif dari hook bersama pemutar oranye, tanpa centang tahap selesai.
    - Navigasi bawah menyembunyikan tombol kamera tengah di Layar 1 (`/racik`), dan menampilkannya di layar kerja lain (tetap tersembunyi di `/profil-awal`).
    - Menghapus kata "kos" dan "anak kos" dari seluruh teks pengguna, `alt`, `aria-label`, dan metadata (tetap mempertahankan nama `Racikos`), menghapus kalimat "11 dari 11 anak kos" dan sumbernya dari landing, serta memakai frasa jujur PRD C6.4 ("Mengecek alat dan pantangan", "sampai tiga resep", "Resep dibuat AI, lalu dicek dengan aturan alat dan pantangan.").
  - Menambah tes unit di `tes/klien/label.test.ts`, `tes/klien/sesi-racik.test.ts`, dan `tes/klien/layar-polos.test.ts`.
- Yang dicek:
  - Audit pencarian teks di `app/` (selain `app/api/`), `komponen/`, dan `lib/klien/`: tidak ada kata "kos" di teks pengguna (hanya `Racikos` dan `kosong`), tidak ada em dash (`—`), tidak ada frasa terlarang.
  - `npm.cmd run lint`: lolos (0 error, 0 warning).
  - `npm.cmd test`: 21 file, 210 tes lolos.
  - `npm.cmd run build`: lolos (Next.js 16.5.0 + TypeScript + 15 rute). Pengunduhan font Figtree Google Fonts di `next build` pertama sempat membutuhkan jaringan di luar sandbox; setelah tersimpan di cache, build berjalan bersih di dalam sandbox.
  - Pemeriksaan visual di headless Chrome terhadap build produksi (`next start`) untuk semua layar publik tanpa login (`/`, `/masuk`, `/masuk?mode=daftar`, `/privasi`, termasuk keadaan galat validasi di `/masuk`) pada lebar 360 px, lebar laptop 1280 px, dan teks browser besar 150% (body 24 px): Figtree termuat, `overflowX = 0` di semua ukuran, tidak ada kata "kos" atau em dash. Juga memastikan `/racik` mengarah 307 ke `/masuk` saat belum masuk.
- Gagal atau tidak bisa dicek:
  - Halaman di balik login (`/profil-awal`, `/profil`, `/racik`, `/racik/cek`, `/racik/pilihan`, `/racik/[nomor]`, `/riwayat`) tidak dibuka langsung di browser karena butuh sesi masuk akun; menunggu Matthew masuk sendiri di browser untuk cek visual dan interaksi nyata (terutama tekan lama di Chrome Android dan Safari iPhone, kamera/galeri, serta alur lengkap).
  - Tidak ada panggilan Gemini sungguhan dan tidak membuka `.env.local`.
- Belum yakin:
  - Rasakan langsung perilaku tekan lama (`450 ms`) dan pelindung klik semu di Safari iPhone dan Chrome Android fisik, terutama kalau jari menekan baris dekat bawah layar lalu diangkat di atas tombol lembar bawah.
  - Jarak tempel `.barCtaBawah` di atas navigasi bawah pada layar iPhone ber-home indicator (`env(safe-area-inset-bottom)`) perlu dilihat langsung saat Matthew masuk.
- File yang diubah: `DESIGN.md`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `app/landing.module.css`, `app/masuk/page.tsx`, `app/masuk/formulir-akun.tsx`, `app/masuk/masuk.module.css`, `app/privasi/page.tsx`, `app/privasi/privasi.module.css`, `app/(aplikasi)/layout.tsx`, `app/(aplikasi)/profil-awal/page.tsx`, `app/(aplikasi)/racik/page.tsx`, `app/(aplikasi)/racik/cek/page.tsx`, `app/(aplikasi)/racik/pilihan/page.tsx`, `app/(aplikasi)/racik/[nomor]/page.tsx`, `komponen/ilustrasi.tsx`, `komponen/ikon.tsx`, `komponen/lembar-bawah.tsx`, `komponen/lembar-bawah.module.css`, `komponen/tampilan.module.css`, `komponen/navigasi-bawah.tsx`, `komponen/tombol-keluar.tsx`, `komponen/formulir-profil.tsx`, `komponen/layar-profil.tsx`, `komponen/layar-foto.tsx`, `komponen/layar-cek-bahan.tsx`, `komponen/layar-pilihan.tsx`, `komponen/layar-detail-resep.tsx`, `komponen/layar-riwayat.tsx`, `komponen/layar-polos.module.css` (dihapus), `lib/klien/label.ts`, `lib/klien/sesi-racik.tsx`, `lib/klien/use-layar-cek-bahan.ts`, `tes/klien/label.test.ts`, `tes/klien/sesi-racik.test.ts`, `tes/klien/layar-polos.test.ts`, `tugas/CATATAN.md`.

### 2026-12-08, Claude (sesi perencanaan): resep pindah ke Groq

- `/api/racik-resep` memakai `lib/groq.ts` (`openai/gpt-oss-20b`, cadangan `openai/gpt-oss-120b`). `/api/kenali-bahan` tetap memakai Gemini.
- Alasan: Gemini pernah memberi menu cone es krim ditambah gula. Instruksi lama juga memaksa selalu 3 resep, jadi sekarang AI boleh mengirim kurang dari 3 dan hanya diminta menambah sekali.
- Uji Groq sungguhan: dengan instruksi saja, 20B memberi "Es Krim Cone dengan Sambal Kecap" dan 120B "Cone Es Krim Goreng Manis". Setelah AI wajib mengisi `penilaian_bahan` dan kode membuang resep di luar daftar itu, cone es krim saja menghasilkan 0 resep. Satu permintaan ke 20B sekitar 1 sampai 6 detik.
- Butuh `GROQ_API_KEY` di Vercel dan `.env.local`. Tanpa kunci itu, resep gagal dengan GALAT_SERVER.
- Pemberitahuan privasi menyebut Groq.

### 2026-12-08, Claude (sesi perencanaan): penilai menu dan pilihan masakan

- GPT-OSS 120B menulis resep (20B cadangan), lalu Gemini memberi skor 1 sampai 5 untuk kombinasi bahannya; di bawah 4 dibuang. Uji 10 menu sekali panggil: 3 menu aneh bernilai 1 atau 2, 7 menu wajar bernilai 4 atau 5. Roti kecap manis pernah lolos dengan skor 3, jadi batasnya dinaikkan ke 4.
- Layar 2 punya pilihan masakan; database tidak berubah.
- Akun dan data pengguna tetap disimpan, tanpa tanggal penghapusan (Matthew). `/privasi` sudah disesuaikan.


### 2026-12-08 — Gemini (Antigravity) — Isian "Lainnya" untuk alat masak dan pantangan

- Dibangun:
  - Mencatat SQL migrasi di `supabase/0003_lainnya.sql` (`alat_lain` dan `pantangan_lain` `text[] not null default '{}'`), tidak dijalankan.
  - Memperbarui skema `Profil`, `AlatResep` (`"lainnya"` hanya untuk alat di resep, bukan di profil), `ResepAI`, dan `ResepTampil` (`alat_lain_dipakai`, `pantangan_lain_dicek` default `[]`) di `lib/kontrak.ts`. Profil lama tanpa dua kolom baru tetap terbaca, batas maksimal 3 isi per kolom, dan profil sah bila `alat.length + alat_lain.length >= 1`.
  - Membaca dan menyimpan `alat_lain` dan `pantangan_lain` dari database di `app/api/racik-resep/route.ts`, `lib/klien/data-akun.ts`, `app/(aplikasi)/profil-awal/page.tsx`, `app/(aplikasi)/racik/page.tsx`, dan `app/(aplikasi)/racik/cek/page.tsx`. "Hapus data saya" tetap menghapus seluruh baris `profil` sehingga kedua kolom ikut terhapus.
  - Penulis resep (`lib/inti/instruksi.ts`, `lib/inti/racik-resep.ts`): `alat_lain` dan `pantangan_lain` dikirim lewat blok JSON data pengguna (`isi`), tidak dicampur ke teks instruksi; nilai `"lainnya"` hanya ditawarkan di skema resep saat `alat_lain` tidak kosong.
  - Pemeriksa aturan pasti (`lib/inti/pemeriksa.ts`, `lib/inti/pengurut.ts`): larangan oven dilonggarkan hanya jika oven ada di `alat_lain`; `"lainnya"` di resep hanya sah bila `alat_lain` tidak kosong dan alatnya disebut di langkah; `pantangan_lain` dicek dengan `temukanKata` di nama menu, bahan, dan langkah; `urutkanResep` mengisi `alat_lain_dipakai` dan `pantangan_lain_dicek`.
  - Penilai Gemini (`lib/inti/nilai-menu.ts`): tetap satu panggilan AI, mengirim `alat`, `alat_lain`, `pantangan`, dan `pantangan_lain`, meminta `langgar_pantangan` dan `alat_tidak_ada` (boolean) per resep. Bila salah satu `true` atau skor < 4, resep dibuang. Bila `pantangan_lain` terisi dan penilai gagal/lambat/tidak menilai resep, resep itu tidak ditampilkan dan bila tidak ada resep lolos karena penilai gagal membalas `AI_GAGAL`. Bila `pantangan_lain` kosong, perilaku saat penilai gagal tetap seperti sebelumnya.
  - Tampilan Profil (`komponen/formulir-profil.tsx`, `lib/klien/use-formulir-profil.ts`, `komponen/layar-profil.tsx`, `komponen/ilustrasi.tsx`, `komponen/tampilan.module.css`), Layar 3 & 4 (`komponen/layar-pilihan.tsx`, `komponen/layar-detail-resep.tsx`, `lib/klien/label.ts`), dan `/privasi` (`app/privasi/page.tsx` menyebut alat masak dan pantangan juga dikirim ke Gemini saat menilai resep).
  - Memperbarui `PRD.md` (A8, A10, B3.4, B4, C3.2, C3.3, C3.7, C3.8) dan menambah tes di `tes/kontrak.test.ts`, `tes/inti/pemeriksa.test.ts`, `tes/inti/nilai-menu.test.ts`, `tes/inti/racik-resep.test.ts`, `tes/api/racik-resep.test.ts`, `tes/klien/data-akun.test.ts`, `tes/klien/label.test.ts`, dan `tes/klien/layar-polos.test.ts`.
- Yang dicek:
  - `npm.cmd run lint`: lolos (0 error, 0 warning).
  - `npm.cmd test`: 23 file, 231 tes lolos.
  - `npx.cmd tsc --noEmit`: lolos (0 error).
  - `npm.cmd run build`: lolos (15 rute, TypeScript bersih; build dijalankan dengan akses jaringan untuk mengambil font Figtree).
- Belum yakin:
  - Di `komponen/formulir-profil.tsx`, mematikan tombol/centang "Lainnya" langsung mengosongkan daftar `alat_lain` / `pantangan_lain` di state formulir; cek apakah perilaku itu yang diinginkan atau lebih baik menyimpan sementara di state sampai tombol Simpan ditekan.
  - Di `komponen/formulir-profil.tsx`, kartu "Lainnya" menjadi kartu ke-7 pada grid 3 kolom (`gridAlat`), sehingga tampil sendiri di baris ke-3. Perlu dilihat langsung di layar 360 px saat login.
  - Pencocokan `alatLainDiLangkah` memakai `memuatKata(sederhanakan(teks), namaAlat)` yang bergantung pada AI menyebut nama alat yang mirip (mis. "oven" di langkah); bila pengguna menulis frasa panjang atau singkatan tidak biasa (mis. "otang"), AI mungkin menulis "oven tangkring" dan ditolak aturan `"alat: Lainnya"`.
  - Belum diuji dengan panggilan Groq/Gemini sungguhan dan belum dicek visual di browser untuk halaman di balik login.
- File yang diubah: `supabase/0003_lainnya.sql`, `lib/kontrak.ts`, `lib/inti/pemeriksa.ts`, `lib/inti/instruksi.ts`, `lib/inti/nilai-menu.ts`, `lib/inti/racik-resep.ts`, `lib/inti/pengurut.ts`, `app/api/racik-resep/route.ts`, `lib/klien/data-akun.ts`, `lib/klien/label.ts`, `lib/klien/use-formulir-profil.ts`, `komponen/ilustrasi.tsx`, `komponen/formulir-profil.tsx`, `komponen/layar-profil.tsx`, `komponen/layar-pilihan.tsx`, `komponen/layar-detail-resep.tsx`, `komponen/tampilan.module.css`, `app/(aplikasi)/profil-awal/page.tsx`, `app/(aplikasi)/racik/page.tsx`, `app/(aplikasi)/racik/cek/page.tsx`, `app/privasi/page.tsx`, `PRD.md`, `tugas/CATATAN.md`, `tes/kontrak.test.ts`, `tes/inti/pemeriksa.test.ts`, `tes/inti/nilai-menu.test.ts`, `tes/inti/racik-resep.test.ts`, `tes/api/racik-resep.test.ts`, `tes/klien/data-akun.test.ts`, `tes/klien/label.test.ts`, `tes/klien/layar-polos.test.ts`.
- Review Claude (2026-12-08): isian Lainnya yang belum ditekan Tambah ikut tersimpan; "wajan" atau "kompor portable" di alat_lain dihitung sebagai alat yang dimiliki. 232 tes lolos. Panggilan AI sungguhan dan tampilan setelah login belum dicoba.


### 2026-12-09, Gemini (Antigravity), tiga kondisi bahan (segar, kurang_segar, busuk)

- Dibuat:
  - Mengganti `tampak_hampir_busuk` (boolean) menjadi `kondisi: "segar" | "kurang_segar" | "busuk"` (`KondisiBahan`) di `lib/kontrak.ts` (`BahanDikenali`) dan `lib/inti/kenali-bahan.ts` (`SkemaKenaliAI`). Saat menggabungkan salinan bahan yang sama di `rapikanDaftarBahan`, diambil kondisi terburuk (`busuk` > `kurang_segar` > `segar`).
  - Memperbarui `lib/inti/instruksi.ts`: aturan terpisah untuk `segar`, `kurang_segar`, dan `busuk` (termasuk memilih `busuk` bila ragu untuk daging, ayam, atau ikan), serta memperjelas instruksi resep bahwa `hampir_busuk: true` adalah bahan kurang segar yang masih aman dimasak dan tidak pernah menyarankan memasak bahan busuk. Menambah catatan kejelasan di `lib/inti/pengurut.ts`.
  - Memperbarui `lib/klien/sesi-racik.tsx`, `lib/klien/label.ts`, `lib/klien/use-layar-cek-bahan.ts`, `komponen/layar-cek-bahan.tsx`, `komponen/lembar-bawah.tsx`, `komponen/lembar-bawah.module.css`, `komponen/tampilan.module.css`, dan `app/page.tsx`: `kurang_segar` tetap memakai alur prioritas resep dengan label `"Kurang segar, pakai duluan"`, sedangkan `busuk` tampil dengan peringatan merah `"Busuk: buang, jangan dimakan"`, tidak pernah masuk `ambilBahanFinal` (tidak bisa dipilih untuk resep), dan pengguna bisa membatalkannya lewat lembar bawah bila AI salah (`"Masih segar (AI salah)"` atau `"Kurang segar, masih aman"`).
  - Menyesuaikan `contoh/kenali-bahan.json`, `skrip/uji-foto.ts` (kolom CSV `kondisi`, `kurang_segar_benar`, `busuk_benar` serta `--nilai`), `skrip/uji-api.ts` (menyaring bahan `busuk` sebelum memanggil `/api/racik-resep`), `PRD.md`, dan 6 file tes (`tes/inti/kenali-bahan.test.ts`, `tes/api/kenali-bahan.test.ts`, `tes/skrip/uji-foto.test.ts`, `tes/klien/sesi-racik.test.ts`, `tes/klien/label.test.ts`, `tes/klien/layar-polos.test.ts`).
- Hasil cek:
  - `npm.cmd test`: 23 file, 232 tes lolos.
  - `npm.cmd run lint`: lolos (0 error, 0 warning).
  - `npx.cmd tsc --noEmit`: lolos (0 error).
  - Uji ulang 5 foto (`C:\Racikos-Codex\foto-uji\hasil-uji-busuk-2.csv`, model `gemini-3.5-flash-lite`): 02 Ayam Busuk (`busuk`) dan 04 Tomat Busuk (`busuk`) tepat; 01 Labu Kuning Busuk (`kurang_segar`) dan 03 Sapi Busuk (`kurang_segar`) masih kurang ketat; 05 Selada layu (`segar`) belum tertandai `kurang_segar`.
- Gagal atau diblokir: panggilan pertama `uji-foto` sempat gagal sementara di foto ke-5 (`AI gagal memproses permintaan`), lalu dilanjutkan dan selesai pada percobaan kedua.
- Belum yakin: akurasi `gemini-3.5-flash-lite` untuk membedakan `busuk` vs `kurang_segar` pada foto daging sapi busuk, labu busuk, dan selada layu baru 2/5 tepat; perlu dipertimbangkan apakah prompt atau model pengenalan foto perlu disesuaikan lagi.
- File yang diubah: `lib/kontrak.ts`, `lib/inti/kenali-bahan.ts`, `lib/inti/instruksi.ts`, `lib/inti/pengurut.ts`, `lib/klien/sesi-racik.tsx`, `lib/klien/label.ts`, `lib/klien/use-layar-cek-bahan.ts`, `komponen/layar-cek-bahan.tsx`, `komponen/lembar-bawah.tsx`, `komponen/lembar-bawah.module.css`, `komponen/tampilan.module.css`, `app/page.tsx`, `contoh/kenali-bahan.json`, `skrip/uji-foto.ts`, `skrip/uji-api.ts`, `PRD.md`, `tes/inti/kenali-bahan.test.ts`, `tes/api/kenali-bahan.test.ts`, `tes/skrip/uji-foto.test.ts`, `tes/klien/sesi-racik.test.ts`, `tes/klien/label.test.ts`, `tes/klien/layar-polos.test.ts`, `tugas/CATATAN.md`.

- Lanjutan (2026-12-09): menambahkan aturan pasti di `rapikanDaftarBahan` (`lib/inti/kenali-bahan.ts`) yang menaikkan bahan hewani (memakai 19 kata `bahan_hewani` dari `data/aturan-bahan.json`, pencocokan kata utuh agar `bayam` tidak kena `ayam`) dengan kondisi `kurang_segar` menjadi `busuk`. Diteruskan dari `app/api/kenali-bahan/route.ts` dan `skrip/uji-foto.ts`, serta dicatat di `PRD.md` B3.3. Tes unit baru ditambahkan di `tes/inti/kenali-bahan.test.ts` (23 file, 233 tes lolos; lint dan `tsc --noEmit` lolos). Uji ulang `hasil-uji-busuk-3.csv`: 4 dari 5 tepat (`02. Ayam Busuk`, `03. Sapi Busuk`, `04. Tomat Busuk` = `busuk`; `05. Selada` = `kurang_segar`; tinggal `01. Labu Kuning Busuk` yang masih dikenali `melon` `kurang_segar`).
- Lanjutan UI Layar 2 (2026-12-09): menambahkan satu pop-up gabungan memakai `LembarBawah` (`bisaTutup={false}`) untuk semua bahan `kurang_segar` (`"<Nama> terlihat kurang segar."` dengan `"Pakai duluan"` / `"Buang"`) dan `busuk` (`"<Nama> terlihat busuk. Jangan dimakan."` dengan tombol utama merah `"Buang"` dan tautan `"Masih segar, AI salah"`), serta memblokir `"Cari menu"` di `cekBolehCariMenu` sampai semua bahan di pop-up dipilih. Tes ditambahkan di `tes/klien/sesi-racik.test.ts`, `tes/klien/label.test.ts`, dan `tes/klien/layar-polos.test.ts` (23 file, 233 tes lolos; lint dan `tsc --noEmit` lolos).
