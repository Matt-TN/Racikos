# M4 Logika Klien (Non-Visual)

Tanggal: 7 Desember 2026  
Alat: Gemini (Antigravity)

## Yang Dibangun

Lima modul logika klien di `lib/klien/` dan lima berkas tes offline di `tes/klien/` (tanpa halaman, komponen UI, CSS, atau panggilan internet/Supabase/Gemini nyata):

1. **`lib/klien/api.ts`** (+ `tes/klien/api.test.ts`):
   - `panggilKenaliBahan` (`POST /api/kenali-bahan`) dan `panggilRacikResep` (`POST /api/racik-resep`) dengan `credentials: "same-origin"`.
   - Validasi masukan (`PermintaanKenali`, `PermintaanRacik`) dan jawaban (`JawabanKenali`, `JawabanRacik`, `Galat`) memakai skema `lib/kontrak.ts`.
   - Batas tunggu 90 detik (`BATAS_TUNGGU_API_MS = 90_000`) via `AbortController` dan pembersihan timer di `finally`.
   - Mengembalikan `GalatApi` dengan kode jelas dan pesan bahasa Indonesia tanpa em dash (termasuk `WAKTU_HABIS`, `TIDAK_ADA_INTERNET`, `JAWABAN_RUSAK`, serta kode galat server dari kontrak).
   - Saat `NEXT_PUBLIC_MODE_CONTOH=1` (atau `opsi.modeContoh === true`), langsung mengembalikan data tervalidasi dari `contoh/kenali-bahan.json` dan `contoh/racik-resep.json` tanpa memanggil `fetch`.

2. **`lib/klien/gambar.ts`** (+ `tes/klien/gambar.test.ts`):
   - `hitungUkuranBaru`, `ekstrakBase64DataUrl`, `hitungTotalBase64Byte`, `lepasPratinjauFoto`, `perkecilFotoKeBase64`, dan `siapkanFotoUntukApi`.
   - Memperkecil foto ke sisi terpanjang `1280` px dan mengonversi ke JPEG kualitas `0.7` (`createImageBitmap(..., { imageOrientation: "from-image" })` dengan cadangan `HTMLImageElement`, latar putih untuk gambar transparan).
   - Melepas memori di blok `finally` (`bitmap.close()`, `URL.revokeObjectURL`, dan mengosongkan `canvas.width = 0; canvas.height = 0`).
   - Menjaga total base64 di bawah 4 MB (`BATAS_TOTAL_BASE64_BYTE`) dengan penurunan kualitas/ukuran bertahap (`1280/0.7 -> 1280/0.55 -> 960/0.5 -> 800/0.4`); jika masih melebihi batas, menandai `melebihiBatas: true` beserta pesan Indonesia.
   - Melaporkan foto yang tidak terbaca (misalnya HEIC di sebagian HP) ke `gagal` dengan pesan `"Foto ini tidak bisa dibaca. Coba ambil foto dengan kamera."` sambil tetap memproses foto yang terbaca.

3. **`lib/klien/sesi-racik.tsx`** (+ `tes/klien/sesi-racik.test.ts`):
   - React Context (`ProviderSesiRacik`, `useSesiRacik`) berbasis `useSyncExternalStore` + `buatTokoSesiRacik` agar aman terhadap SSR/hidrasi dan mudah dites offline.
   - Menyimpan status satu sesi racik (`sesiId`, `jalur`, `bahanCek`, hitungan perubahan untuk `sesi_racik`, `bahanDasarDipakai`, `hasilRacik`, `riwayatIdPerResep` yang idempoten) ke `sessionStorage` (`racikos_sesi_racik_v1`), tidak pernah `localStorage`.
   - `salinTanpaFoto` menyalin hanya field resmi sehingga foto tidak pernah masuk ke `sessionStorage`.
   - Nama bahan yang ditambah lewat reducer divalidasi dengan `NamaBahan` dari `lib/kontrak.ts`.

4. **`lib/klien/catatan-uji.ts`** (+ `tes/klien/catatan-uji.test.ts`):
   - `buatIdSesi`, `simpanCatatanSesi`, dan helper per langkah sesuai PRD C5 (`catatMulaiSesi`, `catatJalurFoto`, `catatJalurKetik`, `catatDaftarTampil`, `catatCariMenu`, `catatResepTampil`, `catatResepDipilih`, `catatSelesaiMasak`).
   - Memakai `buatKlienBrowser()` dari `lib/supabase/browser.ts` (bisa diganti klien palsu saat tes) dan `upsert` ke tabel `sesi_racik` dengan `onConflict: "id"`.
   - Menyaring payload ke kolom resmi `sesi_racik` saja (tanpa foto, nama bahan, atau teks bebas).
   - Menangkap semua galat dan mengembalikan `boolean` (`false` saat gagal) agar tidak pernah mengganggu alur pengguna.

