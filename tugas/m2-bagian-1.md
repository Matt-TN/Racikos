# Laporan M2 Bagian 1 (Gemini)

Tanggal: 2026-12-06
Alat: Gemini (Antigravity)

## Yang dibuat

1. `lib/inti/ai.ts` (PRD B3.2)
   - `panggilAI<T>(opsi)`: gerbang AI murni yang menerima fungsi `panggilModel` sebagai parameter (tanpa impor `@google/genai`, tanpa nama model hard-coded).
   - Membuat skema JSON dari skema Zod memakai `z.toJSONSchema(skema)` dan mengirimkannya ke `panggilModel` bersama `model`, `instruksi`, `isi`, dan `AbortSignal`.
   - Validasi jawaban dengan `JSON.parse` + `skema.safeParse`: kalau rusak, mencoba ulang sekali dengan model yang sama.
   - Batas tunggu bawaan `BATAS_WAKTU_AI_MS = 45_000` (45 detik) memakai `AbortController` + `Promise.race` dengan `clearTimeout` di `finally`.
   - Jika model utama terkena `429`, `5xx`, atau melewati batas waktu, beralih ke `modelCadangan` sekali. Jika gagal permanen, melempar `GalatAI` dengan kode `"KUOTA_HABIS"` atau `"AI_GAGAL"` dan pesan bahasa Indonesia tanpa detail teknis (PRD B8).
   - Mengembalikan `{ data, model_dipakai }` dengan nama model yang benar-benar menjawab.
2. `lib/inti/instruksi.ts` (PRD B7)
   - Hanya berisi `INSTRUKSI_KENALI_BAHAN` dalam bahasa Indonesia sesuai seluruh poin pengenalan bahan di PRD B7, termasuk perlindungan terhadap teks di foto/kemasan agar tidak diperlakukan sebagai perintah, tanpa mengulang skema JSON di teks instruksi (PRD B3.2).
3. `lib/inti/kenali-bahan.ts` (PRD B3.3, B4, B8)
   - `SkemaKenaliAI`: memakai `z.string()` biasa untuk nama bahan dari AI (sesuai PRD B3.3) supaya nama kotor dari label kemasan tetap bisa dibersihkan.
   - `rapikanDaftarBahan(daftarMentah, alias)`: memakai ulang `bersihkanTeks` dan `normalisasiNama` dari `lib/inti/normalisasi.ts` (bersihkan tanda baca berbahaya dulu agar alias kata utuh tetap cocok, normalisasi huruf kecil + alias, potong ke maks 40 huruf, buang yang kosong, gabungkan duplikat dengan aturan `yakin = lama && baru` dan `tampak_hampir_busuk = lama || baru`, dan batasi maks 40 bahan sesuai `JawabanKenali`).
   - `kenaliBahan(opsi)`: fungsi murni yang memanggil `panggilAI` sekali untuk seluruh foto dan mengembalikan `JawabanKenali` (mengembalikan `bahan: []` tanpa galat kalau tidak ada bahan yang dikenali).
4. `tes/inti/ai.test.ts` (11 tes) dan `tes/inti/kenali-bahan.test.ts` (6 tes)
   - Seluruh tes memakai AI palsu (`vi.fn`), tanpa internet dan tanpa kunci API.
   - Mencakup PRD B9 tes 9 (coba ulang jawaban rusak sekali, pindah cadangan pada 429/5xx/timeout, `KUOTA_HABIS` vs `AI_GAGAL`, `AbortSignal`) dan seluruh aturan B3.3/B4/B8 (`bersihkanTeks`, alias `telor`/`cabe`/`bawang bombay`, pembuangan nama kosong, penggabungan duplikat, batas 40 bahan, hasil lolos `JawabanKenali`).

## Hasil tes

Perintah: `npx.cmd vitest run tes/inti/ai.test.ts tes/inti/kenali-bahan.test.ts`

```text
 RUN  v5.1.2 C:/Racikos

 ✓ tes/inti/kenali-bahan.test.ts (6 tests) 7ms
 ✓ tes/inti/ai.test.ts (11 tests) 49ms

 Test Files  2 passed (2)
      Tests  17 passed (17)
   Start at  23:33:20
   Duration  311ms
```

Build (`npm run build`), `eslint`, dan tes lain sengaja tidak dijalankan sesuai instruksi tahap ini. Tidak ada file lama yang diubah, tidak ada paket yang dipasang, dan tidak ada perintah Git yang mengubah state.

## Hal yang belum yakin / catatan untuk review & M2 bagian 2

1. **Field `$schema` pada `z.toJSONSchema(skema)`:** Zod v4 menyertakan kunci `$schema` pada keluaran `z.toJSONSchema()`. Saat memasang `@google/genai` di M2 bagian 2, perlu dicek di dokumentasi resmi Gemini apakah parameter `responseJsonSchema` menerima `$schema` langsung atau perlu dihapus di adapter Gemini.
2. **Coba ulang jawaban rusak pada model cadangan:** Saat ini `panggilSatuModel` memberi 1 kali coba ulang untuk jawaban rusak baik di model utama maupun di model cadangan. Jika diinginkan model cadangan benar-benar maksimal 1 kali panggilan tanpa retry jawaban rusak, tinggal ubah batas percobaan pada panggilan cadangan.
3. **Klasifikasi `KUOTA_HABIS` saat hanya salah satu model yang 429:** Saat ini `KUOTA_HABIS` dilempar hanya jika semua model yang dicoba gagal karena 429 (sesuai tabel PRD A8: "Model utama dan cadangan sama-sama kehabisan kuota"). Jika model utama 429 lalu cadangan 503/timeout, yang dikembalikan adalah `AI_GAGAL`.
4. **Klasifikasi galat SDK `@google/genai`:** `bacaStatusHttp` di `ai.ts` membaca `err.status` dan `err.statusCode`. Saat membuat adapter Gemini di M2 bagian 2, pastikan format error dari `@google/genai` (mis. `ApiError.status`) cocok atau dipetakan ke properti `status`.
5. **Validasi batas 4 MB foto:** `kenaliBahan` di `lib/inti/` mengasumsikan `foto` sudah divalidasi (`PermintaanKenali` dan total `data_base64 <= 4 MB` -> `FOTO_TERLALU_BESAR`) di route `app/api/kenali-bahan/route.ts` sebelum dipanggil (PRD B3.3).
