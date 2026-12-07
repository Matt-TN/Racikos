# M4 Layar Polos (C3.3 sampai C3.10 dan Navigasi Bawah)

Tanggal: 7 Desember 2026  
Alat: Gemini (Antigravity)

## Yang Dibangun

Seluruh layar kerja dari PRD C3.3 sampai C3.10 ditambah navigasi bawah dibangun polos (HTML semantik, kontrol web standar, dan CSS minimal hanya untuk tata letak 360 px satu kolom, teks 1rem / 16 px, dan area sentuh 3rem / 48 px tanpa warna tema, font khusus, gradasi, tombol pil, atau ilustrasi). Logika setiap layar dipisah ke hook/fungsi di `lib/klien/` dan markup presentasional dipisah di `komponen/` supaya tampilan mudah diganti saat `DESIGN.md` jadi.

### Pemisahan Logika dan Markup

1. **Helper bersama (`lib/klien/`):**
   - `lib/klien/label.ts`: label tetap A9 (`DAFTAR_ALAT`, `DAFTAR_PANTANGAN`, `LABEL_RATING`), fungsi syarat "Cari menu" (`cekBolehCariMenu` sesuai C3.5 dan catatan `CATATAN.md`: wajib semua "Benar?" sudah dicek dan minimal 1 bahan selain bahan dasar, maks 40 bahan), validasi input bahan (`validasiTambahBahan` memakai `NamaBahan`), serta pemformat kartu/detail/riwayat (`ringkasanAlatResep`, `ringkasanStatusBahan`, `teksHampirBusuk`, `teksHasilCekPantangan`, `teksDitolak`, `formatTanggalRiwayat`).
   - `lib/klien/data-akun.ts`: penambahan `hapusDataSaya()` untuk C3.10 (mengambil `user.id` lewat `auth.getUser()`, lalu menghapus baris milik pengguna di `riwayat`, `sesi_racik`, dan `profil`). Tidak ada bug pada fungsi `lib/klien/` lama yang ditemukan.

2. **Kerangka aplikasi & navigasi bawah:**
   - `komponen/layar-polos.module.css`: CSS polos satu kolom (`max-width: 30rem`, `min-height: 100dvh`, jarak bawah `env(safe-area-inset-bottom)`), semua teks minimal `1rem` (16 px), semua tombol/input/baris centang minimal `3rem` (48 px), fokus `:focus-visible` terlihat.
   - `komponen/navigasi-bawah.tsx`: navigasi bawah tetap (`Racik`, `Riwayat`, `Profil`) dengan `aria-current="page"`; disembunyikan di `/profil-awal`.
   - `app/(aplikasi)/layout.tsx`: membungkus seluruh layar aplikasi dengan `ProviderSesiRacik` dan menampilkan `NavigasiBawah` (tombol `Keluar` sementara dipindahkan ke tab `/profil` sesuai C3.10).

