# Laporan M2 Bagian 2 (Gemini)

Tanggal: 2026-12-07
Alat: Gemini (Antigravity)

## Yang dibuat

1. **`package.json` dan `package-lock.json`**
   - Memasang `@google/genai` versi `^3.7.0` (0 vulnerabilities).
   - Menambahkan satu skrip: `"uji-foto": "node --env-file-if-exists=.env.local skrip/uji-foto.ts"`. Tidak menambah paket runner lain (`tsx`/`ts-node`).
2. **`lib/gemini.ts`** (adapter server-only untuk `panggilAI`, PRD B2 & B3.2)
   - `bacaKonfigGemini(env)`: membaca `GEMINI_API_KEY`, `GEMINI_MODEL_UTAMA`, dan `GEMINI_MODEL_CADANGAN` (opsional) dari variabel lingkungan server (tidak pernah `NEXT_PUBLIC_*`).
   - `ubahIsiKeKonten(isi)`: mengubah daftar foto `PermintaanKenali["foto"]` menjadi teks pengantar singkat + `inlineData` (`data`, `mimeType`), meneruskan string apa adanya, dan menserialisasi objek lain ke JSON (untuk dipakai ulang di M3).
   - `buatPemanggilGemini({ apiKey, klien })`: memanggil `klien.models.generateContent` dengan:
     - `config.systemInstruction = masukan.instruksi`
     - `config.responseMimeType = "application/json"`
     - `config.responseJsonSchema = masukan.skemaJson`
     - `config.abortSignal = masukan.signal`
   - **Hasil cek dokumentasi & sumber SDK `@google/genai@3.7.0` (`node_modules/@google/genai/dist/node/index.mjs`):**
     - Parameter skema JSON resmi adalah `config.responseJsonSchema` (bukan `responseSchema` yang hanya subset OpenAPI 3.0 dan kini deprecated).
     - `responseJsonSchema` melewati `tJsonSchema(schema) => schema` tanpa menolak atau menghapus `$schema`, dan dokumentasi resmi Gemini menyatakan `responseJsonSchema` mendukung JSON Schema penuh dari Zod v4 `z.toJSONSchema()` (termasuk `$schema`, `$defs`, `$ref`).
     - `config.abortSignal` diteruskan langsung ke `fetch` lewat `createAttemptSignal`.
     - Tanpa `retryOptions`, SDK tidak melakukan coba ulang internal pada 429/5xx dan langsung melempar `ApiError` dengan properti numerik `.status`. `lemparDenganStatusHttp` memastikan properti `.status` selalu numerik jika galat memakai `statusCode`/`response.status`, sementara galat koneksi putus tetap tanpa status agar memicu model cadangan di `lib/inti/ai.ts`.
3. **`app/api/kenali-bahan/route.ts`** (PRD B3.3, B8)
   - `export const maxDuration = 120` (menutup skenario terburuk 90 detik: 45 detik model utama + 45 detik cadangan, ditambah jeda kecil).
   - Urutan proses di `POST`:
     1. Cek sesi masuk dulu dengan `ambilIdPengguna()` dari `lib/supabase/server.ts`; jika `null`, balas `401` `BELUM_MASUK` tanpa memanggil AI.
     2. Tolak awal header `Content-Length > 5 MB` (`413` `FOTO_TERLALU_BESAR`), parse JSON (`400` `INPUT_TIDAK_VALID`), validasi `PermintaanKenali` (`400` `INPUT_TIDAK_VALID`), lalu cek total panjang `data_base64 > 4 * 1024 * 1024` byte (`413` `FOTO_TERLALU_BESAR`).
     3. Panggil `kenaliBahan` dengan `aturanBahan.alias`, `bacaKonfigGemini()`, dan `buatPemanggilGemini()`.
     4. Memetakan `GalatAI` ke `429` (`KUOTA_HABIS`) atau `502` (`AI_GAGAL`), dan galat lain ke `500` (`GALAT_SERVER`) dengan pesan bahasa Indonesia tanpa detail teknis.
   - Logging aman (`console.info` JSON hanya berisi `rute`, `status`, `ms`, `kode` atau `model`); tidak pernah mencatat foto, base64, bahan, email, atau ID pengguna.