5. **`lib/klien/data-akun.ts`** (+ `tes/klien/data-akun.test.ts`):
   - `BAHAN_DASAR_BAWAAN`, `bacaProfil`, `simpanProfil`, `bacaRiwayat`, dan `tambahRiwayat` memakai `buatKlienBrowser()` (dengan injeksi klien palsu untuk tes).
   - `simpanProfil` memvalidasi `Profil` (wajib minimal 1 alat masak) sebelum `upsert` ke tabel `profil`.
   - `bacaRiwayat` mengambil baris terbaru di atas (`dimasak_pada` descending) dan melewati baris yang rusak.
   - `tambahRiwayat` memvalidasi masukan (`SkemaMasukanRiwayat`) dan menganggap galat kunci duplikat Postgres (`error.code === "23505"`) sebagai `{ status: "sudah_tersimpan" }` agar ketukan ganda aman.

## Hasil Pengujian & Pengecekan

Semua pengecekan dijalankan offline tanpa mengubah berkas lain:

- **Vitest (tes sendiri):**
  `npx.cmd vitest run tes/klien/api.test.ts tes/klien/gambar.test.ts tes/klien/sesi-racik.test.ts tes/klien/catatan-uji.test.ts tes/klien/data-akun.test.ts`
  - Hasil: **5/5 berkas lulus, 32/32 tes lulus** (382 ms).
- **ESLint (10 berkas sendiri):**
  `npx.cmd eslint lib/klien/api.ts lib/klien/gambar.ts lib/klien/sesi-racik.tsx lib/klien/catatan-uji.ts lib/klien/data-akun.ts tes/klien/api.test.ts tes/klien/gambar.test.ts tes/klien/sesi-racik.test.ts tes/klien/catatan-uji.test.ts tes/klien/data-akun.test.ts`
  - Hasil: **0 galat, 0 peringatan**.
- **TypeScript (`npx.cmd tsc --noEmit`):**
  - Hasil: **0 galat** (baik di berkas baru maupun di berkas lain di repo).

## Hal yang Belum Pasti / Perlu Dicek Saat Integrasi

1. **`simpanProfil` (`upsert` tanpa `user_id` eksplisit):** `data-akun.ts` melakukan `.upsert({ alat, pantangan, bahan_dasar, diubah_pada }, { onConflict: "user_id" })` dengan mengandalkan `DEFAULT auth.uid()` pada tabel `profil` di `supabase/0001_awal.sql`. Secara SQL PostgreSQL, `DEFAULT` dievaluasi sebelum `ON CONFLICT (user_id)`, tetapi tetap perlu diverifikasi sekali saat uji nyata ke Supabase. Jika PostgREST menolak atau butuh `user_id` eksplisit, kita bisa mengambil `user.id` lewat `supabase.auth.getUser()` sebelum `upsert`.
2. **Orientasi EXIF & HEIC di HP nyata:** `lib/klien/gambar.ts` sudah memakai `createImageBitmap(..., { imageOrientation: "from-image" })` dengan fallback `HTMLImageElement` dan mengosongkan dimensi canvas di `finally`, tetapi pengujian di Node memakai mock canvas. Perilaku nyata (terutama memori Safari iPhone dan HEIC Android) perlu diuji saat halaman foto sudah terpasang di preview Vercel.
3. **`ProviderSesiRacik` saat hidrasi awal di browser:** `useSyncExternalStore` memakai snapshot server tetap (`SESI_SERVER_KOSONG`) agar tidak menimbulkan galat hidrasi Next.js, lalu beralih ke isi `sessionStorage` saat terpasang di browser. Saat layar dibuat di tahap UI nanti, pastikan efek yang membaca `sesi.sesiId` tidak mengirim `catatMulaiSesi` memakai ID placeholder sebelum klien terpasang (misalnya lewat event klik tombol "Mulai racik" yang memanggil `mulaiSesiBaru()`).
4. **Pemakaian `bahan_dasar` vs `bahan_dasar_dipakai`:** Di `lib/kontrak.ts`, field pada `PermintaanRacik` bernama `bahan_dasar`, sedangkan di state `sesi-racik.tsx` dinamai `bahanDasarDipakai` (mengikuti istilah layar cek bahan). Saat halaman cek bahan memanggil `panggilRacikResep`, cukup petakan `bahan_dasar: sesi.bahanDasarDipakai`.

## Berkas yang Dibuat

- `lib/klien/api.ts`
- `lib/klien/gambar.ts`
- `lib/klien/sesi-racik.tsx`
- `lib/klien/catatan-uji.ts`
- `lib/klien/data-akun.ts`
- `tes/klien/api.test.ts`
- `tes/klien/gambar.test.ts`
- `tes/klien/sesi-racik.test.ts`
- `tes/klien/catatan-uji.test.ts`
- `tes/klien/data-akun.test.ts`
- `tugas/m4-logika.md`