3. **Semua layar kerja (C3.3 sampai C3.10) dan keadaan C6.6:**
   - **C3.3 Profil awal (`/profil-awal`)**: `app/(aplikasi)/profil-awal/page.tsx`, `komponen/formulir-profil.tsx` (`TampilanFormulirProfil`, `FormulirProfil`), `lib/klien/use-formulir-profil.ts`. Mencakup keadaan: kosong, belum pilih alat (tombol mati dengan alasan `"Pilih minimal satu alat masak dulu."`), dan mengubah profil. Setelah simpan, memanggil `setHasilRacik(null)` dan `aturBahanDasar(...)` sesuai catatan `CATATAN.md`.
   - **C3.4 Layar 1 Foto bahan (`/racik`)**: `app/(aplikasi)/racik/page.tsx`, `komponen/layar-foto.tsx` (`TampilanLayarFoto`, `LayarFoto`), `lib/klien/use-layar-foto.ts`. Input kamera (`capture="environment"`) dan galeri (`multiple`) terpisah, maks 5 foto, melepas semua URL pratinjau dan memori foto setelah daftar bahan tampil atau saat unmount, jalur `"Ketik bahan saja"` selalu mulai kosong. Mencakup keadaan C6.6: belum ada foto, 1 sampai 5 foto, foto tidak bisa dibaca, sedang mengenali, gagal, dan kuota habis.
   - **C3.5 Layar 2 Cek bahan (`/racik/cek`)**: `app/(aplikasi)/racik/cek/page.tsx`, `komponen/layar-cek-bahan.tsx` (`TampilanLayarCekBahan`, `LayarCekBahan`), `lib/klien/use-layar-cek-bahan.ts`. Tanda `"Benar?"` dengan "Ya" / "Hapus", toggle `"hampir busuk?"`, tambah bahan dengan validasi `NamaBahan`, centang bahan dasar dari profil, dan tombol `"Cari menu"` yang memanggil `setHasilRacik(null)` sebelum pindah ke `/racik/pilihan` (sesuai `CATATAN.md`). Mencakup keadaan C6.6: semua yakin, ada `"Benar?"` (tombol mati + alasan jumlah), nama bahan tidak lolos, daftar kosong, dan lebih dari 15 bahan.
   - **C3.6 & C3.7 Proses meracik & Layar 3 Pilihan menu (`/racik/pilihan`)**: `app/(aplikasi)/racik/pilihan/page.tsx`, `komponen/layar-pilihan.tsx` (`TampilanLayarPilihan`, `LayarPilihan`), `lib/klien/use-layar-pilihan.ts`. Mengirim `bahan_dasar: sesi.bahanDasarDipakai` (sesuai `CATATAN.md`), menampilkan tahap `"Meracik resep"` lalu `"Mengecek alat dan pantangan"`, memuat ulang halaman langsung menampilkan `sesi.hasilRacik` tanpa memanggil AI lagi. Setiap kartu wajib berlabel `"dibuat AI"`. Mencakup keadaan C6.6: menunggu, galat dengan `"Coba lagi"`, sesi habis (arahkan ke `/masuk`), 3 kartu, kurang dari 3, ada yang ditolak, tidak ada resep, dan mirip menu minggu ini.
   - **C3.8 Layar 4 Detail resep & "Selesai masak" (`/racik/[nomor]`)**: `app/(aplikasi)/racik/[nomor]/page.tsx`, `komponen/layar-detail-resep.tsx` (`TampilanLayarDetailResep`, `LayarDetailResep`), `lib/klien/use-layar-detail-resep.ts`. Mencatat `catatResepDipilih` hanya saat `sesi.sudahCatatDipilih` masih `false`, **sebelum** memanggil `pastikanIdRiwayat` (sesuai `CATATAN.md`). Menampilkan bahan dengan takaran, label `"pengganti untuk [bahan]"`, langkah bernomor, hasil cek pantangan (`"Lolos cek pantangan: ..."` atau `"Profil tanpa pantangan"`), rating 1 sampai 5 (boleh dilewati), dan idempoten untuk ketukan ganda (`23505` dianggap `"sudah tersimpan"`). Mencakup keadaan C6.6: membaca, memberi rating, dan sudah tersimpan.
   - **C3.9 Riwayat (`/riwayat`)**: `app/(aplikasi)/riwayat/page.tsx`, `komponen/layar-riwayat.tsx` (`TampilanLayarRiwayat`, `LayarRiwayat`), `lib/klien/use-layar-riwayat.ts`. Mencakup keadaan C6.6: memuat, galat, kosong (ajakan memasak pertama kali), satu, dan banyak.
   - **C3.10 Tab Profil (`/profil`)**: `app/(aplikasi)/profil/page.tsx`, `komponen/layar-profil.tsx` (`TampilanLayarProfil`, `LayarProfil`), `lib/klien/use-layar-profil.ts`. Berisi formulir ubah profil, tombol `Keluar`, tautan ke `/privasi`, dan `"Hapus data saya"` dengan konfirmasi inline. Mencakup keadaan C6.6: konfirmasi hapus dan data terhapus.

## Apa yang Sudah Jalan dan Teruji

1. **Seluruh tes (`npm.cmd test`):** **21/21 berkas lulus, 205/205 tes lulus** (1,01 detik, sepenuhnya offline).
   - Termasuk tes baru: `tes/klien/label.test.ts` (4 tes), tambahan `hapusDataSaya` di `tes/klien/data-akun.test.ts` (total 5 tes), dan `tes/klien/layar-polos.test.ts` (6 tes) yang merender seluruh keadaan C6.6 dan menjalankan alur lengkap mode contoh (Layar 1 → Layar 2 → Proses → Layar 3 → Layar 4) dengan `panggilKenaliBahan(..., { modeContoh: true })` dan `panggilRacikResep(..., { modeContoh: true })`, memastikan nol data foto masuk ke `sessionStorage`.
2. **Lint (`npm.cmd run lint`):** **0 galat, 0 peringatan**.
3. **Cek tipe (`npx.cmd tsc --noEmit`):** **0 galat**.
4. **Build produksi (`npm.cmd run build`):** **Lolos** (Next.js 16.5.0 Turbopack, semua 14 route termasuk `/profil-awal`, `/racik`, `/racik/cek`, `/racik/pilihan`, `/racik/[nomor]`, `/riwayat`, `/profil` terkompilasi bersih).
5. **Uji server lokal dengan `NEXT_PUBLIC_MODE_CONTOH=1` (tanpa login / tanpa mengetik kata sandi):**
   - `/api/status`, `/privasi`, `/masuk` menjawab HTTP `200`.
   - Seluruh 7 route layar kerja (`/profil-awal`, `/racik`, `/racik/cek`, `/racik/pilihan`, `/racik/1`, `/riwayat`, `/profil`) menjawab HTTP `307` mengarah ke `/masuk` saat belum masuk.

## Apa yang Belum Diuji