4. **`skrip/uji-foto.ts`** (PRD B10.1)
   - Menolak jalur folder foto atau file CSV yang berada di dalam folder repo (`pastikanDiLuarRepo`), sehingga foto responden dan hasil CSV tidak pernah masuk repo publik.
   - Mode kenali foto: `npm.cmd run uji-foto -- <folder-foto-di-luar-repo> <file-csv-di-luar-repo>` membaca semua `.jpg`/`.jpeg`/`.png`, memanggil `kenaliBahan` langsung tanpa HTTP dan tanpa login, lalu menulis CSV dengan kolom `nama_foto,bahan_dikenali,yakin,tampak_hampir_busuk,model,jawaban_benar,hampir_busuk_benar` (pemisah antarbahan `; ` per foto).
   - Mode hitung skor: `npm.cmd run uji-foto -- --nilai <file-csv-di-luar-repo>` menghitung `jumlah_foto_dinilai`, `bahan_benar`, `bahan_salah`, `bahan_terlewat`, dan `saran_busuk_tepat` (setelah normalisasi memakai `bersihkanTeks` + `normalisasiNama`).
   - Dijalankan langsung oleh Node 26 tanpa paket tambahan dengan memanfaatkan `registerHooks` bawaan `node:module` untuk menyelesaikan impor relatif tanpa ekstensi di `lib/inti/*.ts` (tetap kompatibel penuh dengan `tsc`/`next build` tanpa `allowImportingTsExtensions`).
5. **Tes baru (seluruhnya offline, AI palsu, tanpa kunci API):**
   - `tes/gemini.test.ts` (7 tes)
   - `tes/api/kenali-bahan.test.ts` (7 tes, termasuk verifikasi log bebas foto/bahan/userId)
   - `tes/skrip/uji-foto.test.ts` (3 tes: penolakan jalur dalam repo, baca folder + tulis CSV, dan hitung skor akurasi)

## Hasil tes, build, dan lint

1. **`npm.cmd test`** -> **12 file tes lolos, 134/134 tes lolos** (917ms):
   - Termasuk 17 tes baru (`tes/gemini.test.ts`: 7, `tes/api/kenali-bahan.test.ts`: 7, `tes/skrip/uji-foto.test.ts`: 3) dan seluruh 117 tes yang sudah ada.
2. **`npm.cmd run build`** -> **lolos** (Turbopack compile 2.1s, TypeScript check 4.2s, 10/10 static pages + rute dinamis `ƒ /api/kenali-bahan` dan `ƒ /api/status`).
3. **`npm.cmd run lint`** -> **lolos** (0 error, 0 warning).
4. **Uji CLI langsung Node 26:** `node --env-file-if-exists=.env.local skrip/uji-foto.ts --nilai <csv-contoh-di-luar-repo>` berhasil keluar kode `0` tanpa paket tambahan dan menghitung metrik akurasi dengan benar.

Tidak membuka, mencetak, atau membuat `.env.local`. Tidak melakukan panggilan Gemini sungguhan. Tidak mengubah file lama lain, dan tidak menjalankan perintah Git yang mengubah state (`add`, `commit`, `stash`, `reset`, `push`).

## Hal yang belum yakin / perlu dicek saat uji Gemini sungguhan

1. **Panggilan live ke Gemini Developer API dengan `$schema` dan `apiVersion` bawaan `@google/genai@3.7.0`:** Secara kode SDK (`tJsonSchema`), `responseJsonSchema` meneruskan objek dari `z.toJSONSchema()` utuh termasuk properti `$schema`. Namun karena belum ada panggilan sungguhan di tahap ini, saat Matthew atau kelompok menguji pertama kali dengan kunci Gemini gratis, pastikan server Gemini tidak menolak field `$schema` pada model gratis yang dipilih (jika suatu model menolaknya, cukup hapus kunci `$schema` dari salinan `skemaJson` di `lib/gemini.ts`).
2. **Versi Node minimal untuk `npm run uji-foto`:** `registerHooks` dari `node:module` dan `--env-file-if-exists` berjalan mulus di Node v26.13.0 milik Matthew (dan tersedia stabil sejak Node 22.15+). Jika anggota kelompok lain menjalankan `skrip/uji-foto.ts` di Node lebih lama dari 22.15, perlu memakai Node 22.15+ (atau 24/26).
3. **Ukuran foto mentah di `skrip/uji-foto.ts`:** Skrip membaca berkas JPEG/PNG mentah langsung dari disk (karena di Node tidak ada canvas browser dan tidak menambah library pengolah gambar). Untuk foto kamera HP yang sangat besar (>4–5 MB per berkas), panggilan per satu foto ke Gemini tetap dalam batas `inlineData` (20 MB), tetapi mungkin sedikit lebih lambat dibanding foto yang sudah diperkecil 1280 px di browser.
4. **Peringatan `[MODULE_TYPELESS_PACKAGE_JSON]` dari Node saat menjalankan `skrip/uji-foto.ts`:** Muncul karena `package.json` tidak memakai `"type": "module"` (sama seperti `skrip/cek-rls.ts`); tidak memengaruhi hasil atau exit code.
5. **Konfigurasi `maxDuration = 120` di Vercel Hobby:** PRD A7 mencatat batas Vercel Hobby sekitar 300 detik (dengan Fluid Compute). Pastikan di dashboard Vercel proyek ini Fluid Compute aktif sehingga `maxDuration = 120` diizinkan saat deploy.