1. **Alur klik interaktif di browser dengan sesi login Supabase sungguhan (termasuk mode contoh di browser):** sesuai PRD C2 login tetap memakai Supabase sungguhan, dan sesuai aturan agen tidak membaca `.env.local` dan tidak mengetik kata sandi, jadi alur klik penuh di browser dari `/masuk` → `/profil-awal` → `/racik` → `/racik/cek` → `/racik/pilihan` → `/racik/1` → `/riwayat` → `/profil` baru diuji lewat tes unit/render offline, belum diuji klik nyata di browser dengan akun masuk.
2. **Kamera, galeri, HEIC, orientasi EXIF, dan memori Safari/Chrome di HP sungguhan (lebar 360 px dan huruf browser besar):** perlu dicek di Chrome Android dan Safari iPhone setelah di-deploy ke pratinjau Vercel atau dibuka dari laptop.
3. **Penghapusan data nyata (`hapusDataSaya`) ke Supabase sungguhan:** baru diuji dengan klien palsu di `tes/klien/data-akun.test.ts`; perlu dicoba sekali dengan akun uji (bukan akun penting) untuk memastikan urutan `delete` pada `riwayat`, `sesi_racik`, dan `profil` dengan RLS dan hak akses `0002_hak_akses.sql` berjalan lancar.
4. **Catatan uji `sesi_racik` end-to-end di database nyata:** perlu verifikasi satu sesi penuh agar semua kolom waktu (`mulai_pada`, `daftar_tampil_pada`, `cari_menu_pada`, `resep_tampil_pada`, `dipilih_pada`, `selesai_masak_pada`) terisi rapi dalam satu baris.

## Hal yang Belum Pasti / Catatan untuk Review & Tahap Desain

1. **Komponen `FormulirProfil` di `app/(aplikasi)/profil-awal/page.tsx` dan `komponen/layar-profil.tsx`:** saat `mode="awal"` selesai menyimpan profil, halaman memanggil `router.push("/racik")`. Karena `app/(aplikasi)/racik/page.tsx` adalah Server Component yang mengecek tabel `profil`, `router.push("/racik")` memicu render server baru yang melihat baris `profil` baru. Kalau di jaringan lambat atau router cache Next.js terasa menunda, `router.refresh()` atau `location.assign("/racik")` bisa dipakai sebagai cadangan (saat ini `router.push("/racik")` menjaga `ProviderSesiRacik` tetap hidup).
2. **Inisialisasi `bahanDasarDipakai` saat langsung masuk `/racik/cek`:** `useLayarCekBahan` mengisi `bahanDasarDipakai` dari profil hanya jika `sesi.jalur === null && sesi.bahanDasarDipakai.length === 0`, agar pilihan pengguna yang sengaja melepas semua centang bahan dasar tidak tertimpa ulang.
3. **Import relatif di `komponen/*.tsx`:** Vitest di repo ini tidak memiliki `vitest.config.ts` dengan alias `@/`, sehingga file di `komponen/` yang dites langsung oleh Vitest memakai import relatif (`../lib/...`). Ini bekerja sama baiknya di Next.js maupun Vitest tanpa perlu mengubah konfigurasi bersama.
4. **`NEXT_PUBLIC_MODE_CONTOH` pada `next build`:** karena variabel `NEXT_PUBLIC_*` disisipkan Next.js saat waktu build (`next build`) atau dev (`next dev`), untuk mencoba mode contoh di browser perlu menjalankan `NEXT_PUBLIC_MODE_CONTOH=1 npm.cmd run dev` (atau build dengan variabel tersebut aktif), bukan hanya saat `next start`.

## Berkas yang Dibuat atau Diubah

**Dibuat:**
- `komponen/layar-polos.module.css`
- `komponen/navigasi-bawah.tsx`
- `komponen/formulir-profil.tsx`
- `komponen/layar-profil.tsx`
- `komponen/layar-foto.tsx`
- `komponen/layar-cek-bahan.tsx`
- `komponen/layar-pilihan.tsx`
- `komponen/layar-detail-resep.tsx`
- `komponen/layar-riwayat.tsx`
- `lib/klien/label.ts`
- `lib/klien/use-formulir-profil.ts`
- `lib/klien/use-layar-profil.ts`
- `lib/klien/use-layar-foto.ts`
- `lib/klien/use-layar-cek-bahan.ts`
- `lib/klien/use-layar-pilihan.ts`
- `lib/klien/use-layar-detail-resep.ts`
- `lib/klien/use-layar-riwayat.ts`
- `app/(aplikasi)/profil/page.tsx`
- `app/(aplikasi)/riwayat/page.tsx`
- `app/(aplikasi)/racik/cek/page.tsx`
- `app/(aplikasi)/racik/pilihan/page.tsx`
- `app/(aplikasi)/racik/[nomor]/page.tsx`
- `tes/klien/label.test.ts`
- `tes/klien/layar-polos.test.ts`
- `tugas/m4-layar-polos.md`

**Diubah (hanya file aplikasi yang diizinkan):**
- `app/(aplikasi)/layout.tsx`
- `app/(aplikasi)/profil-awal/page.tsx`
- `app/(aplikasi)/racik/page.tsx`
- `lib/klien/data-akun.ts` (menambah `hapusDataSaya`)
- `tes/klien/data-akun.test.ts` (menambah tes `hapusDataSaya`)
